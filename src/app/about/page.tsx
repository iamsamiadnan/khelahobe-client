import type { Metadata } from "next";

export const metadata: Metadata = { title: "About · KhelaHobe" };

export default function AboutPage() {
  return (
    <div className="page-container">
      <div className="max-w-2xl space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">About</h1>
        <p className="text-stone-600">
          KhelaHobe is a turf booking app for football, cricket and badminton, built with Next.js,
          Express and PostgreSQL.
        </p>
        <a
          href="https://www.linkedin.com/in/adnsami"
          target="_blank"
          rel="noreferrer"
          className="inline-block text-sm font-medium text-emerald-700 underline"
        >
          The developer on LinkedIn
        </a>
      </div>
    </div>
  );
}
