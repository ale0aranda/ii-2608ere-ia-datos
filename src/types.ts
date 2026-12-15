export type IconName = "grid" | "folder" | "check" | "answer" | "export" | "user";
export type PageId = "dashboard" | "cases" | "validation" | "responses" | "export" | "profile";

export interface NavigationItem {
  id: PageId;
  label: string;
  icon: IconName;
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
  status: string;
  statusColor: string;
}
