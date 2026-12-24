"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import { Suspense, useCallback, useEffect, useState } from "react";
import { Alert } from "@/components/alert";
import { Badge } from "@/components/badge";
import { Button, buttonClass } from "@/components/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataList, type Column } from "@/components/data-list";
import { EmptyState } from "@/components/empty-state";
import { controlClass, Field } from "@/components/field";
import { PageTitle } from "@/components/page-title";
import { Pagination } from "@/components/pagination";
import { useSession } from "@/components/session";
import { Skeleton } from "@/components/skeleton";
import { api, ApiError, type Page, type User } from "@/lib/api";
import { capitalize } from "@/lib/format";
import { roleOption, roleOptionsFor, roles } from "@/lib/roles";
import { useApi } from "@/lib/use-api";

const filterOptions = [{ value: "", label: "All roles" }, ...roles.map(roleOption)];

// An action waiting for the admin to confirm it
type Change = {
  user: User;
  title: string;
  method: "PATCH" | "DELETE";
  body?: { role?: string; isBlocked?: boolean };
};

function UserList() {
  const { data: me } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  // Search, role and page live in the address, so coming back from a form keeps them
  const params = useSearchParams();
  const urlSearch = params.get("search") ?? "";
  const role = params.get("role") ?? "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const suffix = params.size > 0 ? `?${params}` : "";

  const setParams = useCallback(
    (changes: Record<string, string>) => {
      const next = new URLSearchParams(window.location.search);
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      router.replace(`${pathname}?${next}`, { scroll: false });
    },
    [router, pathname],
  );
  const setPage = (value: number) => setParams({ page: value > 1 ? String(value) : "" });

  const [search, setSearch] = useState(urlSearch);
  const [seenSearch, setSeenSearch] = useState(urlSearch);
  // The address changed by itself, such as through the menu, so the box follows it
  if (urlSearch !== seenSearch) {
    setSeenSearch(urlSearch);
    if (urlSearch !== search.trim()) setSearch(urlSearch);
  }

  const [change, setChange] = useState<Change>();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string>();

  // Waits for a pause in typing before searching
  useEffect(() => {
    if (search.trim() === urlSearch) return;
    const timer = setTimeout(() => setParams({ search: search.trim(), page: "" }), 300);
    return () => clearTimeout(timer);
  }, [search, urlSearch, setParams]);

  const query = new URLSearchParams({ search: urlSearch, role, page: String(page) });
  const { data, error, reload } = useApi<Page<User>>(`/users?${query}`);

  function closeDialog() {
    setChange(undefined);
    setSaveError(undefined);
  }

  async function save({ user, method, body }: Change) {
    setSaving(true);
    setSaveError(undefined);
    try {
      await api(`/users/${user.id}`, method, body);
      // Deleting the only row of a page would leave it empty
      if (method === "DELETE" && data?.items.length === 1 && page > 1) setPage(page - 1);
      else reload();
      closeDialog();
    } catch (failure) {
      setSaveError((failure as ApiError).message);
    }
    setSaving(false);
  }

  const columns: Column<User>[] = [
    {
      header: "Name",
      cell: (user) => (
        <span className="font-medium">
          {user.name} {user.isBlocked && <Badge status="blocked" />}
        </span>
      ),
    },
    {
      header: "Email",
      cell: (user) => <span className="break-all lg:break-normal">{user.email}</span>,
    },
    { header: "Phone", cell: (user) => user.phone ?? "–" },
    {
      header: "Role",
      // Admins cannot change their own account
      cell: (user) =>
        user.id === me?.id ? (
          capitalize(user.role)
        ) : (
          <select
            aria-label={`Role of ${user.name}`}
            value={user.role}
            className={`${controlClass} lg:w-28`}
            onChange={(event) =>
              setChange({
                user,
                title: `Change ${user.name}'s role to ${event.target.value}?`,
                method: "PATCH",
                body: { role: event.target.value },
              })
            }
          >
            {roleOptionsFor(user.role).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ),
    },
    {
      header: "Actions",
      cell: (user) => {
        if (user.id === me?.id) return "—";
        const block = user.isBlocked ? "Unblock" : "Block";
        return (
          <div className="flex flex-wrap justify-end gap-2 lg:justify-start">
            <Link
              href={`${pathname}/${user.id}/edit${suffix}`}
              aria-label={`Edit ${user.name}`}
              className={buttonClass("secondary")}
            >
              Edit
            </Link>
            <Button
              variant="secondary"
              aria-label={`${block} ${user.name}`}
              onClick={() =>
                setChange({
                  user,
                  title: `${block} ${user.name}?`,
                  method: "PATCH",
                  body: { isBlocked: !user.isBlocked },
                })
              }
            >
              {block}
            </Button>
            <Button
              variant="danger"
              aria-label={`Delete ${user.name}`}
              onClick={() => setChange({ user, title: `Delete ${user.name}?`, method: "DELETE" })}
            >
              Delete
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <PageTitle>Users</PageTitle>
        <Link href={`${pathname}/new${suffix}`} className={buttonClass()}>
          Add user
        </Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_11rem]">
        <Field
          label="Search name or email"
          type="search"
          placeholder="Search by name or email"
          maxLength={100}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Field
          label="Role"
          options={filterOptions}
          value={role}
          onChange={(event) => setParams({ role: event.target.value, page: "" })}
        />
      </div>
      {error ? (
        <Alert message={error.message} onRetry={reload} />
      ) : !data ? (
        <Skeleton />
      ) : data.items.length === 0 ? (
        <EmptyState message="No users match." />
      ) : (
        <>
          <DataList columns={columns} rows={data.items} rowKey={(user) => user.id} />
          <Pagination page={page} total={data.total} limit={data.limit} onChange={setPage} />
        </>
      )}
      {change && (
        <ConfirmDialog
          title={change.title}
          confirmLabel={change.method === "DELETE" ? "Delete" : "Confirm"}
          loading={saving}
          error={saveError}
          onConfirm={() => save(change)}
          onCancel={closeDialog}
        />
      )}
    </div>
  );
}

export default function UsersPage() {
  // Required by Next.js around useSearchParams
  return (
    <Suspense fallback={<Skeleton />}>
      <UserList />
    </Suspense>
  );
}
