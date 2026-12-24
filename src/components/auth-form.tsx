"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { z } from "zod";
import { api, ApiError, type User } from "@/lib/api";
import { Alert } from "./alert";
import { Button } from "./button";
import { GoogleSignIn } from "./google-sign-in";
import { useSession } from "./session";

type Props = {
  title: string;
  endpoint: string;
  submitLabel: string;
  schema: z.ZodType;
  // Set to offer Google sign-in: the role a new Google account gets
  googleRole?: string;
  other: { href: string; label: string };
  children: (errors: Record<string, string>) => React.ReactNode;
};

export function AuthForm({
  title,
  endpoint,
  submitLabel,
  schema,
  googleRole,
  other,
  children,
}: Props) {
  const { setData: setUser } = useSession();
  const query = useSearchParams().toString();
  const [error, setError] = useState<ApiError>();
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // Takes keyboard and screen reader users to the first field that needs fixing
  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus();
  }, [error]);

  async function submit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const result = schema.safeParse(values);
    if (!result.success) {
      const errors = Object.fromEntries(
        result.error.issues.map((issue) => [issue.path.join("."), issue.message]),
      );
      setError(new ApiError("Invalid input", 400, errors));
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      // The layout redirects once the user is set
      setUser(await api<User>(endpoint, "POST", result.data));
    } catch (failure) {
      setError(failure as ApiError);
      setBusy(false);
    }
  }

  const fieldErrors = error?.errors ?? {};

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <form ref={formRef} noValidate onSubmit={submit} className="space-y-4">
        {children(fieldErrors)}
        {error && Object.keys(fieldErrors).length === 0 && <Alert message={error.message} />}
        <Button type="submit" loading={busy} className="w-full">
          {submitLabel}
        </Button>
      </form>
      {googleRole && <GoogleSignIn role={googleRole} />}
      <Link
        href={query ? `${other.href}?${query}` : other.href}
        className="inline-block text-sm font-medium text-emerald-700 underline"
      >
        {other.label}
      </Link>
    </div>
  );
}
