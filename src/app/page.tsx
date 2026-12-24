import Link from "next/link";
import { Alert } from "@/components/alert";
import { Button, buttonClass } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { Field } from "@/components/field";
import { PageTitle } from "@/components/page-title";
import { TurfImage } from "@/components/turf-image";
import type { Page, Turf } from "@/lib/api";
import { apiUrl } from "@/lib/api-url";
import { capitalize, formatMoney } from "@/lib/format";

const filters = ["search", "sport", "city", "minPrice", "maxPrice", "sort", "page"];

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

async function findTurfs(query: URLSearchParams): Promise<Page<Turf> | { message: string }> {
  try {
    const response = await fetch(`${apiUrl}/api/turfs?${query}`, { cache: "no-store" });
    return await response.json();
  } catch {
    return { message: "Cannot load turfs right now" };
  }
}

// Rendered on each request, because the results depend on the filters in the address
export default async function HomePage({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const query = new URLSearchParams({ limit: "12" });
  for (const key of filters) {
    const value = params[key];
    if (typeof value === "string" && value) query.set(key, value);
  }
  const result = await findTurfs(query);

  const pageHref = (page: number) => {
    const next = new URLSearchParams(query);
    next.delete("limit");
    next.set("page", String(page));
    return `/?${next}`;
  };

  return (
    <div className="page-container space-y-6">
      <PageTitle>Find a turf</PageTitle>
      {/* A plain GET form works without JavaScript. The key refills it when the query changes */}
      <form
        key={query.toString()}
        action="/"
        className="grid grid-cols-2 items-end gap-3 md:grid-cols-3"
      >
        <div className="col-span-2 md:col-span-3">
          <Field
            label="Search"
            name="search"
            type="search"
            placeholder="Name, city or address"
            maxLength={100}
            defaultValue={query.get("search") ?? ""}
          />
        </div>
        <Field
          label="Sport"
          name="sport"
          options={sports}
          defaultValue={query.get("sport") ?? ""}
        />
        <Field
          label="City"
          name="city"
          placeholder="e.g. Dhaka"
          maxLength={100}
          defaultValue={query.get("city") ?? ""}
        />
        <Field
          label="Min price"
          name="minPrice"
          type="number"
          min={1}
          defaultValue={query.get("minPrice") ?? ""}
        />
        <Field
          label="Max price"
          name="maxPrice"
          type="number"
          min={1}
          defaultValue={query.get("maxPrice") ?? ""}
        />
        <Field
          label="Sort by"
          name="sort"
          options={sorts}
          defaultValue={query.get("sort") ?? "newest"}
        />
        <div className="flex gap-2">
          <Button type="submit">Search</Button>
          <Link href="/" className={buttonClass("secondary")}>
            Clear
          </Link>
        </div>
      </form>

      {!("items" in result) ? (
        <Alert message={result.message} />
      ) : result.items.length === 0 ? (
        <EmptyState message="No turfs match." />
      ) : (
        <>
          <p className="text-sm text-stone-600">
            {result.total} {result.total === 1 ? "turf" : "turfs"}
          </p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {result.items.map((turf) => (
              <li key={turf.id}>
                <Link
                  href={`/turfs/${turf.id}`}
                  className="block h-full space-y-2 rounded-lg border border-stone-200 bg-white p-3 hover:border-stone-400"
                >
                  <TurfImage key={turf.imageUrl} src={turf.imageUrl} name={turf.name} />
                  <h2 className="font-medium">{turf.name}</h2>
                  <p className="flex justify-between gap-3 text-sm text-stone-600">
                    <span>
                      {turf.city} · {capitalize(turf.sport)}
                    </span>
                    <span className="tabular-nums text-stone-900">
                      {formatMoney(turf.pricePerHour)}/hr
                    </span>
                  </p>
                </Link>
              </li>
            ))}
          </ul>
          {result.total > result.limit && (
            <nav aria-label="Pagination" className="flex items-center gap-3 text-sm">
              {result.page > 1 && (
                <Link href={pageHref(result.page - 1)} className={buttonClass("secondary")}>
                  Previous
                </Link>
              )}
              <span className="tabular-nums">
                {result.page} / {Math.ceil(result.total / result.limit)}
              </span>
              {result.page * result.limit < result.total && (
                <Link href={pageHref(result.page + 1)} className={buttonClass("secondary")}>
                  Next
                </Link>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
