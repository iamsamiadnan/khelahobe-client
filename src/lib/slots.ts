import type { Slot } from "./api";

// Runs of free hours, each as [start, end) with the end hour not included
export function freeBlocks(slots: Slot[]) {
  const blocks: [number, number][] = [];
  for (const { startHour, available } of slots) {
    if (!available) continue;
    const last = blocks.at(-1);
    if (last && last[1] === startHour) last[1] = startHour + 1;
    else blocks.push([startHour, startHour + 1]);
  }
  return blocks;
}
