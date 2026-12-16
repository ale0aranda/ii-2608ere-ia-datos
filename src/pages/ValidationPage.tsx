import { useState } from "react";
import { caseStatusColor, formatCaseDate } from "../data/caseUtils";
import type { AppUser, CaseRecord, CaseStatus } from "../types";

type ValidationDecision = Exclude<CaseStatus, "Pendiente de validación">;

interface ValidationPageProps {
  cases: CaseRecord[];
  currentUser: AppUser;
  isSaving: boolean;
  onValidateCase: (
    caseId: string,
    status: ValidationDecision,
    note: string,
  ) => Promise<boolean>;
}

export function ValidationPage({
  cases,
  currentUser,
  isSaving,
  onValidateCase,
}: ValidationPageProps) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const pendingCases = cases.filter(
    (item) =>
      item.status === "Pendiente de validación" &&
      (currentUser.role === "admin" || item.createdBy !== currentUser.id),
  );

  async function decide(caseId: string, status: ValidationDecision) {
    const saved = await onValidateCase(caseId, status, notes[caseId]?.trim() ?? "");
    if (saved) {
      setNotes((current) => ({ ...current, [caseId]: "" }));
    }
  }

  return (
    <main id="main-content" className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
      <header>
        <p className="text-sm font-medium text-slate-500">Espacio de trabajo</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-univ-blue sm:text-4xl">
          Validación de casos
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Revisa el contexto y las preguntas antes de habilitar un caso.
        </p>
      </header>

      <section className="mt-8 space-y-4">
        {pendingCases.length ? (
          pendingCases.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-slate-500">{item.category}</p>
                  <h2 className="mt-2 text-lg font-semibold text-slate-900">{item.title}</h2>
                </div>
                <span className="inline-flex items-center gap-2 text-xs text-slate-600">
                  <span className={`size-2 rounded-full ${caseStatusColor(item.status)}`} />
                  {item.status}
                </span>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-600">{item.context}</p>

              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <h3 className="text-sm font-semibold text-slate-800">Preguntas del caso</h3>
                <ol className="mt-3 list-inside list-decimal space-y-2 text-sm leading-6 text-slate-600">
                  {item.questions.map((question, index) => (
                    <li key={`${item.id}-question-${index}`}>{question}</li>
                  ))}
                </ol>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                <span>
                  Creado por{" "}
                  <strong className="font-medium text-slate-700">                  {item.createdByName}</strong>
                </span>
                <time>{formatCaseDate(item.createdAt)}</time>
              </div>

              <label className="mt-5 block text-sm font-medium text-slate-700">
                Observación para solicitar cambios
                <textarea
                  value={notes[item.id] ?? ""}
                  onChange={(event) =>
                    setNotes((current) => ({ ...current, [item.id]: event.target.value }))
                  }
                  rows={3}
                  maxLength={1000}
                  className="mt-2 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal leading-6 outline-none focus:border-univ-blue"
                  placeholder="Indica qué se debería aclarar si devuelves el caso."
                />
              </label>

              <div className="mt-4 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={() => decide(item.id, "Cambios solicitados")}
                  disabled={!notes[item.id]?.trim() || isSaving}
                  className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Solicitar cambios
                </button>
                <button
                  type="button"
                  onClick={() => void decide(item.id, "Aprobado")}
                  disabled={isSaving}
                  className="rounded-lg bg-univ-blue px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-900"
                >
                  Aprobar caso
                </button>
              </div>
            </article>
          ))
        ) : (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <h2 className="text-base font-semibold text-slate-800">No hay casos pendientes</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Los casos nuevos aparecerán aquí para su revisión.
            </p>
          </section>
        )}
      </section>
    </main>
  );
}
