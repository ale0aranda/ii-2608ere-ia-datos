import type { NavigationItem, PageId, UserRole } from "../types";

const navigationItems: NavigationItem[] = [
  { id: "dashboard", label: "Resumen", icon: "grid" },
  { id: "cases", label: "Casos", icon: "folder" },
  { id: "validation", label: "Validación", icon: "check" },
  { id: "responses", label: "Respuestas", icon: "answer" },
  { id: "export", label: "Exportación", icon: "export" },
];

export function getNavigationItems(role: UserRole): NavigationItem[] {
  return navigationItems.filter(
    (item) =>
      item.id === "dashboard" ||
      item.id === "cases" ||
      item.id === "responses" ||
      ((item.id === "validation" || item.id === "export") &&
        (role === "admin" || role === "academic")),
  );
}

export const pageTitles: Record<PageId, string> = {
  dashboard: "Resumen",
  cases: "Casos",
  validation: "Validación",
  responses: "Respuestas",
  export: "Exportación",
  profile: "Mi perfil",
};
