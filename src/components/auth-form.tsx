"use client";

import Link from "next/link";
import { useRouter } from "nextjs-toploader/app";
import { useState } from "react";
import type { z } from "zod";
import { api, ApiError, type User } from "@/lib/api";
import { goAfterLogin } from "@/lib/routes";
import { parseForm } from "@/lib/schemas";
import { useFocusInvalid } from "@/lib/use-focus-invalid";
import { Alert } from "./alert";
import { Button } from "./button";
import { GoogleSignIn } from "./google-sign-in";

type Props = {
  // Left out inside a popup, which has its own
  title?: string;
  endpoint: string;
  submitLabel: string;
  schema: z.ZodType;
  // Set to offer Google sign-in: the role a new Google account gets
  googleRole?: string;
  // Instead of going to the dashboard
  onSuccess?: (user: User) => void;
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
  onSuccess = (user) => goAfterLogin(user.role),
  children,
}: Props) {
  const router = useRouter();
  const [error, setError] = useState<ApiError>();
  const [busy, setBusy] = useState(false);
  const formRef = useFocusInvalid(error);

  async function submit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError(undefined);
    try {
      const user = await api<User>(endpoint, "POST", parseForm(schema, values));
      onSuccess(user);
    } catch (failure) {
      setError(failure as ApiError);
      setBusy(false);
    }
  }

  const fieldErrors = error?.errors ?? {};

  return (
    <div className="space-y-4">
      {title && <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>}
      {/* "post" so that a submit before the script has loaded never puts the password in the address */}
      <form ref={formRef} method="post" noValidate onSubmit={submit} className="space-y-4">
        {children(fieldErrors)}
        {error && Object.keys(fieldErrors).length === 0 && <Alert message={error.message} />}
        <Button type="submit" loading={busy} className="w-full">
          {submitLabel}
        </Button>
      </form>
      {googleRole && <GoogleSignIn role={googleRole} onSuccess={onSuccess} />}
      <Link
        href={other.href}
        // Carries "next" across, without needing it while the page is prerendered
        onNavigate={(event) => {
          if (!window.location.search || other.href.includes("?")) return;
          event.preventDefault();
          router.push(other.href + window.location.search);
        }}
        className="inline-block text-sm font-medium text-emerald-700 underline"
      >
        {other.label}
      </Link>
    </div>
  );
}
