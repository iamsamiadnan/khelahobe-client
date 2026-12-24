"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { useSession } from "@/components/session";
import { Skeleton } from "@/components/skeleton";
import { dashboardPath, safeNextPath } from "@/lib/routes";

// The single place that leaves these pages: for visitors already logged in, and right after login
function LoggedOutOnly({ children }: { children: React.ReactNode }) {
  const { data: user, loading } = useSession();
  const router = useRouter();
  const next = useSearchParams().get("next");

  useEffect(() => {
    if (user) router.replace(safeNextPath(next) ?? dashboardPath(user.role));
  }, [user, next, router]);

  return loading || user ? <Skeleton /> : children;
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  // Required by Next.js around useSearchParams
  return (
    <div className="page-container">
      <div className="max-w-sm">
        <Suspense fallback={<Skeleton />}>
          <LoggedOutOnly>{children}</LoggedOutOnly>
        </Suspense>
      </div>
    </div>
  );
}
