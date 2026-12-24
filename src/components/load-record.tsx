"use client";

import Link from "next/link";
import { useApi } from "@/lib/use-api";
import { Alert } from "./alert";
import { Skeleton } from "./skeleton";

type Props<T> = {
  path: string;
  notFound: string;
  back: { href: string; label: string };
  // False hides a record this user must not edit, as if it did not exist
  allowed: (record: T) => boolean;
  children: (record: T) => React.ReactNode;
};

// Fetches the record an edit page is about
export function LoadRecord<T>({ path, notFound, back, allowed, children }: Props<T>) {
  const { data, error, reload } = useApi<T>(path);
  // 400 is an id in the address that is not a number
  const missing = error?.status === 404 || error?.status === 400 || (data && !allowed(data));

  if (missing) {
    return (
      <div className="space-y-3">
        <p>{notFound}</p>
        <Link href={back.href} className="text-sm font-medium text-emerald-700 underline">
          {back.label}
        </Link>
      </div>
    );
  }
  if (error) return <Alert message={error.message} onRetry={reload} />;
  return data ? children(data) : <Skeleton />;
}
