import { useEffect, useState } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import type { CaseDraft } from "./components/CaseFormDialog";
import { LoginPage } from "./components/LoginPage";
import { MobileNavigation } from "./components/MobileNavigation";
import { Sidebar } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import {
  changeUserPassword,
  createCase,
  deleteCase,
  loadWorkspace,
  submitResponse,
  updateCase,
  updateUserProfile,
  validateCase,
} from "./data/records";
import { pageTitles } from "./data/navigation";
import { CasesPage } from "./pages/CasesPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ExportPage } from "./pages/ExportPage";
import { ProfilePage } from "./pages/ProfilePage";
import { ResponsesPage } from "./pages/ResponsesPage";
import { ValidationPage } from "./pages/ValidationPage";
import { supabase, supabaseConfigurationMessage } from "./lib/supabase";
import type { Database } from "./lib/database.types";
import type { CaseStatus, PageId } from "./types";

function LoadingScreen({ message }: { message: string }) {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-5">
      <p className="text-sm text-slate-500" role="status">
        {message}
      </p>
    </main>
  );
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (!supabase) {
      setIsCheckingSession(false);
      return;
    }

    let active = true;
    const client = supabase;
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthError("");
      setIsCheckingSession(false);
    });

    client.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setAuthError("No se pudo comprobar la sesión. Intenta iniciar sesión de nuevo.");
        else setSession(data.session);
        setIsCheckingSession(false);
      })
      .catch(() => {
        if (!active) return;
        setAuthError("No se pudo comprobar la sesión. Intenta iniciar sesión de nuevo.");
        setIsCheckingSession(false);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (!supabase) {
    return (
      <LoginPage
        client={null}
        configurationMessage={supabaseConfigurationMessage}
        initialErrorMessage=""
      />
    );
  }

  if (isCheckingSession) return <LoadingScreen message="Comprobando sesión..." />;
  if (!session) {
    return <LoginPage client={supabase} configurationMessage="" initialErrorMessage={authError} />;
  }

  return <Workspace key={session.user.id} client={supabase} userId={session.user.id} />;
}

interface WorkspaceProps {
  client: SupabaseClient<Database>;
  userId: string;
}

function Workspace({ client, userId }: WorkspaceProps) {
  const [activePage, setActivePage] = useState<PageId>("dashboard");
  const [workspace, setWorkspace] = useState<Awaited<ReturnType<typeof loadWorkspace>> | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function refreshWorkspace() {
    const data = await loadWorkspace(client, userId);
    setWorkspace(data);
  }

  useEffect(() => {
    let active = true;

    loadWorkspace(client, userId)
      .then((data) => {
        if (!active) return;
        setWorkspace(data);
        setErrorMessage("");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setErrorMessage(
          error instanceof Error ? error.message : "No se pudieron cargar los datos.",
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [client, userId]);

  async function performMutation(action: () => Promise<string | void>) {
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
  }

  async function handleCreateCase(draft: CaseDraft) {
    if (!workspace) return false;
    return performMutation(() => createCase(client, userId, draft));
  }

  async function handleUpdateCase(caseId: string, draft: CaseDraft) {
    if (!workspace) return false;
    return performMutation(() => updateCase(client, caseId, draft));
  }

  async function handleValidateCase(
    caseId: string,
    status: Exclude<CaseStatus, "Pendiente de validación">,
    note: string,
  ) {
    if (
      !workspace ||
      (workspace.user.role !== "academic" && workspace.user.role !== "admin")
    ) {
      return false;
    }
    return performMutation(() => validateCase(client, caseId, workspace.user.role, status, note));
  }

  async function handleDeleteCase(caseId: string) {
    if (!workspace || workspace.user.role !== "admin") return false;
    return performMutation(() => deleteCase(client, caseId));
  }

  async function handleSubmitResponse(caseId: string, answers: string[]) {
    if (!workspace || workspace.user.role !== "helper") return false;
    return performMutation(() => submitResponse(client, caseId, userId, answers));
  }

  async function handleSaveProfile(
    displayName: string,
    avatarFile: File | null,
    removeAvatar: boolean,
  ) {
    if (!workspace) return false;
    return performMutation(() =>
      updateUserProfile(client, userId, displayName, avatarFile, removeAvatar),
    );
  }

  async function handleChangePassword(newPassword: string) {
    if (!workspace) return false;
    return performMutation(() => changeUserPassword(client, userId, newPassword));
  }

  async function handleSignOut() {
    try {
      const { error } = await client.auth.signOut();
      if (error) setErrorMessage(error.message);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "No se pudo cerrar la sesión.");
    }
  }

  if (isLoading) return <LoadingScreen message="Cargando tu espacio..." />;

  if (!workspace) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-5">
        <section className="max-w-lg rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h1 className="text-lg font-semibold text-univ-blue">No se pudo cargar el espacio</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600" role="alert">
            {errorMessage}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setIsLoading(true);
                setErrorMessage("");
                void refreshWorkspace()
                  .catch((error: unknown) =>
                    setErrorMessage(
                      error instanceof Error ? error.message : "No se pudieron cargar los datos.",
                    ),
                  )
                  .finally(() => setIsLoading(false));
              }}
              className="rounded-lg bg-univ-blue px-4 py-2.5 text-sm font-medium text-white"
            >
              Reintentar
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="rounded-lg px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-100"
            >
              Cerrar sesión
            </button>
          </div>
        </section>
      </main>
    );
  }

  const { user, cases, responses } = workspace;

  function renderActivePage() {
    switch (activePage) {
      case "dashboard":
        return <DashboardPage cases={cases} responses={responses} />;
      case "cases":
        return (
          <CasesPage
            cases={cases}
            responses={responses}
            currentUser={user}
            isSaving={isSaving}
            onCreateCase={handleCreateCase}
            onUpdateCase={handleUpdateCase}
            onDeleteCase={handleDeleteCase}
            onSubmitResponse={handleSubmitResponse}
          />
        );
      case "validation":
        return user.role === "academic" || user.role === "admin" ? (
          <ValidationPage
            cases={cases}
            currentUser={user}
            isSaving={isSaving}
            onValidateCase={handleValidateCase}
          />
        ) : (
          <DashboardPage cases={cases} responses={responses} />
        );
      case "responses":
        return (
          <ResponsesPage
            cases={cases}
            responses={responses}
            currentUser={user}
            isSaving={isSaving}
            onSubmitResponse={handleSubmitResponse}
          />
        );
      case "export":
        return user.role === "helper" ? (
          <DashboardPage cases={cases} responses={responses} />
        ) : (
          <ExportPage cases={cases} responses={responses} />
        );
      case "profile":
        return (
          <ProfilePage
            currentUser={user}
            isSaving={isSaving}
            onSaveProfile={handleSaveProfile}
            onChangePassword={handleChangePassword}
            onSignOut={() => void handleSignOut()}
          />
        );
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar activePage={activePage} currentRole={user.role} onNavigate={setActivePage} />
      <div className="md:pl-64">
        <Topbar
          currentPage={activePage}
          currentPageTitle={pageTitles[activePage]}
          currentUser={user}
          onNavigate={setActivePage}
        />
        <MobileNavigation
          activePage={activePage}
          currentRole={user.role}
          onNavigate={setActivePage}
        />
        {errorMessage && (
          <p
            className="mx-5 mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800 sm:mx-8"
            role="alert"
          >
            {errorMessage}
          </p>
        )}
        {isSaving && (
          <p className="sr-only" role="status">
            Guardando cambios...
          </p>
        )}
        {renderActivePage()}
      </div>
    </div>
  );
}
