import type { SupabaseClient } from "@supabase/supabase-js";
import type { CaseDraft } from "../components/CaseFormDialog";
import type { Database } from "../lib/database.types";
import type {
  AppRole,
  CaseRow,
  DatabaseCaseStatus,
  DatabaseResponseStatus,
  ProfileRow,
  ResponseRow,
} from "../lib/database.types";
import type {
  AppUser,
  CaseRecord,
  CaseStatus,
  ResponseRecord,
  UserRole,
} from "../types";

const AVATAR_SIGNED_URL_TTL_SECONDS = 60 * 60 * 24 * 7;
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const caseStatusLabels: Record<DatabaseCaseStatus, CaseStatus> = {
  pending_validation: "Pendiente de validación",
  approved: "Aprobado",
  changes_requested: "Cambios solicitados",
};

const responseStatusLabels: Record<
  DatabaseResponseStatus,
  ResponseRecord["status"]
> = {
  pending_review: "Pendiente de revisión",
  reviewed: "Revisada",
};

const roleLabels: Record<UserRole, string> = {
  admin: "Admin",
  academic: "Académico",
  helper: "Ayudante",
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toLocaleUpperCase("es-CL"))
    .join("");
}

function toAppUser(profile: ProfileRow, avatarUrl: string | null): AppUser {
  if (profile.role === "pending") {
    throw new Error("Tu cuenta espera que administración le asigne un rol.");
  }

  return {
    id: profile.id,
    name: profile.display_name,
    initials: initials(profile.display_name),
    avatarUrl,
    role: profile.role,
    roleLabel: roleLabels[profile.role],
    mustChangePassword: profile.must_change_password,
  };
}

function toCaseRecord(
  row: CaseRow,
  profiles: Map<string, ProfileRow>,
): CaseRecord {
  const creator = profiles.get(row.created_by);
  if (!creator)
    throw new Error(
      `No se encontró el perfil del creador del caso "${row.id}".`,
    );

  return {
    id: row.id,
    title: row.title,
    category: row.category,
    context: row.context,
    questions: row.questions,
    createdAt: row.created_at,
    createdBy: row.created_by,
    createdByName: creator.display_name,
    status: caseStatusLabels[row.status],
    ...(row.validation_note ? { validationNote: row.validation_note } : {}),
    ...(row.validated_by
      ? {
          validatedBy: row.validated_by,
          validatedByName:
            profiles.get(row.validated_by)?.display_name ?? "Usuario",
        }
      : {}),
    ...(row.validated_at ? { validatedAt: row.validated_at } : {}),
  };
}

function toResponseRecord(
  row: ResponseRow,
  profiles: Map<string, ProfileRow>,
): ResponseRecord {
  const submitter = profiles.get(row.submitted_by);
  if (!submitter) {
    throw new Error(
      `No se encontró el perfil del ayudante "${row.submitted_by}".`,
    );
  }

  return {
    id: row.id,
    caseId: row.case_id,
    submittedBy: row.submitted_by,
    submittedByName: submitter.display_name,
    submittedAt: row.created_at,
    status: responseStatusLabels[row.status],
    answers: row.answers,
  };
}

