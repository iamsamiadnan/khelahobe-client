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
  name: string;
  city: string;
  sport: string;
  pricePerHour: number;
  openHour: number;
  closeHour: number;
  imageUrl: string | null;
};

export type BookingStatus = "pending" | "paid" | "approved" | "completed" | "cancelled";

export type Booking = {
  id: number;
  turfName: string;
  city: string;
  playerName: string;
  playerPhone: string | null;
  date: string;
  startHour: number;
  amount: number;
  status: BookingStatus;
};

export type Stats = {
  cards: { label: string; value: number }[];
  bookingsByStatus: { status: BookingStatus; count: number }[];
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
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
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
