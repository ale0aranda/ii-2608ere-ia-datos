import type { PageId, UserRole } from "../types";

export const canValidateCase = (role: UserRole): boolean =>
  role === "academic" || role === "admin";

export const canDeleteCase = (role: UserRole): boolean => role === "admin";

export const canSubmitResponse = (role: UserRole): boolean => role === "helper";

export const canExportWorkspace = (role: UserRole): boolean => role !== "helper";

/** Evita título y vista desfasados si el rol no tiene acceso a la ruta. */
export const normalizePageForRole = (page: PageId, role: UserRole): PageId => {
  if (page === "validation" && !canValidateCase(role)) return "dashboard";
  if (page === "export" && !canExportWorkspace(role)) return "dashboard";
  return page;
};
