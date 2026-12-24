"use client";

import { useState } from "react";
import { api, ApiError, type Booking, type Page } from "@/lib/api";
import { capitalize, formatDate, formatHours, formatMoney } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import { downloadInvoice } from "@/lib/invoice";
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

// A paid booking is still pending the owner's approval; the Payment column shows that it is paid
const shownStatus = ({ status }: Booking) => (status === "paid" ? "pending" : status);

const statusOptions = [
  { value: "", label: "All statuses" },
  ...["pending", "approved", "completed", "cancelled"].map((status) => ({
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

type Change = { booking: Booking; status: "approved" | "completed" | "cancelled" };

const changeLabels = {
  approved: "Approve",
  completed: "Complete",
  cancelled: "Cancel booking",
};

// The API decides which bookings the logged-in role gets
type Props = {
  // Who may act on a booking; left out for a read-only list
  actions?: "player" | "owner";
  showPlayer?: boolean;
  // Lets the page reload its figures after a status change
  onChanged?: () => void;
};

export function BookingList({ actions, showPlayer = false, onChanged }: Props) {
  const [change, setChange] = useState<Change>();
  const [busy, setBusy] = useState(false);
  const [changeError, setChangeError] = useState<string>();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const query = new URLSearchParams({ page: String(page) });
  if (status) query.set("status", status);
  const { data, error, reload } = useApi<Page<Booking>>(`/bookings?${query}`);

  function closeDialog() {
    setChange(undefined);
    setChangeError(undefined);
  }

  async function apply({ booking, status }: Change) {
    setBusy(true);
    setChangeError(undefined);
    try {
      await api(`/bookings/${booking.id}/status`, "PATCH", { status });
      closeDialog();
      reload();
      onChanged?.();
    } catch (failure) {
      setChangeError((failure as ApiError).message);
    }
    setBusy(false);
  }

  // The server checks the same rules; this only decides which buttons to offer
  function buttonsFor(booking: Booking) {
    const owner = actions === "owner";
    const { status } = booking;
    const approve = owner && status === "paid";
    const complete = owner && status === "approved" && booking.hasEnded;
    const cancel = status === "pending" || (owner && status === "paid");
    if (!approve && !complete && !cancel) return "—";

    return (
      <div className="flex flex-wrap justify-end gap-2 lg:justify-start">
        {!owner && <PayButton booking={booking} />}
        {approve && (
          <Button onClick={() => setChange({ booking, status: "approved" })}>Approve</Button>
        )}
        {complete && (
          <Button onClick={() => setChange({ booking, status: "completed" })}>Complete</Button>
        )}
        {cancel && (
          <Button variant="danger" onClick={() => setChange({ booking, status: "cancelled" })}>
            Cancel
          </Button>
        )}
      </div>
    );
  }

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
    {
      header: "Status",
      cell: (booking) => <Badge status={shownStatus(booking)} />,
    },
    {
      header: "Payment",
      cell: (booking) =>
        booking.paymentStatus ? (
          <div className="space-y-1">
            <Badge status={booking.paymentStatus} />
            {booking.transactionId && (
              <button
                type="button"
                onClick={() => downloadInvoice(booking)}
                className="block text-sm font-medium text-emerald-700 underline max-lg:ml-auto"
              >
                Download invoice
              </button>
            )}
          </div>
        ) : (
          "—"
        ),
    },
    ...(actions ? [{ header: "Actions", cell: buttonsFor }] : []),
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
      {change && (
        <ConfirmDialog
          title={`${changeLabels[change.status]}: ${change.booking.turfName}?${
            change.status === "cancelled" && change.booking.status === "paid"
              ? " The payment is not refunded automatically."
              : ""
          }`}
          confirmLabel={changeLabels[change.status]}
          loading={busy}
          error={changeError}
          onConfirm={() => apply(change)}
          onCancel={closeDialog}
        />
      )}
    </section>
  );
}
