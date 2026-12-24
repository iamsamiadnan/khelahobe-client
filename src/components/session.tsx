"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext } from "react";
import type { User } from "@/lib/api";
import { useApi } from "@/lib/use-api";

function useCurrentUser() {
  // Asked again on every navigation, so a changed role or a block is noticed
  return useApi<User>("/auth/me", usePathname());
}

const SessionContext = createContext<ReturnType<typeof useCurrentUser> | null>(null);

// One shared copy of the logged-in user, so the header and the pages never disagree
export function SessionProvider({ children }: { children: React.ReactNode }) {
  return <SessionContext value={useCurrentUser()}>{children}</SessionContext>;
}

export function useSession() {
  return useContext(SessionContext)!;
}
