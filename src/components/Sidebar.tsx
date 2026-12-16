import { getNavigationItems } from "../data/navigation";
import { Icon } from "./Icon";
import type { PageId, UserRole } from "../types";

interface SidebarProps {
  activePage: PageId;
  currentRole: UserRole;
  onNavigate: (page: PageId) => void;
}

export function Sidebar({ activePage, currentRole, onNavigate }: SidebarProps) {
  const navigationItems = getNavigationItems(currentRole);
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-slate-200 bg-white md:flex md:flex-col">
      <a
        className="flex min-h-28 items-center px-6 py-5"
        href="#main-content"
        aria-label="Ir al resumen"
      >
        <img
          className="h-auto w-full object-contain"
          src="/logo.png"
          alt="Universidad Católica Silva Henríquez"
        />
      </a>

      <div className="px-5 pt-5">
        <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Espacio de trabajo
        </p>
        <nav className="mt-3 space-y-1" aria-label="Navegación principal">
          {navigationItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={activePage === item.id ? "page" : undefined}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${
                activePage === item.id
                  ? "bg-blue-50 font-semibold text-univ-blue"
                  : "text-slate-500"
              }`}
            >
              <Icon name={item.icon} className="size-5" />
              <span>{item.label}</span>
              {activePage === item.id && (
                <span className="ml-auto size-2 rounded-full bg-univ-yellow" />
              )}
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-auto border-t border-slate-100 px-5 py-4">
        <button
          type="button"
          onClick={() => onNavigate("profile")}
          aria-current={activePage === "profile" ? "page" : undefined}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${
            activePage === "profile"
              ? "bg-blue-50 font-semibold text-univ-blue"
              : "text-slate-500 hover:bg-slate-50"
          }`}
        >
          <Icon name="user" className="size-5" />
          <span>Mi perfil</span>
        </button>
      </div>
    </aside>
  );
}
