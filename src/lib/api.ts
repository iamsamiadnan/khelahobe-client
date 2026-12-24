export type User = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  isBlocked: boolean;
};

export type Turf = {
  id: number;
  ownerId: number;
  name: string;
  city: string;
  address: string;
  sport: string;
  description: string;
  pricePerHour: number;
  openHour: number;
  closeHour: number;
  imageUrl: string | null;
};

export type BookingStatus = "pending" | "paid" | "approved" | "completed" | "cancelled";

export type Slot = { startHour: number; available: boolean };

export type Booking = {
  id: number;
  turfName: string;
  city: string;
  playerName: string;
  playerPhone: string | null;
  date: string;
  startHour: number;
  endHour: number;
  amount: number;
  status: BookingStatus;
  // Null until a payment has been started
  paymentStatus: "initiated" | "paid" | "failed" | "cancelled" | null;
  // The slot is over, so an approved booking can be completed
  hasEnded: boolean;
  // Set once a payment has succeeded
  transactionId: string | null;
};

export type Payment = {
  id: number;
  tranId: string;
  turfName: string;
  playerName: string;
  amount: number;
  status: "initiated" | "paid" | "failed" | "cancelled";
  createdAt: string;
};

export type Stats = {
  cards: { label: string; value: number }[];
  bookingsByStatus: { status: BookingStatus; count: number }[];
  bookingsByMonth: { month: string; count: number }[];
};

export type Page<T> = { items: T[]; total: number; page: number; limit: number };

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors: Record<string, string> = {},
  ) {
    super(message);
  }
}

export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  // The browser sets the multipart header of a FormData body itself
  const json = body !== undefined && !(body instanceof FormData);
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: json ? { "Content-Type": "application/json" } : undefined,
      body: json ? JSON.stringify(body) : (body as FormData | undefined),
    });
  } catch {
    throw new ApiError("Cannot reach the server", 0);
  }

  if (response.status === 204) return undefined as T;
  // Not JSON when the API is down and the rewrite itself fails
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new ApiError(data?.message ?? "Something went wrong", response.status, data?.errors);
  }
  return data;
}

export type AppNotification = { id: number; message: string; createdAt: string };
