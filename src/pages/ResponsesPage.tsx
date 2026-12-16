import { useState } from "react";
import { AnswerFormDialog } from "../components/AnswerFormDialog";
import { formatCaseDate } from "../data/caseUtils";
import type { AppUser, CaseRecord, ResponseRecord } from "../types";

interface ResponsesPageProps {
  cases: CaseRecord[];
  responses: ResponseRecord[];
  currentUser: AppUser;
  isSaving: boolean;
  onSubmitResponse: (caseId: string, answers: string[]) => Promise<boolean>;
}

export function ResponsesPage({
  cases,
  responses,
  currentUser,
  isSaving,
  onSubmitResponse,
}: ResponsesPageProps) {
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const activeCase = cases.find((item) => item.id === activeCaseId);
  const availableCases =
    currentUser.role === "helper"
      ? cases.filter(
          (item) =>
            item.status === "Aprobado" &&
            item.createdBy !== currentUser.id &&
            !responses.some(
              (response) =>
                response.caseId === item.id && response.submittedBy === currentUser.id,
            ),
        )
      : [];
  const visibleResponses =
    currentUser.role === "helper"
      ? responses.filter((response) => response.submittedBy === currentUser.id)
      : responses;

  async function handleSubmit(answers: string[]) {
    if (!activeCase) return false;
    return onSubmitResponse(activeCase.id, answers);
  }

  return (
    <main id="main-content" className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
      <header>
        <p className="text-sm font-medium text-slate-500">Espacio de trabajo</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-univ-blue sm:text-4xl">
          Respuestas
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {currentUser.role === "helper"
            ? "Responde casos aprobados y consulta tus envíos."
            : "Consulta las respuestas enviadas y su trazabilidad."}
        </p>
      </header>

      {currentUser.role === "helper" && (
        <section className="mt-8">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-univ-blue">Casos disponibles para responder</h2>
            <p className="mt-1 text-sm text-slate-500">
              Solo puedes responder casos aprobados creados por otra persona, una vez por caso.
            </p>
          </div>
          {availableCases.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {availableCases.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
                >
                  <p className="text-xs font-medium text-slate-500">{item.category}</p>
                  <h3 className="mt-2 text-lg font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{item.context}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs text-slate-500">
                      {item.questions.length} {item.questions.length === 1 ? "pregunta" : "preguntas"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveCaseId(item.id)}
                      disabled={isSaving}
                      className="rounded-lg bg-univ-blue px-4 py-2 text-sm font-medium text-white hover:bg-blue-900 disabled:cursor-wait disabled:opacity-60"
                    >
                      Responder
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
              <h3 className="text-base font-semibold text-slate-800">
                No hay casos disponibles
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
                Aparecerán aquí los casos aprobados creados por otras personas que aún no hayas
                respondido.
              </p>
            </section>
          )}
        </section>
      )}

      <section className="mt-9">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-univ-blue">
            {currentUser.role === "helper" ? "Mis respuestas" : "Respuestas recibidas"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {visibleResponses.length} {visibleResponses.length === 1 ? "registro" : "registros"}
          </p>
        </div>

        {visibleResponses.length ? (
          <div className="space-y-4">
            {visibleResponses.map((response) => {
              const caseItem = cases.find((item) => item.id === response.caseId);
              if (!caseItem) return null;
              return (
                <article
                  key={response.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-slate-500">{caseItem.category}</p>
                      <h3 className="mt-2 text-lg font-semibold text-slate-900">{caseItem.title}</h3>
                    </div>
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
                      {response.status}
                    </span>
                  </div>
                  <div className="mt-5 space-y-4">
                    {response.answers.map((answer, index) => (
                      <div key={`${response.id}-answer-${index}`}>
                        <h4 className="text-xs font-medium text-slate-500">
                          {caseItem.questions[index] ?? "Respuesta"}
                        </h4>
                        <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                          {answer}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500">
                    Respondido por{" "}
                    <strong className="font-medium text-slate-700">{response.submittedByName}</strong>
                    {" · "}
                    {formatCaseDate(response.submittedAt)}
                  </p>
                </article>
              );
            })}
          </div>
        ) : (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
            <h3 className="text-base font-semibold text-slate-800">Aún no hay respuestas</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Los envíos aparecerán aquí con el nombre de quien respondió y su fecha.
            </p>
          </section>
        )}
      </section>

      {activeCase && (
        <AnswerFormDialog
          caseItem={activeCase}
          isSaving={isSaving}
          onClose={() => setActiveCaseId(null)}
          onSubmit={handleSubmit}
        />
      )}
    </main>
  );
}
