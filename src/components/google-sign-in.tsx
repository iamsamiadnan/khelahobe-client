"use client";

import { FirebaseError, initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { useState } from "react";
import { api, type User } from "@/lib/api";
import { Alert } from "./alert";
import { Button } from "./button";
import { useSession } from "./session";

// Written out one by one, because Next.js only inlines NEXT_PUBLIC_ variables it can see
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Set up on page load, not on click: browsers block popups that open after a delay
const auth = Object.values(config).every(Boolean) ? getAuth(initializeApp(config)) : null;

const messages: Record<string, string> = {
  "auth/popup-blocked": "Your browser blocked the Google window. Allow popups and try again.",
  "auth/unauthorized-domain": "Google sign-in is not allowed on this address.",
  "auth/network-request-failed": "Cannot reach Google",
};

// The user closed the window, or clicked the button again
const ignored = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"];

export function GoogleSignIn() {
  const { setData: setUser } = useSession();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  if (!auth) return null;

  async function signIn() {
    setError(undefined);
    try {
      const { user } = await signInWithPopup(auth!, new GoogleAuthProvider());
      setBusy(true);
      const credential = await user.getIdToken();
      // Our own cookie is the session, so Firebase does not need to remember anyone
      await signOut(auth!);
      // The layout redirects once the user is set
      setUser(await api<User>("/auth/google", "POST", { credential }));
    } catch (failure) {
      setBusy(false);
      if (!(failure instanceof FirebaseError)) {
        setError((failure as Error).message);
      } else if (!ignored.includes(failure.code)) {
        setError(messages[failure.code] ?? "Google sign-in failed");
      }
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-center text-sm text-stone-600">or</p>
      {error && <Alert message={error} />}
      <Button variant="secondary" className="w-full" loading={busy} onClick={signIn}>
        Continue with Google
      </Button>
    </div>
  );
}
