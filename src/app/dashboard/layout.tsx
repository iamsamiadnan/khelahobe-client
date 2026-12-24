"use client";

import { usePathname } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import { useEffect } from "react";
import { Alert } from "@/components/alert";
import { DashboardNav } from "@/components/dashboard-nav";
import { useSession } from "@/components/session";
import { Skeleton } from "@/components/skeleton";
import { dashboardPath } from "@/lib/routes";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const { data: user, error, reload } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  const loggedOut = error?.status === 401;
  const section = pathname.split("/")[2];
  // The profile page is shared by every role
  const wrongRole = user && section !== user.role && section !== "profile";

  useEffect(() => {
    if (loggedOut) {
      const next = pathname + window.location.search;
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    } else if (wrongRole) {
      router.replace(dashboardPath(user.role));
    }
  }, [loggedOut, wrongRole, user, pathname, router]);

  // For example a blocked account, or the API being down
  const failure = loggedOut ? undefined : error;
  // Nothing private renders until the role is confirmed
  const allowed = user && !wrongRole;

  return (
    <div className="md:pl-56">
      {allowed && (
        <div className="fixed top-14 bottom-0 left-0 hidden w-56 overflow-y-auto border-r border-stone-200 bg-white md:block">
          <DashboardNav role={user.role} />
        </div>
      )}
      <div className="page-container">
        {failure ? (
          <Alert message={failure.message} onRetry={reload} />
        ) : allowed ? (
          children
        ) : (
          <Skeleton />
        )}
      </div>
    </div>
  );
}
