import { notFound } from "next/navigation";
import { BookTurf } from "@/components/book-turf";
import { PageTitle } from "@/components/page-title";
import { TurfImage } from "@/components/turf-image";
import type { Turf } from "@/lib/api";
import { apiUrl } from "@/lib/api-url";
import { capitalize, formatHours, formatMoney } from "@/lib/format";

// Built on the first visit and refreshed every minute. None are built in advance,
// so building the app needs no running API
export const revalidate = 60;
export const generateStaticParams = () => [];

async function findTurf(id: string): Promise<Turf> {
  const response = await fetch(`${apiUrl}/api/turfs/${encodeURIComponent(id)}`, {
    next: { revalidate },
  });
  // 400 is an id that is not a number
  if (response.status === 404 || response.status === 400) notFound();
  if (!response.ok) throw new Error("Cannot load the turf");
  return response.json();
}

export default async function TurfPage({ params }: PageProps<"/turfs/[id]">) {
  const turf = await findTurf((await params).id);

  return (
    <div className="page-container grid items-start gap-6 lg:grid-cols-[1fr_24rem]">
      <div className="space-y-3">
        <TurfImage key={turf.imageUrl} src={turf.imageUrl} name={turf.name} />
        <PageTitle>{turf.name}</PageTitle>
        <p className="text-sm text-stone-600">
          {turf.address}, {turf.city} · {capitalize(turf.sport)}
        </p>
        {turf.description && <p className="whitespace-pre-line">{turf.description}</p>}
      </div>
      <div className="space-y-4 rounded-lg border border-stone-200 bg-white p-4 lg:sticky lg:top-20">
        <p className="text-2xl font-semibold tabular-nums">{formatMoney(turf.pricePerHour)}/hr</p>
        <p className="text-sm text-stone-600">Open {formatHours(turf.openHour, turf.closeHour)}</p>
        <BookTurf turf={turf} />
      </div>
    </div>
  );
}
