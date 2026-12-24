"use client";

import { AuthForm } from "@/components/auth-form";
import { Field } from "@/components/field";
import { loginSchema } from "@/lib/auth-schemas";

export default function LoginPage() {
  return (
    <AuthForm
      title="Log in"
      endpoint="/auth/login"
      schema={loginSchema}
      submitLabel="Log in"
      google
      other={{ href: "/register", label: "Create an account" }}
    >
      {(errors) => (
        <>
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            required
            error={errors.email}
          />
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            maxLength={72}
            error={errors.password}
          />
        </>
      )}
    </AuthForm>
  );
}
