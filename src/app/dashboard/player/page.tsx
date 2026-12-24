"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Alert } from "@/components/alert";
import { BookingList } from "@/components/booking-list";
import { PageTitle } from "@/components/page-title";
import { Stats } from "@/components/stats";

const payments = {
  success: { tone: "success", message: "Payment successful. Your booking is paid." },
  failed: {
    tone: "error",
    message: "Payment failed. Your booking is still pending; you can try again.",
  },
  cancelled: { tone: "warning", message: "Payment cancelled. Your booking is still pending." },
} as const;

// The gateway brings the player back here with ?payment=
function PaymentResult() {
  const result = useSearchParams().get("payment");
  const payment = payments[result as keyof typeof payments];
  return payment ? <Alert {...payment} /> : null;
}

export default function PlayerDashboard() {
  // Changing the key makes the figures load again after a cancellation
  const [version, setVersion] = useState(0);

  return (
    <div className="space-y-6">
      <PageTitle>My bookings</PageTitle>
      {/* Required by Next.js around useSearchParams */}
      <Suspense>
        <PaymentResult />
      </Suspense>
      <Stats key={version} />
      <BookingList actions="player" onChanged={() => setVersion(version + 1)} />
    </div>
  );
}
