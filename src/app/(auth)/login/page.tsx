"use client";

import { useState } from "react";
import { AuthForm } from "@/components/auth-form";
import { Field } from "@/components/field";
import { ChoiceGroup } from "@/components/choice-group";
import { loginSchema } from "@/lib/schemas";
import { signUpRoles } from "@/lib/roles";

export default function LoginPage() {
  // Only Google sign-in uses it, to create the account if there is none yet
  const [role, setRole] = useState("player");

  return (
    <AuthForm
      title="Log in"
      endpoint="/auth/login"
      schema={loginSchema}
      submitLabel="Log in"
      googleRole={role}
      other={{ href: "/register", label: "Create an account" }}
    >
      {(errors) => (
        <>
          <ChoiceGroup
            name="role"
            label="I want to"
            options={signUpRoles}
            value={role}
            onChange={setRole}
          />
          <Field
            label="Email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            error={errors.email}
          />
          <Field
            label="Password"
            name="password"
            type="password"
            placeholder="Enter your password"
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
