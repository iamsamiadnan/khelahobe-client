"use client";

import { useState } from "react";
import { AuthForm } from "@/components/auth-form";
import { Field } from "@/components/field";
import { RoleChoice } from "@/components/role-choice";
import { registerSchema } from "@/lib/auth-schemas";

export default function RegisterPage() {
  const [role, setRole] = useState("player");

  return (
    <AuthForm
      title="Sign up"
      endpoint="/auth/register"
      schema={registerSchema}
      submitLabel="Create account"
      other={{ href: "/login", label: "I already have an account" }}
    >
      {(errors) => (
        <>
          <RoleChoice value={role} onChange={setRole} required />
          <Field
            label="Name"
            name="name"
            autoComplete="name"
            required
            maxLength={100}
            error={errors.name}
          />
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            required
            error={errors.email}
          />
          <Field
            label="Phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            minLength={6}
            maxLength={20}
            error={errors.phone}
          />
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={72}
            hint="8+ characters"
            error={errors.password}
          />
        </>
      )}
    </AuthForm>
  );
}
