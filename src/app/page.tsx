import Link from "next/link";
import { buttonClass } from "@/components/button";

const sports = [
  { value: "football", label: "Football" },
  { value: "cricket", label: "Cricket" },
  { value: "badminton", label: "Badminton" },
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
          {sports.map((sport) => (
            <li key={sport.value}>
              <Link
                href={`/turfs?sport=${sport.value}`}
                className="block rounded-lg border border-stone-200 bg-white px-4 py-8 text-lg font-medium hover:border-emerald-700"
              >
                {sport.label}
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
