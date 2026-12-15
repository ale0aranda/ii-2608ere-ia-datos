import { navigationItems } from "../data/navigation";
import type { PageId } from "../types";

interface MobileNavigationProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

export function MobileNavigation({ activePage, onNavigate }: MobileNavigationProps) {
  return (
    <nav
      className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-3 py-2 md:hidden"
      aria-label="Navegación principal"
    >
      {navigationItems.map((item) => (
        <button
          key={item.id}
          type="button"
          disabled={item.id !== "dashboard" && item.id !== "cases" && item.id !== "validation"}
          onClick={() => onNavigate(item.id)}
          aria-current={activePage === item.id ? "page" : undefined}
          className={`shrink-0 rounded-lg px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-50 ${
            activePage === item.id ? "bg-univ-blue font-medium text-white" : "text-slate-500"
          }`}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
