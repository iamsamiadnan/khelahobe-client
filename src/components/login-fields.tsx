import { Field } from "./field";

// Shared by the login page and the login popup
export function LoginFields({ errors }: { errors: Record<string, string> }) {
  return (
    <>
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
  );
}
