"use client";

import type { Stats as StatsData } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import { Alert } from "./alert";
import { MonthChart } from "./month-chart";
import { Skeleton } from "./skeleton";

const moneyLabels = ["Total spent", "Revenue"];

export function Stats() {
  const { data, error, reload } = useApi<StatsData>("/stats");

  if (error) return <Alert message={error.message} onRetry={reload} />;
  if (!data) return <Skeleton rows={1} />;

  return (
    <section aria-label="Summary" className="space-y-4">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-stone-200 bg-stone-200 md:auto-cols-fr md:grid-flow-col md:grid-cols-none">
        {data.cards.map(({ label, value }) => (
          <div key={label} className="bg-white p-4 last:odd:col-span-2 md:last:odd:col-span-1">
            <dt className="text-sm text-stone-600">{label}</dt>
            <dd className="text-2xl font-semibold tabular-nums">
              {moneyLabels.includes(label) ? formatMoney(value) : value}
            </dd>
          </div>
        ))}
      </dl>
      <MonthChart data={data.bookingsByMonth} />
    </section>
  );
}
