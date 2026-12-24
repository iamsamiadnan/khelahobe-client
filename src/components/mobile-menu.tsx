"use client";

import { Menu } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "./button";
import { DashboardNav } from "./dashboard-nav";
import { siteLinks, SiteNav } from "./site-nav";

// The header links, and on dashboards the sidebar, as a drawer on small screens.
// The native modal dialog handles focus and Escape, and gives focus back to the button
type Props = {
  // Set on dashboards, to include the sidebar items
  sidebarRole?: string;
  account?: { href: string; label: string };
};

export function MobileMenu({ sidebarRole, account }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => dialog.current?.close();

  return (
    <div className="md:hidden">
      <Button
        variant="secondary"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}
      >
        <Menu aria-hidden className="size-5" />
      </Button>
      <dialog
        ref={dialog}
        aria-label="Menu"
        onClose={() => setOpen(false)}
        // Only a tap on the backdrop has the dialog itself as its target
        onClick={(event) => event.target === dialog.current && close()}
        className="m-0 h-dvh max-h-none w-56 bg-white text-stone-900 backdrop:bg-stone-900/40"
      >
        <div className="h-full">
          <SiteNav
            // The sidebar has its own "Browse turfs"
            links={[
              ...siteLinks.filter((link) => !sidebarRole || link.href !== "/turfs"),
              ...(account ? [account] : []),
            ]}
            className="space-y-1 p-3"
            onPick={close}
          />
          {sidebarRole && <DashboardNav role={sidebarRole} onPick={close} />}
        </div>
      </dialog>
    </div>
  );
}
