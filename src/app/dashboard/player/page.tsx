"use client";

import { useState } from "react";
import { BookingList } from "@/components/booking-list";
import { PageTitle } from "@/components/page-title";
import { Stats } from "@/components/stats";

export default function PlayerDashboard() {
  // Changing the key makes the figures load again after a cancellation
  const [version, setVersion] = useState(0);

  return (
    <div className="space-y-6">
      <PageTitle>My bookings</PageTitle>
      <Stats key={version} />
      <BookingList onCancelled={() => setVersion(version + 1)} />
    </div>
  );
}
