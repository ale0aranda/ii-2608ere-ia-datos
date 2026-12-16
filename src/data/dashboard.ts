import { caseStatusColor, formatCaseDate } from "./caseUtils";
import type { CaseRecord, DashboardMetric, RecentCase, ResponseRecord } from "../types";

export function getDashboardMetrics(
  cases: CaseRecord[],
  responses: ResponseRecord[],
): DashboardMetric[] {
  return [
    {
      label: "Casos totales",
      value: String(cases.length),
      description: "Casos registrados en el espacio",
      icon: "folder",
      iconClasses: "bg-blue-50 text-univ-blue",
    },
    {
      label: "Por validar",
      value: String(cases.filter((item) => item.status === "Pendiente de validación").length),
      description: "Esperando revisión académica",
      icon: "check",
      iconClasses: "bg-amber-50 text-amber-700",
    },
    {
      label: "Aprobados",
      value: String(cases.filter((item) => item.status === "Aprobado").length),
      description: "Disponibles para responder",
      icon: "grid",
      iconClasses: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Respuestas",
      value: String(responses.length),
      description: "Respuestas enviadas",
      icon: "answer",
      iconClasses: "bg-yellow-50 text-yellow-700",
    },
  ];
}

export function getRecentCases(cases: CaseRecord[]): RecentCase[] {
  return cases.slice(0, 3).map((item) => ({
    id: item.id,
    title: item.title,
    category: item.category,
    date: formatCaseDate(item.createdAt),
    status: item.status,
    statusColor: caseStatusColor(item.status),
  }));
}
