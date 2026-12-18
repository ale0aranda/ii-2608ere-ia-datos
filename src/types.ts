export type IconName = "grid" | "folder" | "check" | "answer" | "export" | "user";
export type PageId = "dashboard" | "cases" | "validation" | "responses" | "export" | "profile";
export type UserRole = "admin" | "academic" | "helper";
export type CaseStatus = "Pendiente de validación" | "Aprobado" | "Cambios solicitados";
export type ResponseStatus = "Pendiente de revisión" | "Revisada";

export interface NavigationItem {
  id: PageId;
  label: string;
  icon: IconName;
}

export interface AppUser {
  id: string;
  name: string;
  initials: string;
  avatarUrl: string | null;
  role: UserRole;
  roleLabel: string;
  /** Bloquea el acceso normal hasta completar el cambio de clave. */
  mustChangePassword: boolean;
}

export interface DashboardMetric {
  label: string;
  value: string;
  description: string;
  icon: IconName;
  /** TODO: mover clases de Tailwind a un mapa por `icon` fuera del modelo. */
  iconClasses: string;
}

export interface RecentCase {
  id: string;
  title: string;
  category: string;
  /** Esperado ya formateado para UI; usar ISO si se ordena en cliente. */
  date: string;
  status: CaseStatus;
  statusColor: string;
}

export interface CaseRecord {
  id: string;
  title: string;
  category: string;
  context: string;
  questions: string[];
  createdAt: string;
  createdBy: string;
  createdByName: string;
  status: CaseStatus;
  /** Obligatorio en flujo de negocio cuando `status` es `"Cambios solicitados"`. */
  validationNote?: string;
  validatedBy?: string;
  validatedByName?: string;
  validatedAt?: string;
}

export interface ResponseRecord {
  id: string;
  caseId: string;
  answers: string[];
  submittedBy: string;
  submittedByName: string;
  submittedAt: string;
  status: ResponseStatus;
}
