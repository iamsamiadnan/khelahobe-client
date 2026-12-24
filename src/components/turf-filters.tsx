"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { capitalize } from "@/lib/format";
import { Button } from "./button";
import { Field } from "./field";

const sports = [
  { value: "", label: "All sports" },
  ...["football", "cricket", "badminton"].map((sport) => ({
    value: sport,
    label: capitalize(sport),
  })),
];

const sorts = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "name", label: "Name" },
];

const controls = (root: HTMLElement | null) =>
  Array.from(root?.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[name]") ?? []);

const defaultOf = (name: string) => (name === "sort" ? "newest" : "");

// Search, filters and sort around the server-rendered results. The address holds their values
export function TurfFilters({ total, children }: { total?: number; children: React.ReactNode }) {
  const router = useRouter();
  const params = useSearchParams();
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [open, setOpen] = useState(false);
  const initial = (name: string) => params.get(name) ?? defaultOf(name);

  // Follows an address changed elsewhere, such as by the logo link.
  // The inputs are uncontrolled, so typing is never interrupted
  useEffect(() => {
    if (timer.current) return;
    for (const control of controls(root.current)) {
      if (control !== document.activeElement) {
        control.value = params.get(control.name) ?? defaultOf(control.name);
      }
    }
  }, [params]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // A new set of filters leaves out "page", so it starts at the first one
  function apply() {
    clearTimeout(timer.current);
    timer.current = undefined;
    const query = new URLSearchParams();
    for (const { name, value } of controls(root.current)) {
      if (value.trim() && value !== defaultOf(name)) query.set(name, value.trim());
    }
    router.replace(query.size ? `/?${query}` : "/", { scroll: false });
  }

  // Waits for a pause in typing
  function applyLater() {
    clearTimeout(timer.current);
    timer.current = setTimeout(apply, 500);
  }

  function clear() {
    for (const control of controls(root.current)) control.value = defaultOf(control.name);
    apply();
  }

  return (
    <div ref={root} className="space-y-4">
      <Field
        label="Search"
        name="search"
        type="search"
        placeholder="Name, city or address"
        maxLength={100}
        defaultValue={initial("search")}
        onChange={applyLater}
      />
      <Button
        variant="secondary"
        className="md:hidden"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        Filters
      </Button>
      {/* The second row holds sidebar and results, so the filters start level with the cards */}
      <div className="grid items-start gap-x-6 gap-y-4 md:grid-cols-[14rem_1fr]">
        <aside
          aria-label="Filters"
          className={`space-y-3 md:col-start-1 md:row-start-2 ${open ? "" : "max-md:hidden"}`}
        >
          <Field
            label="Sport"
            name="sport"
            options={sports}
            defaultValue={initial("sport")}
            onChange={apply}
          />
          <Field
            label="City"
            name="city"
            placeholder="e.g. Dhaka"
            maxLength={100}
            defaultValue={initial("city")}
            onChange={applyLater}
          />
          <Field
            label="Min price"
            name="minPrice"
            type="number"
            min={1}
            defaultValue={initial("minPrice")}
            onChange={applyLater}
          />
          <Field
            label="Max price"
            name="maxPrice"
            type="number"
            min={1}
            defaultValue={initial("maxPrice")}
            onChange={applyLater}
          />
        </aside>
        <div className="flex flex-wrap items-end justify-between gap-3 md:col-start-2 md:row-start-1">
          <p role="status" className="text-sm text-stone-600">
            {total !== undefined && `${total} ${total === 1 ? "turf" : "turfs"}`}
          </p>
          <div className="ml-auto w-48">
            <Field
              label="Sort by"
              name="sort"
              options={sorts}
              defaultValue={initial("sort")}
              onChange={apply}
            />
          </div>
        </div>
        <div className="min-w-0 space-y-4 md:col-start-2 md:row-start-2">
          {children}
          {total === 0 && (
            <button
              type="button"
              onClick={clear}
              className="cursor-pointer text-sm font-medium text-emerald-700 underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
