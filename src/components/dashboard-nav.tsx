"use client";

import { CalendarDays, LandPlot, LayoutGridCircles, Search, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const browse = { href: "/turfs", label: "Browse turfs", Icon: Search };

const items = {
  player: [{ href: "/dashboard/player", label: "Bookings", Icon: CalendarDays }, browse],
  owner: [
    { href: "/dashboard/owner", label: "Overview", Icon: LayoutGridCircles },
    { href: "/dashboard/owner/turfs", label: "My turfs", Icon: LandPlot },
    browse,
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", Icon: LayoutGridCircles },
    { href: "/dashboard/admin/users", label: "Users", Icon: Users },
    browse,
  ],
};

// A list stays active on its add and edit pages. The overview is the parent of the other
// items, so it only matches exactly
const isActive = (pathname: string, href: string) =>
  pathname === href || (href.split("/").length > 3 && pathname.startsWith(`${href}/`));

export function DashboardNav({ role, onPick }: { role: string; onPick?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Dashboard" className="space-y-1 p-3">
      {items[role as keyof typeof items]?.map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={onPick}
          aria-current={isActive(pathname, href) ? "page" : undefined}
          className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium text-stone-600 hover:bg-stone-100 aria-[current=page]:bg-emerald-50 aria-[current=page]:text-emerald-800"
        >
          <Icon aria-hidden className="size-5" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
