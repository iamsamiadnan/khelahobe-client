"use client";

import { useRouter } from "nextjs-toploader/app";
import { useState } from "react";
import { api, ApiError, type User } from "@/lib/api";
import { roleOptionsFor } from "@/lib/roles";
import { createUserSchema, editUserSchema, parseForm } from "@/lib/schemas";
import { useFocusInvalid } from "@/lib/use-focus-invalid";
import { Alert } from "./alert";
import { Button } from "./button";
import { ChoiceGroup } from "./choice-group";
import { Field } from "./field";

// Adds a user, or edits the one passed in
type Props = { user?: User };

export function UserForm({ user }: Props) {
  const router = useRouter();
  // The query holds the list's filters, carried here and back
  const toList = () => router.push(`/dashboard/admin/users${window.location.search}`);
  const [error, setError] = useState<ApiError>();
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState(user?.role ?? "player");
  const formRef = useFocusInvalid(error);
  // Google accounts have no phone, and the API rejects an empty one
  const phoneOptional = user !== undefined && !user.phone;

  async function submit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const values: Record<string, unknown> = Object.fromEntries(new FormData(event.currentTarget));
    if (phoneOptional && !String(values.phone).trim()) delete values.phone;
    setBusy(true);
    setError(undefined);
    try {
      if (user) {
        const schema = phoneOptional ? editUserSchema.partial({ phone: true }) : editUserSchema;
        await api(`/users/${user.id}`, "PATCH", parseForm(schema, values));
      } else {
        await api("/users", "POST", parseForm(createUserSchema, values));
      }
      toList();
    } catch (failure) {
      setError(failure as ApiError);
      setBusy(false);
    }
  }

  const fieldErrors = error?.errors ?? {};

  return (
    <form ref={formRef} noValidate onSubmit={submit} className="max-w-sm space-y-4">
      <Field
        label="Name"
        name="name"
        placeholder="e.g. Rahim Uddin"
        autoComplete="off"
        autoFocus
        required
        maxLength={100}
        defaultValue={user?.name}
        error={fieldErrors.name}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        placeholder="you@example.com"
        autoComplete="off"
        required
        defaultValue={user?.email}
        error={fieldErrors.email}
      />
      <Field
        label="Phone"
        name="phone"
        type="tel"
        placeholder="01XXXXXXXXX"
        autoComplete="off"
        required={!phoneOptional}
        maxLength={20}
        defaultValue={user?.phone ?? ""}
        error={fieldErrors.phone}
      />
      <ChoiceGroup
        name="role"
        label="Role"
        options={roleOptionsFor(user?.role)}
        value={role}
        onChange={setRole}
        required
        error={fieldErrors.role}
      />
      {!user && (
        <Field
          label="Password"
          name="password"
          type="password"
          placeholder="At least 8 characters"
          autoComplete="new-password"
          required
          maxLength={72}
          error={fieldErrors.password}
        />
      )}
      {error && Object.keys(fieldErrors).length === 0 && <Alert message={error.message} />}
      <div className="flex gap-2">
        <Button type="submit" loading={busy}>
          Save
        </Button>
        <Button variant="secondary" onClick={toList}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
