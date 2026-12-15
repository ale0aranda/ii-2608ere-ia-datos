import { useState } from "react";
import type { CaseDraft } from "./components/CaseFormDialog";
import { MobileNavigation } from "./components/MobileNavigation";
import { Sidebar } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import { loadCases, saveCases } from "./data/caseStorage";
import { pageTitles } from "./data/navigation";
import { CasesPage } from "./pages/CasesPage";
import { DashboardPage } from "./pages/DashboardPage";
import type { CaseRecord, PageId } from "./types";

interface LocalCaseState {
  cases: CaseRecord[];
  error: string;
}

function initializeCases(): LocalCaseState {
  try {
    return { cases: loadCases(), error: "" };
  } catch (error) {
    return {
      cases: [],
      error: error instanceof Error ? error.message : "No se pudieron cargar los casos.",
    };
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>("dashboard");
  const [caseState, setCaseState] = useState(initializeCases);

  function persistCases(nextCases: CaseRecord[]) {
    try {
      saveCases(nextCases);
      setCaseState({ cases: nextCases, error: "" });
      return true;
    } catch (error) {
      setCaseState((current) => ({
        ...current,
        error: error instanceof Error ? error.message : "No se pudieron guardar los casos.",
      }));
      return false;
    }
  }

  function handleCreateCase(draft: CaseDraft) {
    const newCase: CaseRecord = {
      id: crypto.randomUUID(),
      ...draft,
      createdAt: new Date().toISOString(),
      createdBy: "Alejandro",
      status: "Pendiente de validación",
    };
    return persistCases([newCase, ...caseState.cases]);
  }

  function handleUpdateCase(caseId: string, draft: CaseDraft) {
    const caseToUpdate = caseState.cases.find((item) => item.id === caseId);
    if (!caseToUpdate || caseToUpdate.status === "Aprobado") return false;

    const nextCases = caseState.cases.map((item) =>
      item.id === caseId ? { ...item, ...draft, status: "Pendiente de validación" as const } : item,
    );
    return persistCases(nextCases);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <div className="md:pl-64">
        <Topbar currentPageTitle={pageTitles[activePage]} />
        <MobileNavigation activePage={activePage} onNavigate={setActivePage} />
        {caseState.error && (
          <p
            className="mx-5 mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800 sm:mx-8"
            role="alert"
          >
            {caseState.error}
          </p>
        )}
        {activePage === "cases" ? (
          <CasesPage
            cases={caseState.cases}
            onCreateCase={handleCreateCase}
            onUpdateCase={handleUpdateCase}
          />
        ) : (
          <DashboardPage cases={caseState.cases} />
        )}
      </div>
    </div>
  );
}
