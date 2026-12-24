import { BookingList } from "@/components/booking-list";
import { Stats } from "@/components/stats";

export default function OwnerDashboard() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
      <Stats />
      <BookingList showPlayer />
    </div>
  );
}
