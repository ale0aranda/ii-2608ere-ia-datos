import { MetricCard } from "../components/MetricCard";
import { RecentCases } from "../components/RecentCases";
import { dashboardMetrics, recentCases } from "../data/dashboard";

export function DashboardPage() {
  return (
    <main id="main-content" className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">Panel de control</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-univ-blue sm:text-4xl">
            Resumen de actividad
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Casos, validaciones y respuestas del espacio académico.
          </p>
        </div>
      </header>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Indicadores">
        {dashboardMetrics.map((metric) => (
          <MetricCard key={metric.label} metric={metric} />
        ))}
      </section>

      <section className="mt-10">
        <RecentCases cases={recentCases} />
      </section>
    </main>
  );
}
