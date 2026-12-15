interface TopbarProps {
  currentPageTitle: string;
}

export function Topbar({ currentPageTitle }: TopbarProps) {
  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 sm:px-8">
      <div className="hidden items-center gap-2 text-sm md:flex">
        <span className="text-slate-400">Casoteca UCSH</span>
        <span className="text-slate-300">/</span>
        <span className="font-semibold text-slate-800">{currentPageTitle}</span>
      </div>
      <span className="font-semibold text-univ-blue md:hidden">Casoteca UCSH</span>

      <div className="ml-auto flex items-center gap-3">
        <div className="flex items-center gap-3 px-2 py-1.5">
          <span className="flex size-10 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-univ-blue ring-1 ring-blue-100">
            A
          </span>
          <span className="hidden sm:block">
            <span className="block text-sm font-semibold leading-5 text-slate-800">Alejandro</span>
            <span className="mt-0.5 block text-xs leading-4 text-slate-500">Admin</span>
          </span>
        </div>
      </div>
    </header>
  );
}
