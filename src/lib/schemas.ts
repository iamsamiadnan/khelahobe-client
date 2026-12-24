import { z } from "zod";
import { ApiError } from "./api";

// Same rules as server/src/validate.ts and its auth schemas, so the messages match.
// Change both together
const name = z.string().trim().min(1, "Enter your name").max(100, "Name is too long");
const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email"));
const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password is too long");
const phone = z
  .string()
  .trim()
  .min(6, "Enter a valid phone number")
  .max(20, "Phone number is too long");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(72, "Password is too long"),
});

export const registerSchema = z.object({
  name,
  email,
  password,
  phone,
  role: z.enum(["player", "owner"], "Choose player or owner"),
});

export const createUserSchema = z.object({
  name,
  email,
  phone,
  password,
  role: z.string("Choose a role"),
});

export const editUserSchema = createUserSchema.omit({ password: true });

// Fails the same way the API does, so a form shows both kinds of error alike
export function parseForm<T>(schema: z.ZodType<T>, values: unknown): T {
  const result = schema.safeParse(values);
  if (result.success) return result.data;

  const errors = Object.fromEntries(
    result.error.issues.map((issue) => [issue.path.join("."), issue.message]),
  );
  throw new ApiError("Invalid input", 400, errors);
}
