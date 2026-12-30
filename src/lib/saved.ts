import { tr } from "./lang";
import type { Day } from "./types";

export const WAITS = [5, 10, 20, 45] as const;
/** An estimate: the usual wait, on every shared day, there and back. */
export const savedMinutes = (wait: number, days: Day[]) => wait * days.length * 2;
/** Arabic counts 3 to 10 with a different word for minutes. */
export const minutes = (n: number) => tr(`${n} ${n >= 3 && n <= 10 ? "دقائق" : "دقيقة"}`, `${n} min`);
export function savedText(min: number) {
  const h = Math.round(min / 60);
  if (min < 50) return tr(minutes(min), `${min} minutes`);
  return tr(h <= 1 ? "ساعة" : h === 2 ? "ساعتين" : h <= 10 ? `${h} ساعات` : `${h} ساعة`, h <= 1 ? "1 hour" : `${h} hours`);
}
