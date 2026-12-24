"use client";

import { Alert } from "@/components/alert";

export default function TurfError({ retry }: { retry: () => void }) {
  return (
    <div className="page-container">
      <Alert message="Cannot load this turf right now" onRetry={retry} />
    </div>
  );
}
