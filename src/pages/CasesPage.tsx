import { useState } from "react";
import { AnswerFormDialog } from "../components/AnswerFormDialog";
import { CaseFormDialog, type CaseDraft } from "../components/CaseFormDialog";
import { caseStatusColor, formatCaseDate } from "../data/caseUtils";
import type { AppUser, CaseRecord, CaseStatus, ResponseRecord } from "../types";

const filters: Array<"Todos" | CaseStatus> = [
  "Todos",
  "Pendiente de validación",
  "Aprobado",
  "Cambios solicitados",
];

interface CasesPageProps {
  cases: CaseRecord[];
  responses: ResponseRecord[];
  currentUser: AppUser;
  isSaving: boolean;
  onCreateCase: (draft: CaseDraft) => Promise<boolean>;
  onUpdateCase: (caseId: string, draft: CaseDraft) => Promise<boolean>;
  onDeleteCase: (caseId: string) => Promise<boolean>;
  onSubmitResponse: (caseId: string, answers: string[]) => Promise<boolean>;
}

export function CasesPage({
  cases,
  responses,
  currentUser,
  isSaving,
  onCreateCase,
  onUpdateCase,
  onDeleteCase,
  onSubmitResponse,
}: CasesPageProps) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("Todos");
  const [isCreating, setIsCreating] = useState(false);
  const [editingCaseId, setEditingCaseId] = useState<string | null>(null);
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const editingCase = cases.find((item) => item.id === editingCaseId);
  const activeCase = cases.find((item) => item.id === activeCaseId);
  const visibleCases = cases.filter((item) => filter === "Todos" || item.status === filter);

  function handleUpdateCase(draft: CaseDraft) {
    if (!editingCase) return Promise.resolve(false);
    return onUpdateCase(editingCase.id, draft);
  }

  function handleSubmitResponse(answers: string[]) {
    if (!activeCase) return Promise.resolve(false);
    return onSubmitResponse(activeCase.id, answers);
  }

  function handleDeleteCase(item: CaseRecord, responseCount: number) {
    const responseWarning = responseCount
      ? ` También se eliminará${responseCount === 1 ? "" : "n"} ${responseCount} respuesta${responseCount === 1 ? "" : "s"} asociada${responseCount === 1 ? "" : "s"}.`
      : "";
    if (window.confirm(`¿Eliminar el caso ${item.title}? Esta acción no se puede deshacer.${responseWarning}`)) {
      void onDeleteCase(item.id);
    }
  }

  return (
    <main id="main-content" className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-sm font-medium text-slate-500">Espacio de trabajo</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-univ-blue sm:text-4xl">
            Casos
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Crea casos con contexto y preguntas para su validación.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreating(true)}
          disabled={isSaving}
          className="rounded-lg bg-univ-blue px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-900 disabled:cursor-wait disabled:opacity-60"
        >
          Crear caso
        </button>
      </header>

      <section className="mt-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" aria-label="Filtrar casos">
            {filters.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
                className={`rounded-lg px-3 py-2 text-xs transition ${
                  filter === item
                    ? "bg-univ-blue font-medium text-white"
                    : "bg-white text-slate-500 hover:bg-slate-100"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-400">{visibleCases.length} casos</span>
        </div>

        {visibleCases.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleCases.map((item) => {
              const responseCount = responses.filter((response) => response.caseId === item.id).length;
              const hasResponded = responses.some(
                (response) => response.caseId === item.id && response.submittedBy === currentUser.id,
              );
              const canRespond =
                currentUser.role === "helper" &&
                item.status === "Aprobado" &&
                item.createdBy !== currentUser.id &&
                !hasResponded;
              const canEdit =
                item.status !== "Aprobado" &&
                (currentUser.role === "admin" || item.createdBy === currentUser.id);

              return (
                <article
                  key={item.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-univ-blue">
                      {item.category}
                    </span>
                    <span className="inline-flex items-center gap-2 text-xs text-slate-600">
                      <span className={`size-2 rounded-full ${caseStatusColor(item.status)}`} />
                      {item.status}
                    </span>
                  </div>

                  <h2 className="mt-5 text-lg font-semibold leading-snug text-slate-900">
                    {item.title}
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{item.context}</p>

                  <details className="mt-5 rounded-xl bg-slate-50 px-4 py-3">
                    <summary className="cursor-pointer text-sm font-medium text-univ-blue">
                      Preguntas del caso <span className="text-slate-400">({item.questions.length})</span>
                    </summary>
                    <ul className="mt-3 list-inside list-decimal space-y-2 text-sm leading-6 text-slate-600">
                      {item.questions.map((question, index) => (
                        <li key={`${item.id}-question-${index}`}>{question}</li>
                      ))}
                    </ul>
                  </details>

                  {item.validationNote && (
                    <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
                      Observación: {item.validationNote}
                    </p>
                  )}

                  <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">Creado por</p>
                      <p className="mt-1 truncate text-sm font-medium text-slate-700">
                        {item.createdByName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-400">
                        {currentUser.role === "helper" ? "Tu respuesta" : "Respuestas"}
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {currentUser.role === "helper"
                          ? hasResponded
                            ? "Enviada"
                            : canRespond
                              ? "Disponible"
                              : "No disponible"
                          : responseCount}
                      </p>
                    </div>
                  </div>
                  <time className="mt-3 text-xs text-slate-400">
                    Creado {formatCaseDate(item.createdAt)}
                  </time>

                  {item.validatedByName && item.validatedAt && (
                    <p className="mt-3 text-xs text-slate-500">
                      Revisado por {item.validatedByName} · {formatCaseDate(item.validatedAt)}
                    </p>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                    {canRespond && (
                      <button
                        type="button"
                        onClick={() => setActiveCaseId(item.id)}
                        disabled={isSaving}
                        className="rounded-lg bg-univ-blue px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-900 disabled:cursor-wait disabled:opacity-60"
                      >
                        Responder caso
                      </button>
                    )}
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => setEditingCaseId(item.id)}
                        disabled={isSaving}
                        className="rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-200 disabled:cursor-wait disabled:opacity-60"
                      >
                        {item.status === "Cambios solicitados" ? "Editar y reenviar" : "Editar caso"}
                      </button>
                    )}
                    {currentUser.role === "admin" && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCase(item, responseCount)}
                        disabled={isSaving}
                        className="rounded-lg px-4 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-wait disabled:opacity-60"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <h2 className="text-base font-semibold text-slate-800">
              {cases.length === 0 ? "Aún no hay casos" : "No hay casos con este estado"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {cases.length === 0
                ? "Crea el primer caso con un contexto claro y las preguntas que quieras incluir."
                : "Prueba con otro filtro para ver los casos disponibles."}
            </p>
            {cases.length === 0 && (
              <button
                type="button"
                onClick={() => setIsCreating(true)}
                className="mt-5 rounded-lg bg-univ-blue px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-900"
              >
                Crear primer caso
              </button>
            )}
          </section>
        )}
      </section>

      {isCreating && (
        <CaseFormDialog onClose={() => setIsCreating(false)} onSubmit={onCreateCase} />
      )}
      {editingCase && (
        <CaseFormDialog
          initialDraft={{
            title: editingCase.title,
            category: editingCase.category,
            context: editingCase.context,
            questions: editingCase.questions,
          }}
          onClose={() => setEditingCaseId(null)}
          onSubmit={handleUpdateCase}
        />
      )}
      {activeCase && (
        <AnswerFormDialog
          caseItem={activeCase}
          isSaving={isSaving}
          onClose={() => setActiveCaseId(null)}
          onSubmit={handleSubmitResponse}
        />
      )}
    </main>
  );
}
