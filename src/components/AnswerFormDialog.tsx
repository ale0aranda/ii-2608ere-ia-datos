import { useState, type FormEvent } from "react";
import type { CaseRecord } from "../types";

interface AnswerFormDialogProps {
  caseItem: CaseRecord;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (answers: string[]) => Promise<boolean>;
}

export function AnswerFormDialog({
  caseItem,
  isSaving,
  onClose,
  onSubmit,
}: AnswerFormDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || isSaving) return;

    const formData = new FormData(event.currentTarget);
    const answers = caseItem.questions.map((_, index) =>
      String(formData.get(`answer-${index}`) ?? "").trim(),
    );
    const emptyAnswerIndex = answers.findIndex((answer) => answer.length < 10);
    if (emptyAnswerIndex !== -1) {
      const field = event.currentTarget.elements.namedItem(`answer-${emptyAnswerIndex}`);
      if (field instanceof HTMLTextAreaElement) {
        field.setCustomValidity("La respuesta debe tener al menos 10 caracteres.");
        field.reportValidity();
        field.setCustomValidity("");
      }
      return;
    }

    setIsSubmitting(true);
    try {
      if (await onSubmit(answers)) onClose();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/40 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting && !isSaving) onClose();
      }}
    >
      <section
        className="max-h-full w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="answer-case-title"
      >
        <header className="border-b border-slate-100 px-6 py-5">
          <p className="text-xs font-medium text-slate-500">{caseItem.category}</p>
          <h2 id="answer-case-title" className="mt-1 text-lg font-semibold text-univ-blue">
            {caseItem.title}
          </h2>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 px-6 py-5">
            <p className="text-sm leading-6 text-slate-600">{caseItem.context}</p>
            {caseItem.questions.map((question, index) => (
              <label
                key={`${caseItem.id}-question-${index}`}
                className="block text-sm font-medium text-slate-700"
              >
                <span className="mb-2 block font-mono text-xs text-slate-400">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {question}
                <textarea
                  autoFocus={index === 0}
                  name={`answer-${index}`}
                  required
                  minLength={10}
                  maxLength={5000}
                  rows={4}
                  className="mt-2 w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal leading-6 outline-none transition focus:border-univ-blue"
                  placeholder="Escribe tu respuesta"
                />
              </label>
            ))}
            <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-900">
              Revisa tus respuestas antes de enviarlas. Una vez enviadas, no se pueden editar.
            </p>
          </div>

          <footer className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting || isSaving}
              className="rounded-lg px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-100 disabled:opacity-60"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isSaving}
              className="rounded-lg bg-univ-blue px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-900 disabled:cursor-wait disabled:opacity-60"
            >
              {isSubmitting || isSaving ? "Enviando..." : "Enviar respuestas"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
