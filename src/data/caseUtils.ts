import type { CaseStatus } from "../types";

const CASE_STATUS_COLORS: Record<CaseStatus, string> = {
  "Pendiente de validación": "bg-univ-yellow",
  Aprobado: "bg-emerald-600",
  "Cambios solicitados": "bg-orange-500",
};

const caseDateFormatter = new Intl.DateTimeFormat("es-CL", {
  dateStyle: "medium",
  timeStyle: "short",
});

/** Formatea una fecha ISO para UI; devuelve el valor original si no es parseable. */
export function formatCaseDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : caseDateFormatter.format(date);
}

export function caseStatusColor(status: CaseStatus) {
  return CASE_STATUS_COLORS[status];
}
