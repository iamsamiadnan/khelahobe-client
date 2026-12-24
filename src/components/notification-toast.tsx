"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import type { AppNotification } from "@/lib/api";
import { useSession } from "./session";

const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL;

export function NotificationToast() {
  const { data: user } = useSession();
  const ownerId = user?.role === "owner" ? user.id : undefined;
  const [latest, setLatest] = useState<AppNotification & { ownerId: number | string }>();

  useEffect(() => {
    if (!socketUrl || ownerId === undefined) return;
    const socket = io(socketUrl, { withCredentials: true });
    socket.on("notification", (notification: AppNotification) => {
      setLatest({ ...notification, ownerId });
      // Tells the notifications page, if it is open, to fetch the list again
      window.dispatchEvent(new Event("notification"));
    });
    return () => {
      socket.disconnect();
    };
  }, [ownerId]);

  // The live region stays mounted so screen readers announce what appears in it
  return (
    <div role="status" className="fixed right-4 bottom-4 left-4 z-20 sm:left-auto sm:w-80">
      {latest && latest.ownerId === ownerId && (
        <div className="flex items-start gap-2 rounded-lg border border-stone-200 bg-white p-2 text-sm">
          <Link
            href="/dashboard/owner/notifications"
            onClick={() => setLatest(undefined)}
            className="min-h-11 flex-1 rounded-md p-2 break-words hover:bg-stone-100"
          >
            {latest.message}
          </Link>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setLatest(undefined)}
            className="flex size-11 items-center justify-center rounded-md text-stone-600 hover:bg-stone-100"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
      )}
    </div>
  );
}