/** Carga perfil, casos y respuestas en paralelo; bloquea cuentas sin rol asignado. */
export async function loadWorkspace(
  client: SupabaseClient<Database>,
  userId: string,
) {
  const { data: profile, error: profileError } = await client
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  if (profileError) throw profileError;
  if (!profile) {
    throw new Error(
      "Tu cuenta todavía no tiene un perfil. Pide a administración que la revise.",
    );
  }
  if (profile.role === "pending") {
    throw new Error(
      "Tu cuenta está creada, pero todavía no tiene un rol asignado.",
    );
  }

  // TODO: acotar `profiles` a IDs referenciados o columnas públicas si la tabla crece.
  const [profilesResult, casesResult, responsesResult] = await Promise.all([
    client.from("profiles").select("*"),
    client.from("cases").select("*").order("created_at", { ascending: false }),
    client
      .from("responses")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);
  if (profilesResult.error) throw profilesResult.error;
  if (casesResult.error) throw casesResult.error;
  if (responsesResult.error) throw responsesResult.error;

  let avatarUrl: string | null = null;
  if (profile.avatar_path) {
    const { data, error } = await client.storage
      .from("avatars")
      .createSignedUrl(profile.avatar_path, AVATAR_SIGNED_URL_TTL_SECONDS);
    if (error) throw error;
    avatarUrl = data.signedUrl;
  }

  const profileRows = (profilesResult.data ?? []) as ProfileRow[];
  const profiles = new Map<string, ProfileRow>(
    profileRows.map((item) => [item.id, item]),
  );
  profiles.set(profile.id, profile);

  return {
    user: toAppUser(profile, avatarUrl),
    cases: casesResult.data.map((item) => toCaseRecord(item, profiles)),
    responses: responsesResult.data.map((item) =>
      toResponseRecord(item, profiles),
    ),
  };
}

export async function createCase(
  client: SupabaseClient<Database>,
  userId: string,
  draft: CaseDraft,
) {
  const { error } = await client.from("cases").insert({
    title: draft.title,
    category: draft.category,
    context: draft.context,
    questions: draft.questions,
    created_by: userId,
  });
  if (error) throw error;
}

/** Reenvía un caso vía RPC para preservar historial/estado en servidor. */
export async function updateCase(
  client: SupabaseClient<Database>,
  caseId: string,
  draft: CaseDraft,
) {
  const { error } = await client.rpc("resubmit_case", {
    p_case_id: caseId,
    p_title: draft.title,
    p_category: draft.category,
    p_context: draft.context,
    p_questions: draft.questions,
  });
  if (error) throw error;
}

export async function validateCase(
  client: SupabaseClient<Database>,
  caseId: string,
  userRole: UserRole,
  status: Exclude<CaseStatus, "Pendiente de validación">,
  note: string,
) {
  if (userRole !== "academic" && userRole !== "admin") {
    throw new Error("No tienes permiso para validar casos.");
  }

  const databaseStatus: DatabaseCaseStatus =
    status === "Aprobado" ? "approved" : "changes_requested";
  const { error } = await client.rpc("review_case", {
    p_case_id: caseId,
    p_status: databaseStatus,
    p_note: note,
  });
  if (error) throw error;
}

export async function deleteCase(
  client: SupabaseClient<Database>,
  caseId: string,
) {
  const { error } = await client.from("cases").delete().eq("id", caseId);
  if (error) throw error;
}

export async function submitResponse(
  client: SupabaseClient<Database>,
  caseId: string,
  userId: string,
  answers: string[],
) {
  const { error } = await client.from("responses").insert({
    case_id: caseId,
    submitted_by: userId,
    answers,
  });
  if (error) throw error;
}

/** Actualiza perfil y avatar; si falla borrar el archivo viejo, no revierte el guardado. */
export async function updateUserProfile(
  client: SupabaseClient<Database>,
  userId: string,
  displayName: string,
  avatarFile: File | null,
  removeAvatar: boolean,
) {
  const normalizedName = displayName.trim();
  if (normalizedName.length < 2 || normalizedName.length > 80) {
    throw new Error("El nombre debe tener entre 2 y 80 caracteres.");
  }

  if (avatarFile && !ALLOWED_AVATAR_TYPES.has(avatarFile.type)) {
    throw new Error("La foto debe estar en formato JPG, PNG o WebP.");
  }
  if (avatarFile && avatarFile.size > MAX_AVATAR_BYTES) {
    throw new Error("La foto no puede superar los 5 MB.");
  }

  const { data: currentProfile, error: profileError } = await client
    .from("profiles")
    .select("avatar_path")
    .eq("id", userId)
    .single();
  if (profileError) throw profileError;

  let avatarPath = currentProfile.avatar_path;
  if (avatarFile) {
    avatarPath = `${userId}/avatar`;
    const { error } = await client.storage
      .from("avatars")
      .upload(avatarPath, avatarFile, {
        cacheControl: "3600",
        contentType: avatarFile.type,
        upsert: true,
      });
    if (error) throw error;
  } else if (removeAvatar) {
    avatarPath = null;
  }

  const { error: updateError } = await client
    .from("profiles")
    .update({ display_name: normalizedName, avatar_path: avatarPath })
    .eq("id", userId);
  if (updateError) throw updateError;

  if (removeAvatar && currentProfile.avatar_path) {
    const { error } = await client.storage
      .from("avatars")
      .remove([currentProfile.avatar_path]);
    if (error) {
      return "El perfil se actualizó, pero no se pudo eliminar la foto anterior.";
    }
  }
}

export async function changeUserPassword(
  client: SupabaseClient<Database>,
  userId: string,
  newPassword: string,
) {
  const trimmed = newPassword.trim();
  if (trimmed.length < 8) {
    throw new Error("La nueva contraseña debe tener al menos 8 caracteres.");
  }

  const { error: authError } = await client.auth.updateUser({
    password: trimmed,
  });
  if (authError) throw authError;

  const { error: profileError } = await client
    .from("profiles")
    .update({ must_change_password: false })
    .eq("id", userId);
  if (profileError) throw profileError;
}

export function appRoleLabel(role: AppRole) {
  return role === "pending" ? "Pendiente" : roleLabels[role];
}

export function formatCaseDate(value: string) {
  return new Intl.DateTimeFormat("es-CL", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
