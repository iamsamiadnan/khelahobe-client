"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const siteLinks = [
  { href: "/", label: "Home" },
  { href: "/turfs", label: "Browse turfs" },
  { href: "/about", label: "About" },
];

type Props = { links?: typeof siteLinks; className: string; onPick?: () => void };

export function SiteNav({ links = siteLinks, className, onPick }: Props) {
  const pathname = usePathname();
  // Home would otherwise match every address
  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  return (
    <nav aria-label="Main" className={className}>
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          onClick={onPick}
          aria-current={isActive(href) ? "page" : undefined}
          className="flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-stone-600 hover:bg-stone-100 aria-[current=page]:text-emerald-800"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
