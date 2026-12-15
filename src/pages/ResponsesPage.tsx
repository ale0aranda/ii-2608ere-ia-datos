import { formatCaseDate } from "../data/caseStorage";
import type { CaseRecord, ResponseRecord } from "../types";

interface ResponsesPageProps {
  cases: CaseRecord[];
  responses: ResponseRecord[];
}

export function ResponsesPage({ cases, responses }: ResponsesPageProps) {
  return (
    <main id="main-content" className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
      <header>
        <p className="text-sm font-medium text-slate-500">Espacio de trabajo</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-univ-blue sm:text-4xl">
          Respuestas
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Consulta las respuestas enviadas y su trazabilidad.
        </p>
      </header>

      <aside className="mt-6 rounded-xl border border-blue-100 bg-blue-50 px-4 py-4 text-sm leading-6 text-blue-900">
        El envío de respuestas se habilitará al integrar el inicio de sesión de ayudantes. Así se
        podrá verificar quién responde y evitar que alguien responda un caso propio.
      </aside>

      <section className="mt-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-univ-blue">Respuestas recibidas</h2>
            <p className="mt-1 text-sm text-slate-500">
              {responses.length} {responses.length === 1 ? "respuesta" : "respuestas"}
            </p>
          </div>
        </div>

        {responses.length ? (
          <div className="space-y-4">
            {responses.map((response) => {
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
                      <h3 className="mt-2 text-lg font-semibold text-slate-900">
                        {caseItem.title}
                      </h3>
                    </div>
                    <time className="text-xs text-slate-500">
                      {formatCaseDate(response.submittedAt)}
                    </time>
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
                    <strong className="font-medium text-slate-700">{response.submittedBy}</strong>
                  </p>
                </article>
              );
            })}
          </div>
        ) : (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <h2 className="text-base font-semibold text-slate-800">Aún no hay respuestas</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Las respuestas aparecerán aquí después de habilitar el acceso de ayudantes y recibir
              los primeros envíos.
            </p>
          </section>
        )}
      </section>
    </main>
  );
}
