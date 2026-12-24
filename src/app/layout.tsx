import type { Metadata } from "next";
import { Inter } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { Header } from "@/components/header";
import { NotificationToast } from "@/components/notification-toast";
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
        <NextTopLoader color="#059669" showSpinner={false} />
        <SessionProvider>
          <Header />
          <main>{children}</main>
          <NotificationToast />
        </SessionProvider>
      </body>
    </html>
  );
}
