import { ArrowRight, Feather, Goal, Trophy } from "lucide-react";
import Link from "next/link";
import { buttonClass } from "@/components/button";

const sports = [
  { value: "football", label: "Football", text: "Kick off with your squad", Icon: Goal },
  {
    value: "cricket",
    label: "Cricket",
    text: "Short-format matches and net practice",
    Icon: Trophy,
  },
  {
    value: "badminton",
    label: "Badminton",
    text: "Indoor courts for a quick rally",
    Icon: Feather,
  },
];

const steps = [
  { title: "Find a turf", text: "Search by city, sport and price." },
  { title: "Pick your hours", text: "See what is free and drag to choose." },
  { title: "Confirm", text: "Your slot is held and shows in your bookings." },
];

const container = "mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16";

export default function LandingPage() {
  return (
    <>
      <section className="border-b border-stone-200 bg-white">
        <div className={`${container} space-y-4`}>
          <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
            Book a turf by the hour
          </h1>
          <p className="text-stone-600">Football, cricket and badminton courts near you.</p>
          <Link href="/turfs" className={buttonClass()}>
            Browse turfs
          </Link>
        </div>
      </section>

      <section className={`${container} space-y-6`}>
        <h2 className="text-xl font-semibold">Pick your sport</h2>
        <ul className="grid gap-4 sm:grid-cols-3">
          {sports.map(({ value, label, text, Icon }) => (
            <li key={value}>
              <Link
                href={`/turfs?sport=${value}`}
                className="group flex h-full flex-col gap-3 rounded-lg border border-stone-200 bg-white p-5 transition hover:border-emerald-700 focus-visible:border-emerald-700 active:scale-[0.98] motion-safe:hover:-translate-y-1 motion-reduce:transition-none"
              >
                <span className="flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-800 transition-colors group-hover:bg-emerald-700 group-hover:text-white group-focus-visible:bg-emerald-700 group-focus-visible:text-white">
                  <Icon aria-hidden className="size-6" />
                </span>
                <span className="flex items-center justify-between gap-3 text-lg font-medium">
                  {label}
                  <ArrowRight
                    aria-hidden
                    className="size-5 text-emerald-700 transition-transform group-hover:translate-x-1 group-focus-visible:translate-x-1 motion-reduce:transition-none"
                  />
                </span>
                <span className="text-sm text-stone-600">{text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-stone-200 bg-white">
        <div className={`${container} space-y-6`}>
          <h2 className="text-xl font-semibold">How booking works</h2>
          <ol className="grid gap-6 sm:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="border-t-2 border-emerald-700 pt-3">
                <h3 className="font-medium">
                  {index + 1}. {step.title}
                </h3>
                <p className="text-sm text-stone-600">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`${container} space-y-4`}>
        <h2 className="text-xl font-semibold">Own a turf?</h2>
        <p className="text-stone-600">List it, set your hours and see who has booked.</p>
        <Link href="/register" className={buttonClass("secondary")}>
          List your turf
        </Link>
      </section>

      <footer className="border-t border-stone-200 bg-white text-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 md:px-6">
          <p className="text-stone-600">© {new Date().getFullYear()} KhelaHobe</p>
          <nav aria-label="Footer" className="flex gap-4">
            <Link href="/turfs" className="hover:underline">
              Browse turfs
            </Link>
            <Link href="/login" className="hover:underline">
              Log in
            </Link>
            <Link href="/register" className="hover:underline">
              Sign up
            </Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
