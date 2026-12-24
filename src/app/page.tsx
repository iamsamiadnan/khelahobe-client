import Link from "next/link";
import { buttonClass } from "@/components/button";

export default function LandingPage() {
  return (
    <div className="page-container space-y-4">
      <h1 className="text-3xl font-semibold tracking-tight">Book a turf by the hour</h1>
      <p className="text-stone-600">Football, cricket and badminton courts near you.</p>
      <div className="flex flex-wrap items-center gap-4">
        <Link href="/turfs" className={buttonClass()}>
          Browse turfs
        </Link>
        <Link href="/register" className="text-sm font-medium text-emerald-700 underline">
          List your turf
        </Link>
      </div>
    </div>
  );
}
