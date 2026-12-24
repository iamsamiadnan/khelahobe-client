"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { dashboardPath } from "@/lib/routes";
import { Button, buttonClass } from "./button";
import { useSession } from "./session";

export function Header() {
  const { data: user, loading, setData: setUser } = useSession();
  const router = useRouter();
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
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex min-h-14 max-w-6xl items-center justify-between gap-3 px-4 py-1 md:px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          KhelaHobe
        </Link>
        {!loading && (
          <div className="flex items-center gap-2">
            {failed && (
              <p role="alert" className="text-sm text-red-700">
                Log out failed
              </p>
            )}
            {user ? (
              <>
                <Link href={dashboardPath(user.role)} className={buttonClass("secondary")}>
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
