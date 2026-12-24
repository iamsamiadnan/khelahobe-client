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
import { UserForm } from "@/components/user-form";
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

export default function UsersPage() {
  const { data: me } = useSession();
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [change, setChange] = useState<Change>();
  // The open form: a user to edit, or "new"
  const [editing, setEditing] = useState<User | "new">();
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
      cell: (user) => <span className="break-all md:break-normal">{user.email}</span>,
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
            className={`${controlClass} md:w-28`}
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
        if (user.id === me?.id) return "You";
        const block = user.isBlocked ? "Unblock" : "Block";
        return (
          <div className="flex flex-wrap justify-end gap-2 md:justify-start">
            <Button
              variant="secondary"
              aria-label={`Edit ${user.name}`}
              onClick={() => setEditing(user)}
            >
              Edit
            </Button>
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

  if (editing) {
    const user = editing === "new" ? undefined : editing;
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold tracking-tight">{user ? "Edit user" : "Add user"}</h1>
        <UserForm
          user={user}
          onCancel={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined);
            reload();
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
        <Button onClick={() => setEditing("new")}>Add user</Button>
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
