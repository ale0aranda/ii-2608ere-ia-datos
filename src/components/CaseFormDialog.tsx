import { useState, type FormEvent } from "react";

export interface CaseDraft {
  title: string;
  category: string;
  context: string;
  questions: string[];
}

interface CaseFormDialogProps {
  initialDraft?: CaseDraft;
  onClose: () => void;
  onSubmit: (draft: CaseDraft) => boolean | Promise<boolean>;
}

const categories = ["Educación", "Energía", "Industria", "Movilidad", "Salud", "Servicios", "Otra"];

export function CaseFormDialog({ initialDraft, onClose, onSubmit }: CaseFormDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const formData = new FormData(event.currentTarget);
    const questionsValue = formData.get("questions");
    const questions =
      typeof questionsValue === "string"
        ? questionsValue
            .split("\n")
            .map((question) => question.trim())
            .filter(Boolean)
        : [];

    if (questions.length === 0) {
      const field = event.currentTarget.elements.namedItem("questions");
      if (field instanceof HTMLTextAreaElement) {
        field.setCustomValidity("Escribe al menos una pregunta.");
        field.reportValidity();
        field.setCustomValidity("");
      }
      return;
    }

    const title = formData.get("title");
    const category = formData.get("category");
    const context = formData.get("context");
    if (typeof title !== "string" || typeof category !== "string" || typeof context !== "string") {
      throw new Error("No se pudieron leer los campos del caso.");
    }

    if (title.trim().length < 5) {
      const field = event.currentTarget.elements.namedItem("title");
      if (field instanceof HTMLInputElement) {
        field.setCustomValidity("El título debe tener al menos 5 caracteres.");
        field.reportValidity();
        field.setCustomValidity("");
      }
      return;
    }

    if (context.trim().length < 30) {
      const field = event.currentTarget.elements.namedItem("context");
      if (field instanceof HTMLTextAreaElement) {
        field.setCustomValidity("El contexto debe tener al menos 30 caracteres.");
        field.reportValidity();
        field.setCustomValidity("");
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const saved = await onSubmit({
        title: title.trim(),
        category,
        context: context.trim(),
        questions,
      });
      if (saved) onClose();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/40 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose();
      }}
    >
      <section
        className="max-h-full w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-form-title"
      >
        <header className="border-b border-slate-100 px-6 py-5">
          <h2 id="case-form-title" className="text-lg font-semibold text-univ-blue">
            {initialDraft ? "Editar caso" : "Crear un caso"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Describe el contexto y formula las preguntas que quieras incluir.
          </p>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 px-6 py-5">
            <label className="block text-sm font-medium text-slate-700">
              Título
              <input
                autoFocus
                name="title"
                required
                minLength={5}
                maxLength={120}
                defaultValue={initialDraft?.title}
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal outline-none transition focus:border-univ-blue"
                placeholder="Ej. Estrategias de lectura en primer año"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Área
              <select
                name="category"
                required
                defaultValue={initialDraft?.category ?? ""}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal outline-none transition focus:border-univ-blue"
              >
                <option value="" disabled>
                  Selecciona un área
                </option>
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Contexto del caso
              <textarea
                name="context"
                required
                minLength={30}
                maxLength={1600}
                rows={4}
                defaultValue={initialDraft?.context}
                className="mt-2 w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal leading-6 outline-none transition focus:border-univ-blue"
                placeholder="Describe la situación, los datos disponibles y el problema."
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Preguntas del caso
              <textarea
                name="questions"
                required
                rows={4}
                defaultValue={initialDraft?.questions.join("\n")}
                className="mt-2 w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal leading-6 outline-none transition focus:border-univ-blue"
                placeholder={"Escribe una pregunta por línea\n¿Qué evidencia explica el cambio?"}
              />
              <span className="mt-1.5 block text-xs font-normal text-slate-400">
                Escribe una pregunta por línea.
              </span>
            </label>

            <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-900">
              El caso se guardará como pendiente de validación.
            </p>
          </div>

          <footer className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-100 disabled:opacity-60"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-univ-blue px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-900 disabled:cursor-wait disabled:opacity-60"
            >
              {isSubmitting ? "Guardando..." : initialDraft ? "Guardar cambios" : "Crear caso"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
