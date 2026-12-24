import { z } from "zod";

// Same rules as server/src/controllers/auth.ts, so the messages match. Change both together
const email = z.string().trim().toLowerCase().pipe(z.email());

export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(72),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email,
  password: z.string().min(8).max(72),
  phone: z.string().trim().min(6).max(20),
  role: z.enum(["player", "owner"]),
});
