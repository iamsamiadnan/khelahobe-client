"use client";

import * as Slider from "@radix-ui/react-slider";
import { formatMoney } from "@/lib/format";

export const priceLimit = 5000;

export type PriceRange = [number, number];

// The address leaves a price out when that end is not limited
export function priceRange(params: { get(name: string): string | null }): PriceRange {
  const clamp = (value: number) => Math.min(Math.max(value || 0, 0), priceLimit);
  return [
    clamp(Number(params.get("minPrice"))),
    clamp(Number(params.get("maxPrice") || priceLimit)),
  ];
}

type Props = {
  value: PriceRange;
  onChange: (value: PriceRange) => void;
  // When a handle is released
  onCommit: (value: PriceRange) => void;
};

export function PriceSlider({ value, onChange, onCommit }: Props) {
  const label = (price: number) => formatMoney(price) + (price === priceLimit ? "+" : "");

  return (
    <div role="group" aria-label="Price per hour">
      <p className="text-sm font-medium">Price per hour</p>
      <p className="text-sm text-stone-600 tabular-nums">
        {label(value[0])} – {label(value[1])}
      </p>
      <Slider.Root
        min={0}
        max={priceLimit}
        step={100}
        value={value}
        onValueChange={([min, max]) => onChange([min, max])}
        onValueCommit={([min, max]) => onCommit([min, max])}
        className="relative flex h-11 w-full touch-none items-center select-none"
      >
        <Slider.Track className="relative h-2 grow rounded-full bg-stone-200">
          <Slider.Range className="absolute h-full rounded-full bg-emerald-700" />
        </Slider.Track>
        {["Minimum price", "Maximum price"].map((name, index) => (
          <Slider.Thumb
            key={name}
            aria-label={name}
            aria-valuetext={label(value[index])}
            className="block size-6 cursor-grab rounded-full border-2 border-emerald-700 bg-white"
          />
        ))}
      </Slider.Root>
    </div>
  );
}
