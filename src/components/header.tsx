"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { dashboardPath } from "@/lib/routes";
import { Button, buttonClass } from "./button";
import { MobileMenu } from "./mobile-menu";
import { useSession } from "./session";

export function Header() {
  const { data: user, loading, setData: setUser } = useSession();
  const router = useRouter();
  const onDashboard = usePathname().startsWith("/dashboard");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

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
          {onDashboard && user && <MobileMenu role={user.role} />}
          <Link href="/" className="text-lg font-semibold tracking-tight">
            KhelaHobe
          </Link>
        </div>
        {!loading && (
          <div className="flex items-center gap-2">
            {failed && (
              <p role="alert" className="text-sm text-red-700">
                Log out failed
              </p>
            )}
            {user ? (
              <>
                {/* The menu already covers it, and a phone has no room for both */}
                <Link
                  href={dashboardPath(user.role)}
                  className={`${buttonClass("secondary")} ${onDashboard ? "max-md:hidden" : ""}`}
                >
                  Dashboard
                </Link>
                <Button variant="secondary" loading={busy} onClick={logOut}>
                  Log out
                </Button>
              </>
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
          </div>
        )}
      </div>
    </header>
  );
}
