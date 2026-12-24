import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Header } from "@/components/header";
import { SessionProvider } from "@/components/session";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "KhelaHobe",
  description: "Book a turf by the hour",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-stone-50 text-stone-900 antialiased">
        <SessionProvider>
          <Header />
          <main className="mx-auto max-w-6xl px-4 py-6 md:px-6">{children}</main>
        </SessionProvider>
      </body>
    </html>
  );
}
