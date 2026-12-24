"use client";

import { useState } from "react";
import { capitalize } from "@/lib/format";

type Props = { src: string | null; name: string; sport: string };

export function TurfImage({ src, name, sport }: Props) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-md bg-emerald-50 text-xs font-medium text-emerald-800">
        {capitalize(sport)}
      </div>
    );
  }
  return (
    // Owners paste any URL, so next/image would need every host allowed in advance
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name}
      onError={() => setFailed(true)}
      className="aspect-[4/3] w-full rounded-md object-cover"
    />
  );
}
