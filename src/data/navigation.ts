import type { NavigationItem, PageId } from "../types";

export const navigationItems: NavigationItem[] = [
  { id: "dashboard", label: "Resumen", icon: "grid" },
  { id: "cases", label: "Casos", icon: "folder" },
  { id: "validation", label: "Validación", icon: "check" },
  { id: "responses", label: "Respuestas", icon: "answer" },
  { id: "export", label: "Exportación", icon: "export" },
];

export const pageTitles: Record<PageId, string> = {
  dashboard: "Resumen",
  cases: "Casos",
  validation: "Validación",
  responses: "Respuestas",
  export: "Exportación",
  profile: "Mi perfil",
};
