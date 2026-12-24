"use client";

import * as Slider from "@radix-ui/react-slider";
import { formatHour } from "@/lib/format";

type Props = {
  open: number;
  close: number;
  value: [number, number];
  // Hours that cannot be booked, as their starting hour
  blocked: number[];
  onChange: (value: [number, number]) => void;
};

export function HourSlider({ open, close, value, blocked, onChange }: Props) {
  const percent = (hours: number) => `${(hours / (close - open)) * 100}%`;

  return (
    <div>
      <Slider.Root
        min={open}
        max={close}
        step={1}
        minStepsBetweenThumbs={1}
        value={value}
        onValueChange={([start, end]) => onChange([start, end])}
        className="relative flex h-11 w-full touch-none items-center select-none"
      >
        <Slider.Track className="relative h-2 grow overflow-hidden rounded-full bg-stone-200">
          <Slider.Range className="absolute h-full bg-emerald-700" />
          {blocked.map((hour) => (
            <span
              key={hour}
              className="absolute h-full bg-red-300"
              style={{ left: percent(hour - open), width: percent(1) }}
            />
          ))}
        </Slider.Track>
        {["Start time", "End time"].map((label, index) => (
          <Slider.Thumb
            key={label}
            aria-label={label}
            aria-valuetext={formatHour(value[index])}
            className="block size-6 cursor-grab rounded-full border-2 border-emerald-700 bg-white"
          />
        ))}
      </Slider.Root>
      <div className="flex justify-between text-xs text-stone-600">
        <span>{formatHour(open)}</span>
        {blocked.length > 0 && <span className="text-red-700">Red: not available</span>}
        <span>{formatHour(close)}</span>
      </div>
    </div>
  );
}
