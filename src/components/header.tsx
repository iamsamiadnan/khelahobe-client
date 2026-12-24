"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import { useState } from "react";
import { api } from "@/lib/api";
import { dashboardPath } from "@/lib/routes";
import { Button, buttonClass } from "./button";
import { MobileMenu } from "./mobile-menu";
import { useSession } from "./session";
import { SiteNav } from "./site-nav";

export function Header() {
  const { data: user, loading, setData: setUser } = useSession();
  const router = useRouter();
  const onDashboard = usePathname().startsWith("/dashboard");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const account =
    user && !onDashboard
      ? {
          href: dashboardPath(user.role),
          label: user.role === "player" ? "My bookings" : "Dashboard",
        }
      : undefined;

  async function logOut() {
    setBusy(true);
    setFailed(false);
    try {
      await api("/auth/logout", "POST");
      setUser(undefined);
      router.push("/login");
    } catch {
      setFailed(true);
    }
    setBusy(false);
  }

  return (
    <header className="sticky top-0 z-10 h-14 border-b border-stone-200 bg-white">
      {/* Full width on dashboards, to line up with the sidebar at the screen edge */}
      <div
        className={`flex h-full items-center justify-between gap-3 px-4 md:px-6 ${onDashboard ? "" : "mx-auto max-w-6xl"}`}
      >
        <div className="flex items-center gap-2">
          <MobileMenu sidebarRole={onDashboard ? user?.role : undefined} account={account} />
          <Link href="/" className="text-lg font-semibold tracking-tight">
            KhelaHobe
          </Link>
          <SiteNav className="ml-4 flex gap-1 max-md:hidden" />
        </div>
        <div className="flex items-center gap-2">
          {/* proxy.ts lets only logged-out visitors reach the public pages */}
          {(!loading || !onDashboard) && (
            <>
              {failed && (
                <p role="alert" className="text-sm text-red-700">
                  Log out failed
                </p>
              )}
              {account && (
                <Link href={account.href} className={`${buttonClass("secondary")} max-md:hidden`}>
                  {account.label}
                </Link>
              )}
              {user ? (
                <Button variant="secondary" loading={busy} onClick={logOut}>
                  Log out
                </Button>
              ) : (
                <>
                  <Link href="/login" className={buttonClass("secondary")}>
                    Log in
                  </Link>
                  <Link href="/register" className={buttonClass()}>
                    Sign up
                  </Link>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
