"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, buttonClass } from "@/components/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { PageTitle } from "@/components/page-title";
import { useSession } from "@/components/session";
import { api, ApiError } from "@/lib/api";
import { capitalize } from "@/lib/format";

export default function ProfilePage() {
  // The dashboard layout renders pages only once the user is known
  const user = useSession().data!;
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function deleteAccount() {
    setBusy(true);
    setError(undefined);
    try {
      await api("/users/me", "DELETE");
      // A full page load, so nothing of the deleted account stays in memory
      window.location.replace("/");
    } catch (failure) {
      setError((failure as ApiError).message);
      setBusy(false);
    }
  }

  const details = [
    ["Name", user.name],
    ["Email", user.email],
    ["Phone", user.phone || "Not added"],
    ["Role", capitalize(user.role)],
  ];

  return (
    <div className="max-w-sm space-y-6">
      <PageTitle>Profile</PageTitle>
      <dl className="space-y-3 rounded-lg border border-stone-200 bg-white p-4 text-sm">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-stone-600">{label}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap justify-between gap-2">
        <Link href="/dashboard/profile/edit" className={buttonClass("secondary")}>
          Edit
        </Link>
        {user.role !== "admin" && (
          <Button variant="danger" onClick={() => setConfirming(true)}>
            Delete account
          </Button>
        )}
      </div>
      {confirming && (
        <ConfirmDialog
          title="Delete your account?"
          confirmLabel="Delete account"
          loading={busy}
          error={error}
          onConfirm={deleteAccount}
          onCancel={() => {
            setConfirming(false);
            setError(undefined);
          }}
        />
      )}
    </div>
  );
}
