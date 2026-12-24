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

export const phoneSchema = z.object({ phone });

export const profileSchema = z.object({
  name,
  // A blank field clears the number
  phone: z.preprocess((value) => (typeof value === "string" && !value.trim() ? null : value), phone.nullable()),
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

// Turf rules mirror server/src/controllers/turfs.ts and the server's image checks
function text(missing: string, max: number, tooLong: string) {
  return z.string(missing).trim().min(1, missing).max(max, tooLong);
}

// Form values are strings, and an empty one must not turn into 0
function wholeNumber(min: number, max: number, message: string, tooHigh = message) {
  return z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.coerce.number(message).int(message).min(min, message).max(max, tooHigh),
  );
}

export const turfSchema = z
  .object({
    name: text("Enter the turf name", 100, "Name is too long"),
    city: text("Enter the city", 100, "City is too long"),
    address: text("Enter the address", 200, "Address is too long"),
    sport: z.enum(["football", "cricket", "badminton"], "Choose football, cricket or badminton"),
    description: z.string().trim().max(1000, "Description is too long"),
    pricePerHour: wholeNumber(1, 1000000, "Enter a price above 0", "Price is too high"),
    openHour: wholeNumber(0, 23, "Opening hour must be between 0 and 23"),
    closeHour: wholeNumber(1, 24, "Closing hour must be between 1 and 24"),
  })
  .refine((turf) => turf.closeHour > turf.openHour, {
    message: "Closing hour must be later than opening hour",
    path: ["closeHour"],
  });

export const imageTypes = ["image/jpeg", "image/png", "image/webp"];

export const imageSchema = z
  .file()
  .mime(imageTypes, "Image must be JPG, PNG or WebP")
  .max(2 * 1024 * 1024, "Image must be 2 MB or smaller");
