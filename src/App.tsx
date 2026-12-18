import { lazy, Suspense, useEffect, useState } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { LoginPage } from "./components/LoginPage";
import { MobileNavigation } from "./components/MobileNavigation";
import { Sidebar } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import { pageTitles } from "./data/navigation";
import {
  canExportWorkspace,
  canValidateCase,
  normalizePageForRole,
} from "./data/permissions";
import { useWorkspace } from "./data/useWorkspace";
import type { Database } from "./lib/database.types";
import { supabase, supabaseConfigurationMessage } from "./lib/supabase";
import { CasesPage } from "./pages/CasesPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ProfilePage } from "./pages/ProfilePage";
import { ResponsesPage } from "./pages/ResponsesPage";
import { ValidationPage } from "./pages/ValidationPage";
import type { PageId } from "./types";

const ExportPage = lazy(() =>
  import("./pages/ExportPage").then((m) => ({ default: m.ExportPage })),
);

function LoadingScreen({ message }: { message: string }) {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-5">
      <p className="text-sm text-slate-500" role="status">
        {message}
      </p>
    </main>
  );
}

/** Coordina sesión y aísla el workspace autenticado por `user.id`. */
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
    // Se suscribe antes de `getSession` para no perder eventos de sesión al montar.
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
        if (error)
          setAuthError(
            "No se pudo comprobar la sesión. Intenta iniciar sesión de nuevo.",
          );
        else setSession(data.session);
        setIsCheckingSession(false);
      })
      .catch(() => {
        if (!active) return;
        setAuthError(
          "No se pudo comprobar la sesión. Intenta iniciar sesión de nuevo.",
        );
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

  if (isCheckingSession)
    return <LoadingScreen message="Comprobando sesión..." />;
  if (!session) {
    return (
      <LoginPage
        client={supabase}
        configurationMessage=""
        initialErrorMessage={authError}
      />
    );
  }

  // Reinicia estados y efectos del workspace al cambiar de cuenta.
  return (
    <Workspace
      key={session.user.id}
      client={supabase}
      userId={session.user.id}
    />
  );
}

interface WorkspaceProps {
  client: SupabaseClient<Database>;
  userId: string;
}

function Workspace({ client, userId }: WorkspaceProps) {
  const [requestedPage, setRequestedPage] = useState<PageId>("dashboard");
  const {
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
  } = useWorkspace(client, userId);

  if (isLoading) return <LoadingScreen message="Cargando tu espacio..." />;

  if (!workspace) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-5">
        <section className="max-w-lg rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h1 className="text-lg font-semibold text-univ-blue">
            No se pudo cargar el espacio
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600" role="alert">
            {errorMessage}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void reloadWorkspace()}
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
  const activePage = normalizePageForRole(requestedPage, user.role);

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
        // Fallback defensivo; la autorización real debe ir en RLS/backend.
        return canValidateCase(user.role) ? (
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
        return canExportWorkspace(user.role) ? (
          <Suspense
            fallback={<LoadingScreen message="Cargando exportación..." />}
          >
            <ExportPage cases={cases} responses={responses} />
          </Suspense>
        ) : (
          <DashboardPage cases={cases} responses={responses} />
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
      <Sidebar
        activePage={activePage}
        currentRole={user.role}
        onNavigate={setRequestedPage}
      />
      <div className="md:pl-64">
        <Topbar
          currentPage={activePage}
          currentPageTitle={pageTitles[activePage]}
          currentUser={user}
          onNavigate={setRequestedPage}
        />
        <MobileNavigation
          activePage={activePage}
          currentRole={user.role}
          onNavigate={setRequestedPage}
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
