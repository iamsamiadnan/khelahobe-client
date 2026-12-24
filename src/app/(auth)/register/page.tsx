"use client";

import { useState } from "react";
import { AuthForm } from "@/components/auth-form";
import { Field } from "@/components/field";
import { ChoiceGroup } from "@/components/choice-group";
import { registerSchema } from "@/lib/schemas";
import { signUpRoles } from "@/lib/roles";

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
          <ChoiceGroup
            name="role"
            label="I want to"
            options={signUpRoles}
            value={role}
            onChange={setRole}
            required
          />
          <Field
            label="Name"
            name="name"
            placeholder="e.g. Rahim Uddin"
            autoComplete="name"
            required
            maxLength={100}
            error={errors.name}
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
            label="Phone"
            name="phone"
            type="tel"
            placeholder="01XXXXXXXXX"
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
            placeholder="At least 8 characters"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={72}
            error={errors.password}
          />
        </>
      )}
    </AuthForm>
  );
}
