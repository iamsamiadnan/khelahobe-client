"use client";

import { useState } from "react";
import { Alert } from "@/components/alert";
import { Badge } from "@/components/badge";
import { DataList, type Column } from "@/components/data-list";
import { EmptyState } from "@/components/empty-state";
import { PageTitle } from "@/components/page-title";
import { Pagination } from "@/components/pagination";
import { Skeleton } from "@/components/skeleton";
import type { Page, Payment } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { useApi } from "@/lib/use-api";

const dateTime = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Dhaka",
});

const columns: Column<Payment>[] = [
  { header: "Transaction", cell: (payment) => <span className="break-all">{payment.tranId}</span> },
  { header: "Turf", cell: (payment) => payment.turfName },
  { header: "Player", cell: (payment) => payment.playerName },
  {
    header: "Amount",
    cell: (payment) => <span className="tabular-nums">{formatMoney(payment.amount)}</span>,
  },
  { header: "Status", cell: (payment) => <Badge status={payment.status} /> },
  { header: "Date", cell: (payment) => dateTime.format(new Date(payment.createdAt)) },
];

export default function PaymentsPage() {
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApi<Page<Payment>>(`/payments?page=${page}`);

  return (
    <div className="space-y-6">
      <PageTitle>Payments</PageTitle>
      {error ? (
        <Alert message={error.message} onRetry={reload} />
      ) : !data ? (
        <Skeleton />
      ) : data.items.length === 0 ? (
        <EmptyState message="No payments yet." />
      ) : (
        <>
          <DataList columns={columns} rows={data.items} rowKey={(payment) => payment.id} />
          <Pagination page={page} total={data.total} limit={data.limit} onChange={setPage} />
        </>
      )}
    </div>
  );
}
