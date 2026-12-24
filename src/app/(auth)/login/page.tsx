"use client";

import { useState } from "react";
import { AuthForm } from "@/components/auth-form";
import { LoginFields } from "@/components/login-fields";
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
          <LoginFields errors={errors} />
        </>
      )}
    </AuthForm>
  );
}
