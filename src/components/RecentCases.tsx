import type { RecentCase } from "../types";

interface CaseTileProps {
  item: RecentCase;
}

function FeaturedCase({ item }: CaseTileProps) {
  return (
    <article className="flex flex-col justify-between rounded-2xl bg-univ-blue p-6 text-white sm:col-span-2 sm:row-span-2 sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <span className="rounded-md bg-white/10 px-3 py-1.5 text-xs font-medium">
          {item.category}
        </span>
        <time className="text-xs text-white/70">{item.date}</time>
      </div>

      <h3 className="mt-12 max-w-md text-2xl font-semibold tracking-tight sm:text-3xl">
        {item.title}
      </h3>

      <div className="mt-8 flex items-center gap-2 text-sm">
        <span className={`size-2 rounded-full ${item.statusColor}`} />
        {item.status}
      </div>
    </article>
  );
}

function CaseTile({ item }: CaseTileProps) {
  return (
    <article className="flex flex-col justify-between rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-200">
      <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
        <span className="font-medium text-slate-700">{item.category}</span>
        <time>{item.date}</time>
      </div>

      <h3 className="mt-6 text-sm font-semibold leading-5 text-slate-900">{item.title}</h3>

      <span className="mt-4 flex items-center gap-2 text-xs text-slate-600">
        <span className={`size-2 rounded-full ${item.statusColor}`} />
        {item.status}
      </span>
    </article>
  );
}

interface RecentCasesProps {
  cases: RecentCase[];
}

export function RecentCases({ cases }: RecentCasesProps) {
  const [featured, ...others] = cases;

  return (
    <section aria-labelledby="recent-cases-title">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <h2 id="recent-cases-title" className="text-lg font-semibold text-slate-900">
            Actividad reciente
          </h2>
          <p className="mt-1 text-sm text-slate-500">Últimos casos agregados al espacio</p>
        </div>
        <p className="text-sm text-slate-500">{cases.length} casos</p>
      </div>

      {cases.length ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {featured && <FeaturedCase item={featured} />}
          {others.map((item) => (
            <CaseTile key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500">
          Todavía no hay actividad. Los casos creados aparecerán aquí.
        </p>
      )}
    </section>
  );
}
