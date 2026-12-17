import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const ALLOWED_ROLES = new Set(["admin", "helper", "academic"]);

const UPDATES = [
  {
    email: "test@miucsh.cl",
    role: "admin",
    displayName: "",
  },
];

function createAdminClient() {
  const supabaseUrl = process.env.VITE_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Faltan las variables de entorno de Supabase.");
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

const supabase = createAdminClient();

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function validateRole(role) {
  const normalized = role?.trim().toLowerCase();
  if (!normalized || !ALLOWED_ROLES.has(normalized)) {
    throw new Error(
      `Rol inválido "${role}". Roles permitidos: ${[...ALLOWED_ROLES].join(", ")}.`,
    );
  }
  return normalized;
}

async function findUserByEmail(email) {
  let page = 1;
  const perPage = 200;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage,
    });

    if (error) {
      throw new Error(`Error listando usuarios en Auth: ${error.message}`);
    }

    const match = data.users.find(
      (u) => u.email?.trim().toLowerCase() === email,
    );

    if (match) {
      return match;
    }

    if (data.users.length < perPage) {
      return null;
    }

    page++;
  }
}

async function updateUserRole(entry) {
  const email = normalizeEmail(entry.email);
  const role = validateRole(entry.role);

  const authUser = await findUserByEmail(email);
  if (!authUser) {
    throw new Error(`No existe ningún usuario en Auth con el correo ${email}.`);
  }

  const patch = { role };
  if (typeof entry.displayName === "string" && entry.displayName.trim()) {
    patch.display_name = entry.displayName.trim();
  }

  const { data, error } = await supabase
    .from("profiles")
    .update(patch)
    .eq("id", authUser.id)
    .select("id, display_name, role")
    .maybeSingle();

  if (error) {
    throw new Error(`Error actualizando perfil en Supabase: ${error.message}`);
  }

  if (!data) {
    throw new Error(
      `Usuario encontrado en Auth (${authUser.id}), pero no tiene fila en profiles.`,
    );
  }

  return {
    email,
    userId: authUser.id,
    role: data.role,
    displayName: data.display_name,
  };
}

async function main() {
  if (UPDATES.length === 0) {
    console.log("No hay actualizaciones configuradas en UPDATES.");
    return;
  }

  const updated = [];
  const failures = [];

  for (const entry of UPDATES) {
    try {
      const result = await updateUserRole(entry);
      updated.push(result);
    } catch (error) {
      failures.push({
        email: entry.email,
        error: error.message,
      });
    }
  }

  console.log(
    `\nListo: ${updated.length} actualizados, ${failures.length} fallidos.`,
  );

  if (updated.length > 0) {
    console.log("\nActualizados:");
    for (const item of updated) {
      console.log(
        `- ${item.email} | ${item.userId} | role=${item.role}${item.displayName ? ` | ${item.displayName}` : ""}`,
      );
    }
  }

  if (failures.length > 0) {
    console.log("\nErrores:");
    for (const fail of failures) {
      console.log(`- ${fail.email}: ${fail.error}`);
    }
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("Error fatal:", error.message);
  process.exitCode = 1;
});
