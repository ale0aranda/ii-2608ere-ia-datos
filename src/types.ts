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
  mustChangePassword: boolean;
}

export interface DashboardMetric {
  label: string;
  value: string;
  description: string;
  icon: IconName;
  iconClasses: string;
}

export interface RecentCase {
  id: string;
  title: string;
  category: string;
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
