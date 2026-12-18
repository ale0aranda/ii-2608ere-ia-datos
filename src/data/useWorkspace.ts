import { useCallback, useEffect, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { CaseDraft } from "../components/CaseFormDialog";
import type { Database } from "../lib/database.types";
import type { CaseStatus } from "../types";
import { canDeleteCase, canSubmitResponse, canValidateCase } from "./permissions";
import {
  changeUserPassword,
  createCase,
  deleteCase,
  loadWorkspace,
  submitResponse,
  updateCase,
  updateUserProfile,
  validateCase,
} from "./records";

type WorkspaceData = Awaited<ReturnType<typeof loadWorkspace>>;

export function useWorkspace(client: SupabaseClient<Database>, userId: string) {
  const [workspace, setWorkspace] = useState<WorkspaceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const requestIdRef = useRef(0);

  const refreshWorkspace = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    const data = await loadWorkspace(client, userId);
    if (requestId === requestIdRef.current) setWorkspace(data);
  }, [client, userId]);

  useEffect(() => {
    let active = true;
    const requestId = ++requestIdRef.current;
    setIsLoading(true);

    loadWorkspace(client, userId)
      .then((data) => {
        if (!active || requestId !== requestIdRef.current) return;
        setWorkspace(data);
        setErrorMessage("");
      })
      .catch((error: unknown) => {
        if (!active || requestId !== requestIdRef.current) return;
        setErrorMessage(
          error instanceof Error ? error.message : "No se pudieron cargar los datos.",
        );
      })
      .finally(() => {
        if (active && requestId === requestIdRef.current) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [client, userId]);

  const reloadWorkspace = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      await refreshWorkspace();
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : "No se pudieron cargar los datos.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [refreshWorkspace]);

  /** Separa fallo de escritura vs. refresco para no ocultar cambios ya guardados. */
  const performMutation = useCallback(
    async (action: () => Promise<string | void>) => {
      setIsSaving(true);
      setErrorMessage("");

      let actionMessage: string | void;
      try {
        actionMessage = await action();
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "No se pudo guardar el cambio.");
        setIsSaving(false);
        return false;
      }

      try {
        await refreshWorkspace();
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? `El cambio se guardó, pero no se pudo actualizar la vista: ${error.message}`
            : "El cambio se guardó, pero no se pudo actualizar la vista.",
        );
      }

      if (actionMessage) setErrorMessage(actionMessage);
      setIsSaving(false);
      return true;
    },
    [refreshWorkspace],
  );

  const handleCreateCase = useCallback(
    (draft: CaseDraft) => {
      if (!workspace) return Promise.resolve(false);
      return performMutation(() => createCase(client, userId, draft));
    },
    [client, performMutation, userId, workspace],
  );

  const handleUpdateCase = useCallback(
    (caseId: string, draft: CaseDraft) => {
      if (!workspace) return Promise.resolve(false);
      return performMutation(() => updateCase(client, caseId, draft));
    },
    [client, performMutation, workspace],
  );

  const handleValidateCase = useCallback(
    (caseId: string, status: Exclude<CaseStatus, "Pendiente de validación">, note: string) => {
      if (!workspace || !canValidateCase(workspace.user.role)) return Promise.resolve(false);
      return performMutation(() => validateCase(client, caseId, workspace.user.role, status, note));
    },
    [client, performMutation, workspace],
  );

  const handleDeleteCase = useCallback(
    (caseId: string) => {
      if (!workspace || !canDeleteCase(workspace.user.role)) return Promise.resolve(false);
      return performMutation(() => deleteCase(client, caseId));
    },
    [client, performMutation, workspace],
  );

  const handleSubmitResponse = useCallback(
    (caseId: string, answers: string[]) => {
      if (!workspace || !canSubmitResponse(workspace.user.role)) return Promise.resolve(false);
      return performMutation(() => submitResponse(client, caseId, userId, answers));
    },
    [client, performMutation, userId, workspace],
  );

  const handleSaveProfile = useCallback(
    (displayName: string, avatarFile: File | null, removeAvatar: boolean) => {
      if (!workspace) return Promise.resolve(false);
      return performMutation(() =>
        updateUserProfile(client, userId, displayName, avatarFile, removeAvatar),
      );
    },
    [client, performMutation, userId, workspace],
  );

  const handleChangePassword = useCallback(
    (newPassword: string) => {
      if (!workspace) return Promise.resolve(false);
      return performMutation(() => changeUserPassword(client, userId, newPassword));
    },
    [client, performMutation, userId, workspace],
  );

  const handleSignOut = useCallback(async () => {
    try {
      const { error } = await client.auth.signOut();
      if (error) setErrorMessage(error.message);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "No se pudo cerrar la sesión.");
    }
  }, [client]);

  return {
    workspace,
    isLoading,
    isSaving,
    errorMessage,
    reloadWorkspace,
    handleCreateCase,
    handleUpdateCase,
    handleValidateCase,
    handleDeleteCase,
    handleSubmitResponse,
    handleSaveProfile,
    handleChangePassword,
    handleSignOut,
  };
}
