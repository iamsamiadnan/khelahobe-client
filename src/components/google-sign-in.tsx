"use client";

import { FirebaseError, initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { Google_Sans } from "next/font/google";
import Image from "next/image";
import { useState } from "react";
import { api, type User } from "@/lib/api";
import { Alert } from "./alert";
import { Button } from "./button";
import { useSession } from "./session";

// The font Google's branding rules ask for on this button
// Next.js has no fallback metrics for this font, so it is told not to look for them
const googleSans = Google_Sans({ weight: "500", subsets: ["latin"], adjustFontFallback: false });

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

export function GoogleSignIn({ role }: { role: string }) {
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
      setUser(await api<User>("/auth/google", "POST", { credential, role }));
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
      <div className="flex items-center gap-3 text-sm text-stone-600">
        <span aria-hidden className="h-px flex-1 bg-stone-200" />
        or
        <span aria-hidden className="h-px flex-1 bg-stone-200" />
      </div>
      {error && <Alert message={error} />}
      <Button variant="google" className="w-full" loading={busy} onClick={signIn}>
        <span className={`flex items-center gap-2.5 ${googleSans.className}`}>
          {!busy && <Image src="/google-g.png" alt="" width={20} height={20} unoptimized />}
          Continue with Google
        </span>
      </Button>
    </div>
  );
}
