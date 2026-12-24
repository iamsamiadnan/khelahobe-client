"use client";

import { useState } from "react";
import { BookingList } from "@/components/booking-list";
import { Stats } from "@/components/stats";

export default function OwnerDashboard() {
  // Changing the key makes the figures load again after a status change
  const [version, setVersion] = useState(0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
      <Stats key={version} />
      <BookingList actions="owner" showPlayer onChanged={() => setVersion(version + 1)} />
    </div>
  );
}
