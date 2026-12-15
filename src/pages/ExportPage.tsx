import { useState } from "react";
import type { CaseRecord, ResponseRecord } from "../types";

type ExportFormat = "jsonl" | "csv";

interface ExportRecord {
  case_id: string;
  category: string;
  question: string;
  answer: string;
}

interface ExportPageProps {
  cases: CaseRecord[];
  responses: ResponseRecord[];
}

function createExportRecords(cases: CaseRecord[], responses: ResponseRecord[]): ExportRecord[] {
  const caseAliases = new Map<string, string>();
  const records: ExportRecord[] = [];

  responses.forEach((response) => {
    const caseItem = cases.find((item) => item.id === response.caseId);
    if (!caseItem) return;

    let caseId = caseAliases.get(caseItem.id);
    if (!caseId) {
      caseId = `caso_${String(caseAliases.size + 1).padStart(3, "0")}`;
      caseAliases.set(caseItem.id, caseId);
    }

    response.answers.forEach((answer, index) => {
      const question = caseItem.questions[index];
      if (!question || !answer.trim()) return;
      records.push({
        case_id: caseId,
        category: caseItem.category,
        question: question.trim(),
        answer: answer.trim(),
      });
    });
  });

  return records;
}

function toCsv(records: ExportRecord[]) {
  const columns: (keyof ExportRecord)[] = ["case_id", "category", "question", "answer"];
  const escapeValue = (value: string) => {
    const safeValue = /^[\t\r\n ]*[=+\-@]/.test(value) ? `'${value}` : value;
    return `"${safeValue.replace(/"/g, '""')}"`;
  };
  const rows = records.map((record) =>
    columns.map((column) => escapeValue(record[column])).join(","),
  );
  return [columns.join(","), ...rows].join("\n");
}

function downloadExport(records: ExportRecord[], format: ExportFormat) {
  const content =
    format === "jsonl"
      ? records.map((record) => JSON.stringify(record)).join("\n")
      : toCsv(records);
  const mimeType = format === "jsonl" ? "application/x-ndjson" : "text/csv;charset=utf-8";
  const file = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = url;
  link.download = `casoteca-respuestas.${format}`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function ExportPage({ cases, responses }: ExportPageProps) {
  const [format, setFormat] = useState<ExportFormat>("jsonl");
  const records = createExportRecords(cases, responses);
  const preview = records[0];

  return (
    <main id="main-content" className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
      <header>
        <p className="text-sm font-medium text-slate-500">Espacio de trabajo</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-univ-blue sm:text-4xl">
          Exportación
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Descarga respuestas registradas en formato CSV o JSONL.
        </p>
      </header>

      <section className="mt-8 grid gap-5 lg:grid-cols-5">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-2">
          <h2 className="text-base font-semibold text-univ-blue">Preparar archivo</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Los nombres se excluyen y los identificadores de caso se reemplazan por códigos
            anónimos.
          </p>

          <div className="mt-5">
            <p className="text-xs font-medium text-slate-700">Formato</p>
            <div className="mt-2 flex gap-2">
              {(["jsonl", "csv"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={format === item}
                  onClick={() => setFormat(item)}
                  className={`rounded-lg px-4 py-2 text-xs font-medium uppercase transition ${
                    format === item
                      ? "bg-univ-blue text-white"
                      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-y border-slate-100 py-4">
            <span className="text-xs text-slate-500">Filas pregunta-respuesta</span>
            <strong className="text-sm font-semibold text-univ-blue">{records.length}</strong>
          </div>

          <button
            type="button"
            onClick={() => downloadExport(records, format)}
            disabled={records.length === 0}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-univ-blue px-4 py-3 text-sm font-medium text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Descargar {format.toUpperCase()}
            <span aria-hidden="true">↓</span>
          </button>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-3">
          <h2 className="text-base font-semibold text-univ-blue">Vista previa</h2>
          <p className="mt-1 text-sm text-slate-500">
            Cada fila representa una pregunta y su respuesta.
          </p>
          {preview ? (
            <pre className="mt-5 overflow-x-auto rounded-xl bg-slate-950 p-5 text-xs leading-6 text-slate-100">
              <code>
                {format === "jsonl"
                  ? JSON.stringify(preview, null, 2)
                  : [
                      "case_id,category,question,answer",
                      Object.values(preview)
                        .map((value) => `"${value.replace(/"/g, '""')}"`)
                        .join(","),
                    ].join("\n")}
              </code>
            </pre>
          ) : (
            <p className="mt-5 rounded-xl bg-slate-50 p-5 text-sm leading-6 text-slate-500">
              No hay respuestas registradas para exportar. Los archivos estarán disponibles cuando
              se habilite el envío de respuestas.
            </p>
          )}
        </article>
      </section>

      <p className="mt-5 max-w-3xl text-xs leading-5 text-slate-400">
        Esta exportación básica excluye nombres, puntajes y comentarios de revisión. No normaliza
        datos ni prepara un conjunto para entrenar IA.
      </p>
    </main>
  );
}
