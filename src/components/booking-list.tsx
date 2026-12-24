"use client";

import { useState } from "react";
import { api, ApiError, type Booking, type Page } from "@/lib/api";
import { capitalize, formatDate, formatHours, formatMoney } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import { Alert } from "./alert";
import { Badge } from "./badge";
import { Button } from "./button";
import { ConfirmDialog } from "./confirm-dialog";
import { DataList, type Column } from "./data-list";
import { EmptyState } from "./empty-state";
import { Field } from "./field";
import { Pagination } from "./pagination";
import { PayButton } from "./pay-button";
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
type Props = {
  showPlayer?: boolean;
  // Given for players, who may cancel their pending bookings
  onCancelled?: () => void;
};

export function BookingList({ showPlayer = false, onCancelled }: Props) {
  const [cancelling, setCancelling] = useState<Booking>();
  const [busy, setBusy] = useState(false);
  const [cancelError, setCancelError] = useState<string>();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const query = new URLSearchParams({ page: String(page) });
  if (status) query.set("status", status);
  const { data, error, reload } = useApi<Page<Booking>>(`/bookings?${query}`);

  function closeDialog() {
    setCancelling(undefined);
    setCancelError(undefined);
  }

  async function cancel(booking: Booking) {
    setBusy(true);
    setCancelError(undefined);
    try {
      await api(`/bookings/${booking.id}/status`, "PATCH", { status: "cancelled" });
      closeDialog();
      reload();
      onCancelled?.();
    } catch (failure) {
      setCancelError((failure as ApiError).message);
    }
    setBusy(false);
  }

  const actionColumn: Column<Booking> = {
    header: "Actions",
    cell: (booking) =>
      booking.status !== "pending" ? (
        "—"
      ) : (
        <div className="flex flex-wrap justify-end gap-2 lg:justify-start">
          <PayButton booking={booking} />
          <Button variant="danger" onClick={() => setCancelling(booking)}>
            Cancel
          </Button>
        </div>
      ),
  };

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
          <span className="block">{formatHours(booking.startHour, booking.endHour)}</span>
        </span>
      ),
    },
    {
      header: "Amount",
      cell: (booking) => <span className="tabular-nums">{formatMoney(booking.amount)}</span>,
    },
    { header: "Status", cell: (booking) => <Badge status={booking.status} /> },
    ...(onCancelled ? [actionColumn] : []),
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
      {cancelling && (
        <ConfirmDialog
          title={`Cancel the booking at ${cancelling.turfName}?`}
          confirmLabel="Cancel booking"
          loading={busy}
          error={cancelError}
          onConfirm={() => cancel(cancelling)}
          onCancel={closeDialog}
        />
      )}
    </section>
  );
}
