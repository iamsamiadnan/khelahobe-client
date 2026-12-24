"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert } from "@/components/alert";
import { Button } from "@/components/button";
import { Field } from "@/components/field";
import { PageTitle } from "@/components/page-title";
import { useSession } from "@/components/session";
import { api, ApiError, type User } from "@/lib/api";
import { parseForm, profileSchema } from "@/lib/schemas";
import { useFocusInvalid } from "@/lib/use-focus-invalid";

export default function EditProfilePage() {
  const { data, setData: setUser } = useSession();
  // The dashboard layout renders pages only once the user is known
  const user = data!;
  const router = useRouter();
  const toProfile = () => router.push("/dashboard/profile");
  const [error, setError] = useState<ApiError>();
  const [busy, setBusy] = useState(false);
  const formRef = useFocusInvalid(error);
  // Google accounts have no phone, and the API rejects an empty one
  const phoneOptional = !user.phone;

  async function submit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const values: Record<string, unknown> = Object.fromEntries(new FormData(event.currentTarget));
    if (phoneOptional && !String(values.phone).trim()) delete values.phone;
    setBusy(true);
    setError(undefined);
    try {
      const schema = phoneOptional ? profileSchema.partial({ phone: true }) : profileSchema;
      setUser(await api<User>("/users/me", "PATCH", parseForm(schema, values)));
      toProfile();
    } catch (failure) {
      setError(failure as ApiError);
      setBusy(false);
    }
  }

  const fieldErrors = error?.errors ?? {};

  return (
    <div className="space-y-6">
      <PageTitle>Edit profile</PageTitle>
      <form ref={formRef} noValidate onSubmit={submit} className="max-w-sm space-y-4">
        <Field
          label="Name"
          name="name"
          placeholder="e.g. Rahim Uddin"
          autoComplete="name"
          autoFocus
          required
          maxLength={100}
          defaultValue={user.name}
          error={fieldErrors.name}
        />
        <Field
          label="Phone"
          name="phone"
          type="tel"
          placeholder="01XXXXXXXXX"
          autoComplete="tel"
          required={!phoneOptional}
          maxLength={20}
          defaultValue={user.phone ?? ""}
          error={fieldErrors.phone}
        />
        {error && Object.keys(fieldErrors).length === 0 && <Alert message={error.message} />}
        <div className="flex gap-2">
          <Button type="submit" loading={busy}>
            Save
          </Button>
          <Button variant="secondary" onClick={toProfile}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
