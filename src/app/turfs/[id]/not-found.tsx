import Link from "next/link";

export default function TurfNotFound() {
  return (
    <div className="page-container space-y-3">
      <p>Turf not found</p>
      <Link href="/turfs" className="text-sm font-medium text-emerald-700 underline">
        See all turfs
      </Link>
    </div>
  );
}
