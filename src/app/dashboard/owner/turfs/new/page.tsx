import { PageTitle } from "@/components/page-title";
import { TurfForm } from "@/components/turf-form";

export default function NewTurfPage() {
  return (
    <div className="space-y-6">
      <PageTitle>Add turf</PageTitle>
      <TurfForm />
    </div>
  );
}
