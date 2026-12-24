"use client";

import { useSearchParams } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import { useEffect, useRef, useState } from "react";
import { capitalize } from "@/lib/format";
import { Button } from "./button";
import { Field } from "./field";
import { priceLimit, PriceSlider, priceRange, type PriceRange } from "./price-slider";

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
  const [price, setPrice] = useState(() => priceRange(params));
  const [shownParams, setShownParams] = useState(params);
  // Set during render, the React way to reset state when its source changes
  if (params !== shownParams) {
    setShownParams(params);
    setPrice(priceRange(params));
  }
  const initial = (name: string) => params.get(name) ?? defaultOf(name);

  // Follows an address changed elsewhere, such as by a link to this page.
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
  function apply([min, max]: PriceRange = price) {
    clearTimeout(timer.current);
    timer.current = undefined;
    const query = new URLSearchParams();
    for (const { name, value } of controls(root.current)) {
      if (value.trim() && value !== defaultOf(name)) query.set(name, value.trim());
    }
    if (min > 0) query.set("minPrice", String(min));
    if (max < priceLimit) query.set("maxPrice", String(max));
    router.replace(query.size ? `/turfs?${query}` : "/turfs", { scroll: false });
  }

  // Waits for a pause in typing
  function applyLater() {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => apply(), 500);
  }

  function clear() {
    for (const control of controls(root.current)) control.value = defaultOf(control.name);
    setPrice([0, priceLimit]);
    apply([0, priceLimit]);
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
      <div className="grid items-start gap-6 md:grid-cols-[14rem_1fr]">
        <aside aria-label="Filters" className={`space-y-3 ${open ? "" : "max-md:hidden"}`}>
          <Field
            label="Sport"
            name="sport"
            options={sports}
            defaultValue={initial("sport")}
            onChange={() => apply()}
          />
          <Field
            label="City"
            name="city"
            placeholder="e.g. Dhaka"
            maxLength={100}
            defaultValue={initial("city")}
            onChange={applyLater}
          />
          <PriceSlider value={price} onChange={setPrice} onCommit={apply} />
        </aside>
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <p role="status" className="text-sm text-stone-600">
              {total !== undefined && `${total} ${total === 1 ? "turf" : "turfs"}`}
            </p>
            <div className="ml-auto w-48">
              <Field
                label="Sort by"
                name="sort"
                options={sorts}
                defaultValue={initial("sort")}
                onChange={() => apply()}
              />
            </div>
          </div>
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
