import { getNavigationItems } from "../data/navigation";
import type { PageId, UserRole } from "../types";

interface MobileNavigationProps {
  activePage: PageId;
  currentRole: UserRole;
  onNavigate: (page: PageId) => void;
}

export function MobileNavigation({ activePage, currentRole, onNavigate }: MobileNavigationProps) {
  const navigationItems = getNavigationItems(currentRole);
  return (
    <nav
      className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-3 py-2 md:hidden"
      aria-label="Navegación principal"
    >
      {navigationItems.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onNavigate(item.id)}
          aria-current={activePage === item.id ? "page" : undefined}
          className={`shrink-0 rounded-lg px-3 py-2 text-xs ${
            activePage === item.id ? "bg-univ-blue font-medium text-white" : "text-slate-500"
          }`}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
