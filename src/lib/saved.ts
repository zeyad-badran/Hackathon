import { tr } from "./lang";
import type { Day } from "./types";

export const WAITS = [10, 20, 30, 45] as const;
/** An estimate: the usual wait, on every shared day, there and back. */
export const savedMinutes = (wait: number, days: Day[]) => wait * days.length * 2;
export function savedText(min: number) {
  const h = Math.round(min / 60);
  if (min < 50) return tr(`${min} دقيقة`, `${min} minutes`);
  return tr(h <= 1 ? "ساعة" : h === 2 ? "ساعتين" : h <= 10 ? `${h} ساعات` : `${h} ساعة`, h <= 1 ? "1 hour" : `${h} hours`);
}
