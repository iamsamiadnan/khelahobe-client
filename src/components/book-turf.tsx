"use client";

import { useState } from "react";
import type { Turf } from "@/lib/api";
import { loginSchema } from "@/lib/schemas";
import { AuthForm } from "./auth-form";
import { BookingForm } from "./booking-form";
import { Button } from "./button";
import { LoginFields } from "./login-fields";
import { Modal } from "./modal";
import { useSession } from "./session";

// The Book button: asks for a login first, then shows the booking popup. Only players book
export function BookTurf({ turf }: { turf: Turf }) {
  const { data: user, loading, setData: setUser } = useSession();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  if (user && user.role !== "player") return null;

  return (
    <>
      <Button className="w-full" disabled={loading} onClick={() => setOpen(true)}>
        Book
      </Button>
      {open &&
        (user ? (
          <Modal key="booking" title={`Book ${turf.name}`} onClose={close}>
            <BookingForm turf={turf} />
          </Modal>
        ) : (
          <Modal key="login" title="Log in to book" onClose={close}>
            <AuthForm
              endpoint="/auth/login"
              schema={loginSchema}
              submitLabel="Log in"
              googleRole="player"
              other={{ href: `/register?next=/turfs/${turf.id}`, label: "Create an account" }}
              // Stays on this page, and the booking popup takes this one's place
              onSuccess={setUser}
            >
              {(errors) => <LoginFields errors={errors} />}
            </AuthForm>
          </Modal>
        ))}
    </>
  );
}
