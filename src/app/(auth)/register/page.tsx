"use client";

import { useState } from "react";
import { AuthForm } from "@/components/auth-form";
import { Field } from "@/components/field";
import { registerSchema } from "@/lib/auth-schemas";

const roles = [
  { value: "player", label: "Book turfs" },
  { value: "owner", label: "List my turf" },
];

export default function RegisterPage() {
  const [role, setRole] = useState("player");

  return (
    <AuthForm
      title="Sign up"
      endpoint="/auth/register"
      schema={registerSchema}
      submitLabel="Create account"
      // Google sign-up always creates a player
      google={role === "player"}
      other={{ href: "/login", label: "I already have an account" }}
    >
      {(errors) => (
        <>
          <fieldset className="grid grid-cols-2 gap-2">
            <legend className="mb-1 text-sm font-medium">I want to</legend>
            {roles.map((option) => (
              <label
                key={option.value}
                className="flex min-h-11 cursor-pointer items-center justify-center rounded-md border border-stone-400 bg-white text-sm font-medium has-checked:border-emerald-700 has-checked:bg-emerald-50 has-checked:text-emerald-800 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-emerald-700"
              >
                <input
                  type="radio"
                  name="role"
                  value={option.value}
                  checked={role === option.value}
                  onChange={() => setRole(option.value)}
                  className="sr-only"
                />
                {option.label}
              </label>
            ))}
          </fieldset>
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
