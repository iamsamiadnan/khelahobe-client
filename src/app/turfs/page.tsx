import Link from "next/link";
import { Alert } from "@/components/alert";
import { buttonClass } from "@/components/button";
import { EmptyState } from "@/components/empty-state";
import { PageTitle } from "@/components/page-title";
import { TurfFilters } from "@/components/turf-filters";
import { TurfImage } from "@/components/turf-image";
import type { Page, Turf } from "@/lib/api";
import { apiUrl } from "@/lib/api-url";
import { capitalize, formatMoney } from "@/lib/format";

const filters = ["search", "sport", "city", "minPrice", "maxPrice", "sort", "page"];

async function findTurfs(query: URLSearchParams): Promise<Page<Turf> | { message: string }> {
  try {
    const response = await fetch(`${apiUrl}/api/turfs?${query}`, { cache: "no-store" });
    return await response.json();
  } catch {
    return { message: "Cannot load turfs right now" };
  }
}

// Rendered on each request, because the results depend on the filters in the address
export default async function TurfsPage({ searchParams }: PageProps<"/turfs">) {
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
    return `/turfs?${next}`;
  };

  return (
    <div className="page-container space-y-6">
      <PageTitle>Find a turf</PageTitle>
      <TurfFilters total={"items" in result ? result.total : undefined}>
        {!("items" in result) ? (
          <Alert message={result.message} />
        ) : result.items.length === 0 ? (
          <EmptyState message="No turfs match." />
        ) : (
          <>
            <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-3">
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
      </TurfFilters>
    </div>
  );
}
