import type { CaseStatus } from "../types";

export function formatCaseDate(value: string) {
  return new Intl.DateTimeFormat("es-CL", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function caseStatusColor(status: CaseStatus) {
  switch (status) {
    case "Pendiente de validación":
      return "bg-univ-yellow";
    case "Aprobado":
      return "bg-emerald-600";
    case "Cambios solicitados":
      return "bg-orange-500";
  }
}
