"use client";

import { useParams } from "next/navigation";
import { LoadRecord } from "@/components/load-record";
import { PageTitle } from "@/components/page-title";
import { useSession } from "@/components/session";
import { TurfForm } from "@/components/turf-form";
import type { Turf } from "@/lib/api";

export default function EditTurfPage() {
  const { id } = useParams<{ id: string }>();
  const { data: me } = useSession();

  return (
    <div className="space-y-6">
      <PageTitle>Edit turf</PageTitle>
      <LoadRecord<Turf>
        path={`/turfs/${id}`}
        notFound="Turf not found"
        back={{ href: "/dashboard/owner/turfs", label: "Back to my turfs" }}
        // Anyone can read a turf, so another owner's must be hidden here
        allowed={(turf) => turf.ownerId === me?.id}
      >
        {(turf) => <TurfForm turf={turf} />}
      </LoadRecord>
    </div>
  );
}
