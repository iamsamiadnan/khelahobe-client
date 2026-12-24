"use client";

import Link from "next/link";
import { useState } from "react";
import { api, ApiError, type Slot, type Turf } from "@/lib/api";
import { formatDate, formatHours, formatMoney, todayInDhaka } from "@/lib/format";
import { freeBlocks } from "@/lib/slots";
import { useApi } from "@/lib/use-api";
import { Alert } from "./alert";
import { Button, buttonClass } from "./button";
import { Field } from "./field";
import { HourSlider } from "./hour-slider";
import { Skeleton } from "./skeleton";

export function BookingForm({ turf }: { turf: Turf }) {
  const today = todayInDhaka();
  const lastDay = todayInDhaka(30);
  const [date, setDate] = useState(today);
  const [picked, setPicked] = useState<[number, number]>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [booked, setBooked] = useState<string>();
  // The box may hold a half-typed date, which must not be rejected while typing
  const validDate = date >= today && date <= lastDay;
  const slots = useApi<Slot[]>(`/turfs/${turf.id}/slots?date=${validDate ? date : today}`);

  const blocks = freeBlocks((validDate && slots.data) || []);
  // The picked range while it is still free, otherwise the first free hour
  const block = picked && blocks.find(([start, end]) => picked[0] >= start && picked[1] <= end);
  const range: [number, number] | undefined = block
    ? picked
    : blocks[0] && [blocks[0][0], blocks[0][0] + 1];
  const currentBlock = block ?? blocks[0];

  // A handle stops at the next unavailable hour
  function move([start, end]: [number, number]) {
    const [first, last] = currentBlock!;
    setPicked([
      Math.min(Math.max(start, first), last - 1),
      Math.max(Math.min(end, last), first + 1),
    ]);
  }

  async function confirm([startHour, endHour]: [number, number]) {
    setBusy(true);
    setError(undefined);
    try {
      await api("/bookings", "POST", { turfId: turf.id, date, startHour, endHour });
      setBooked(`${formatDate(date)}, ${formatHours(startHour, endHour)}`);
    } catch (failure) {
      setError((failure as ApiError).message);
      // Someone else may have taken the hours meanwhile
      slots.reload();
    }
    setBusy(false);
  }

  if (booked) {
    return (
      <div className="space-y-4">
        <p role="status">Booked for {booked}. Status: pending.</p>
        <Link href="/dashboard/player" className={`${buttonClass()} w-full`}>
          View my bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Field
        label="Date"
        type="date"
        min={today}
        max={lastDay}
        value={date}
        onChange={(event) => {
          setDate(event.target.value);
          setError(undefined);
        }}
      />
      {!validDate ? (
        <p className="text-sm text-red-700">Pick a date from today up to 30 days ahead.</p>
      ) : slots.error ? (
        <Alert message={slots.error.message} onRetry={slots.reload} />
      ) : !slots.data ? (
        <Skeleton rows={1} />
      ) : !range ? (
        <p className="text-sm text-stone-600">No open hours on this date.</p>
      ) : (
        <>
          {/* A handle cannot jump over a booked hour, so each free period can be chosen here */}
          {blocks.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {blocks.map(([start, end]) => (
                <Button
                  key={start}
                  variant="secondary"
                  aria-pressed={currentBlock?.[0] === start}
                  className="aria-pressed:border-emerald-700 aria-pressed:bg-emerald-50"
                  onClick={() => setPicked([start, start + 1])}
                >
                  Free {formatHours(start, end)}
                </Button>
              ))}
            </div>
          )}
          <HourSlider
            open={turf.openHour}
            close={turf.closeHour}
            value={range}
            blocked={slots.data.filter((slot) => !slot.available).map((slot) => slot.startHour)}
            onChange={move}
          />
          <p aria-live="polite" className="flex justify-between gap-3 tabular-nums">
            <span>{formatHours(...range)}</span>
            <span className="font-semibold">
              {formatMoney((range[1] - range[0]) * turf.pricePerHour)}
            </span>
          </p>
        </>
      )}
      {error && <Alert message={error} />}
      <Button className="w-full" loading={busy} disabled={!range} onClick={() => confirm(range!)}>
        Confirm booking
      </Button>
    </div>
  );
}
