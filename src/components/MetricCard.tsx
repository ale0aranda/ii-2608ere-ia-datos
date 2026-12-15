import type { DashboardMetric } from "../types";
import { Icon } from "./Icon";

interface MetricCardProps {
  metric: DashboardMetric;
}

export function MetricCard({ metric }: MetricCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{metric.label}</p>
        <span className={`grid size-9 place-items-center rounded-lg ${metric.iconClasses}`}>
          <Icon name={metric.icon} />
        </span>
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">{metric.value}</p>
      <p className="mt-1 text-sm text-slate-400">{metric.description}</p>
    </article>
  );
}
