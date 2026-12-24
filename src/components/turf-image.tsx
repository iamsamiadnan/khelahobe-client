"use client";

import { LandPlot } from "lucide-react";
import { useState } from "react";

// Give it key={src} where the source can change, so an earlier load error is forgotten
export function TurfImage({ src, name }: { src: string | null; name: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-md bg-emerald-50 text-emerald-800">
        <LandPlot aria-hidden className="size-6" />
      </div>
    );
  }
  return (
    // Uploads come from the backend and previews are blob: URLs; next/image adds nothing here
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name}
      onError={() => setFailed(true)}
      className="aspect-[4/3] w-full rounded-md object-cover"
    />
  );
}
