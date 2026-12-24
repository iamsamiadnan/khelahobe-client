import { z } from "zod";

// Same rules as server/src/controllers/auth.ts, so the messages match. Change both together
const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email"));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(72, "Password is too long"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(100, "Name is too long"),
  email,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password is too long"),
  phone: z.string().trim().min(6, "Enter a valid phone number").max(20, "Phone number is too long"),
  role: z.enum(["player", "owner"], "Choose player or owner"),
});
