"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Alert } from "@/components/alert";
import { useSession } from "@/components/session";
import { Skeleton } from "@/components/skeleton";
import { dashboardPath } from "@/lib/routes";

const tabs: Record<string, { href: string; label: string }[]> = {
  player: [{ href: "/dashboard/player", label: "Bookings" }],
  owner: [
    { href: "/dashboard/owner", label: "Overview" },
    { href: "/dashboard/owner/turfs", label: "My turfs" },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview" },
    { href: "/dashboard/admin/users", label: "Users" },
  ],
};

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const { data: user, error, reload } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  const loggedOut = error?.status === 401;
  const wrongRole = user && pathname.split("/")[2] !== user.role;

  useEffect(() => {
    if (loggedOut) {
      const next = pathname + window.location.search;
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    } else if (wrongRole) {
      router.replace(dashboardPath(user.role));
    }
  }, [loggedOut, wrongRole, user, pathname, router]);

  // For example a blocked account, or the API being down
  if (error && !loggedOut) return <Alert message={error.message} onRetry={reload} />;
  // Nothing private renders until the role is confirmed
  if (!user || wrongRole) return <Skeleton />;

  return (
    <div className="space-y-6">
      <nav aria-label="Dashboard" className="flex gap-4 overflow-x-auto border-b border-stone-200">
        {tabs[user.role]?.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={pathname === tab.href ? "page" : undefined}
            className="flex min-h-11 shrink-0 items-center border-b-2 border-transparent px-1 text-sm font-medium text-stone-600 -outline-offset-2 aria-[current=page]:border-emerald-700 aria-[current=page]:text-stone-900"
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
