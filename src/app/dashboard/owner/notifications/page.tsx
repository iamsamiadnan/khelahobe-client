"use client";

import { useEffect, useState } from "react";
import { Alert } from "@/components/alert";
import { EmptyState } from "@/components/empty-state";
import { PageTitle } from "@/components/page-title";
import { Pagination } from "@/components/pagination";
import { Skeleton } from "@/components/skeleton";
import type { AppNotification, Page } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { useApi } from "@/lib/use-api";

export default function NotificationsPage() {
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApi<Page<AppNotification>>(`/notifications?page=${page}`);

  useEffect(() => {
    window.addEventListener("notification", reload);
    return () => window.removeEventListener("notification", reload);
  }, [reload]);

  return (
    <div className="space-y-6">
      <PageTitle>Notifications</PageTitle>
      {error ? (
        <Alert message={error.message} onRetry={reload} />
      ) : !data ? (
        <Skeleton />
      ) : data.items.length === 0 ? (
        <EmptyState message="No notifications yet." />
      ) : (
        <>
          <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
            {data.items.map((item) => (
              <li key={item.id} className="space-y-1 p-4 text-sm">
                <p className="break-words">{item.message}</p>
                <p className="tabular-nums text-stone-600">{formatDateTime(item.createdAt)}</p>
              </li>
            ))}
          </ul>
          <Pagination page={page} total={data.total} limit={data.limit} onChange={setPage} />
        </>
      )}
    </div>
  );
}
