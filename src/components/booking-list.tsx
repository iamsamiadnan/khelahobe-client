"use client";

import { useState } from "react";
import type { Booking, Page } from "@/lib/api";
import { capitalize, formatDate, formatHours, formatMoney } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import { Alert } from "./alert";
import { Badge } from "./badge";
import { DataList, type Column } from "./data-list";
import { EmptyState } from "./empty-state";
import { Field } from "./field";
import { Pagination } from "./pagination";
import { Skeleton } from "./skeleton";

const statusOptions = [
  { value: "", label: "All statuses" },
  ...["pending", "paid", "approved", "completed", "cancelled"].map((status) => ({
    value: status,
    label: capitalize(status),
  })),
];

const playerColumn: Column<Booking> = {
  header: "Player",
  cell: (booking) => (
    <>
      {booking.playerName}
      <span className="block text-stone-600">{booking.playerPhone}</span>
    </>
  ),
};

// The API decides which bookings the logged-in role gets
export function BookingList({ showPlayer = false }: { showPlayer?: boolean }) {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const query = new URLSearchParams({ page: String(page) });
  if (status) query.set("status", status);
  const { data, error, reload } = useApi<Page<Booking>>(`/bookings?${query}`);

  const columns: Column<Booking>[] = [
    {
      header: "Turf",
      cell: (booking) => (
        <>
          <span className="font-medium">{booking.turfName}</span>
          <span className="block text-stone-600">{booking.city}</span>
        </>
      ),
    },
    ...(showPlayer ? [playerColumn] : []),
    {
      header: "When",
      cell: (booking) => (
        <span className="tabular-nums">
          {formatDate(booking.date)}
          <span className="block">{formatHours(booking.startHour, booking.startHour + 1)}</span>
        </span>
      ),
    },
    {
      header: "Amount",
      cell: (booking) => <span className="tabular-nums">{formatMoney(booking.amount)}</span>,
    },
    { header: "Status", cell: (booking) => <Badge status={booking.status} /> },
  ];

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-lg font-semibold">Bookings</h2>
        <div className="w-44">
          <Field
            label="Status"
            options={statusOptions}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>
      {error ? (
        <Alert message={error.message} onRetry={reload} />
      ) : !data ? (
        <Skeleton />
      ) : data.items.length === 0 ? (
        <EmptyState message={status ? `No ${status} bookings.` : "No bookings yet."} />
      ) : (
        <>
          <DataList columns={columns} rows={data.items} rowKey={(booking) => booking.id} />
          <Pagination page={page} total={data.total} limit={data.limit} onChange={setPage} />
        </>
      )}
    </section>
  );
}
