import type { BookingStatus } from "@/lib/api";
import { capitalize } from "@/lib/format";

const colors: Record<BookingStatus | "blocked", string> = {
  pending: "bg-amber-50 text-amber-800",
  paid: "bg-sky-50 text-sky-800",
  approved: "bg-emerald-50 text-emerald-800",
  completed: "bg-stone-100 text-stone-700",
  cancelled: "bg-red-50 text-red-700",
  blocked: "bg-red-50 text-red-700",
};

export function Badge({ status, count }: { status: keyof typeof colors; count?: number }) {
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${colors[status]}`}
    >
      {capitalize(status)}
      {count !== undefined && ` ${count}`}
    </span>
  );
}
