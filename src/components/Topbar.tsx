import type { AppUser, PageId } from "../types";

interface TopbarProps {
  currentPage: PageId;
  currentUser: AppUser;
  currentPageTitle: string;
  onNavigate: (page: PageId) => void;
  onSignOut: () => void;
}

export function Topbar({
  currentPage,
  currentUser,
  currentPageTitle,
  onNavigate,
  onSignOut,
}: TopbarProps) {
  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 sm:px-8">
      <div className="hidden items-center gap-2 text-sm md:flex">
        <span className="text-slate-400">Panel UCSH</span>
        <span className="text-slate-300">/</span>
        <span className="font-semibold text-slate-800">{currentPageTitle}</span>
      </div>
      <span className="font-semibold text-univ-blue md:hidden">Panel UCSH</span>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => onNavigate("profile")}
          aria-label="Abrir mi perfil"
          aria-current={currentPage === "profile" ? "page" : undefined}
          className="flex min-w-0 items-center gap-3 rounded-xl px-2 py-1.5 text-left hover:bg-slate-50"
        >
          <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-sm font-semibold text-univ-blue ring-1 ring-blue-100">
            {currentUser.avatarUrl ? (
              <img src={currentUser.avatarUrl} alt="" className="size-full object-cover" />
            ) : (
              currentUser.initials
            )}
          </span>
          <span className="hidden min-w-24 sm:block">
            <span className="block truncate text-sm font-semibold leading-5 text-slate-800">
              {currentUser.name}
            </span>
            <span className="mt-0.5 block text-xs leading-4 text-slate-500">
              {currentUser.roleLabel}
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={onSignOut}
          className="rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
        >
          Cerrar sesión
        </button>
      </div>
    </header>
  );
}
