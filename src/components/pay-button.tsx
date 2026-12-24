"use client";

import { useEffect, useState } from "react";
import { api, ApiError, type Booking } from "@/lib/api";
import { parseForm, phoneSchema } from "@/lib/schemas";
import { Alert } from "./alert";
import { Button } from "./button";
import { Field } from "./field";
import { Modal } from "./modal";

// Sends the player to the payment gateway, asking for a phone number first if it needs one
export function PayButton({ booking }: { booking: Booking }) {
  const [busy, setBusy] = useState(false);
  const [askPhone, setAskPhone] = useState(false);
  const [error, setError] = useState<ApiError>();

  // Coming back with the browser's Back button restores the page as it was left, still busy
  useEffect(() => {
    const reset = () => setBusy(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  async function pay(phone?: string) {
    setBusy(true);
    setError(undefined);
    try {
      const body = phone === undefined ? {} : parseForm(phoneSchema, { phone });
      const { url } = await api<{ url: string }>(`/bookings/${booking.id}/pay`, "POST", body);
      window.location.assign(url);
    } catch (failure) {
      const problem = failure as ApiError;
      // Google accounts start without a phone number
      if (problem.status === 400 && problem.errors.phone) setAskPhone(true);
      // The first request sent no phone, so there is nothing to correct yet
      if (phone !== undefined || !problem.errors.phone) setError(problem);
      setBusy(false);
    }
  }

  function close() {
    setAskPhone(false);
    setError(undefined);
  }

  return (
    <div>
      {/* While the dialog is open, its own button shows the spinner */}
      <Button loading={busy && !askPhone} onClick={() => pay()}>
        Pay
      </Button>
      {error && !askPhone && (
        <p role="alert" className="text-sm text-red-700">
          {error.message}
        </p>
      )}
      {askPhone && (
        <Modal title="Add your phone number" onClose={close}>
          <form
            noValidate
            className="space-y-4 text-left"
            onSubmit={(event) => {
              event.preventDefault();
              pay(String(new FormData(event.currentTarget).get("phone")));
            }}
          >
            <Field
              label="Phone"
              name="phone"
              type="tel"
              placeholder="01XXXXXXXXX"
              autoComplete="tel"
              required
              maxLength={20}
              error={error?.errors.phone}
            />
            {error && !error.errors.phone && <Alert message={error.message} />}
            <Button type="submit" className="w-full" loading={busy}>
              Continue to payment
            </Button>
          </form>
        </Modal>
      )}
    </div>
  );
}
