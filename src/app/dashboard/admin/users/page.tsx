"use client";

import { useEffect, useState } from "react";
import { Alert } from "@/components/alert";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DataList, type Column } from "@/components/data-list";
import { EmptyState } from "@/components/empty-state";
import { controlClass, Field } from "@/components/field";
import { Pagination } from "@/components/pagination";
import { useSession } from "@/components/session";
import { Skeleton } from "@/components/skeleton";
import { api, ApiError, type Page, type User } from "@/lib/api";
import { capitalize } from "@/lib/format";
import { useApi } from "@/lib/use-api";

// The API has no endpoint that lists roles
const roles = ["player", "owner", "admin"];
const toOption = (role: string) => ({ value: role, label: capitalize(role) });
const filterOptions = [{ value: "", label: "All roles" }, ...roles.map(toOption)];

type Change = { user: User; title: string; body: { role?: string; isBlocked?: boolean } };

export default function UsersPage() {
  const { data: me } = useSession();
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [change, setChange] = useState<Change>();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string>();

  // Waits for a pause in typing before asking the API
  useEffect(() => {
    const timer = setTimeout(() => {
      setTerm(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const query = new URLSearchParams({ search: term, role, page: String(page) });
  const { data, error, reload } = useApi<Page<User>>(`/users?${query}`);

  function closeDialog() {
    setChange(undefined);
    setSaveError(undefined);
  }

  async function save({ user, body }: Change) {
    setSaving(true);
    setSaveError(undefined);
    try {
      await api(`/users/${user.id}`, "PATCH", body);
      reload();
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
    { header: "Email", cell: (user) => <span className="break-all">{user.email}</span> },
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
            className={`${controlClass} md:w-28`}
            onChange={(event) =>
              setChange({
                user,
                title: `Change ${user.name}'s role to ${event.target.value}?`,
                body: { role: event.target.value },
              })
            }
          >
            {(roles.includes(user.role) ? roles : [...roles, user.role]).map((name) => (
              <option key={name} value={name}>
                {capitalize(name)}
              </option>
            ))}
          </select>
        ),
    },
    {
      header: "Access",
      cell: (user) => {
        if (user.id === me?.id) return "You";
        const action = user.isBlocked ? "Unblock" : "Block";
        return (
          <Button
            variant={user.isBlocked ? "secondary" : "danger"}
            aria-label={`${action} ${user.name}`}
            onClick={() =>
              setChange({
                user,
                title: `${action} ${user.name}?`,
                body: { isBlocked: !user.isBlocked },
              })
            }
          >
            {action}
          </Button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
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
          onChange={(event) => {
            setRole(event.target.value);
            setPage(1);
          }}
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
          confirmLabel="Confirm"
          loading={saving}
          error={saveError}
          onConfirm={() => save(change)}
          onCancel={closeDialog}
        />
      )}
    </div>
  );
}
