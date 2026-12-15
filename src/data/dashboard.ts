import type { DashboardMetric, RecentCase } from "../types";

export const dashboardMetrics: DashboardMetric[] = [
  {
    label: "Casos totales",
    value: "12",
    description: "Casos registrados en el espacio",
    icon: "folder",
    iconClasses: "bg-blue-50 text-univ-blue",
  },
  {
    label: "Por validar",
    value: "4",
    description: "Esperando revisión académica",
    icon: "check",
    iconClasses: "bg-amber-50 text-amber-700",
  },
  {
    label: "Aprobados",
    value: "8",
    description: "Disponibles para responder",
    icon: "grid",
    iconClasses: "bg-emerald-50 text-emerald-700",
  },
  {
    label: "Respuestas",
    value: "16",
    description: "Enviadas por ayudantes",
    icon: "answer",
    iconClasses: "bg-yellow-50 text-yellow-700",
  },
];

export const recentCases: RecentCase[] = [
  {
    id: "case-1",
    title: "Acompañamiento a estudiantes de primer año",
    category: "Intervención pedagógica",
    date: "Hoy, 10:42",
    status: "Aprobado",
    statusColor: "bg-emerald-500",
  },
  {
    id: "case-2",
    title: "Estrategias para favorecer la participación",
    category: "Inclusión educativa",
    date: "Ayer",
    status: "Pendiente de validación",
    statusColor: "bg-univ-yellow",
  },
  {
    id: "case-3",
    title: "Retroalimentación en proyectos de aula",
    category: "Evaluación formativa",
    date: "12 dic",
    status: "Aprobado",
    statusColor: "bg-emerald-500",
  },
];
