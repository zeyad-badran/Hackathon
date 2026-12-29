import { lang, tr } from "./lang";
import { DAYS, type ClassItem, type Day, type Week } from "./types";

export const DAY_NAMES: Record<Day, string> = {
  get sun() { return tr("الأحد", "Sunday"); },
  get mon() { return tr("الاثنين", "Monday"); },
  get tue() { return tr("الثلاثاء", "Tuesday"); },
  get wed() { return tr("الأربعاء", "Wednesday"); },
  get thu() { return tr("الخميس", "Thursday"); },
};
/** The day in a small space: "أحد" or "Sun". */
export const dayShort = (d: Day) => (lang() === "en" ? DAY_NAMES[d].slice(0, 3) : DAY_NAMES[d].replace("ال", ""));

const VALID_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
export const isTime = (t: string) => VALID_TIME.test(t);

export const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

export const toTime = (min: number) => {
  const m = Math.max(0, Math.min(23 * 60 + 59, Math.round(min)));
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

/** "13:30" becomes "1:30 م" or "1:30 PM" */
export const fmt = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? tr("ص", "AM") : tr("م", "PM")}`;
};

export const sortDays = (d: Iterable<Day>) => {
  const s = new Set(d);
  return DAYS.filter((x) => s.has(x));
};

/** Turns a list of courses into first arrival and last leaving time per day. */
export function weekFromClasses(classes: ClassItem[]): Week {
  const week: Week = {};
  for (const c of classes) {
    if (!isTime(c.start) || !isTime(c.end) || toMin(c.end) <= toMin(c.start)) continue;
    for (const d of c.days) {
      const cur = week[d];
      week[d] = {
        start: cur && toMin(cur.start) < toMin(c.start) ? cur.start : c.start,
        end: cur && toMin(cur.end) > toMin(c.end) ? cur.end : c.end,
      };
    }
  }
  return week;
}

export const gapText = (min: number) =>
  min === 0 ? tr("نفس الوقت", "Same time") : min < 60 ? tr(`فرق ${min} دقيقة`, `${min} min apart`) : tr(`فرق ${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")} ساعة`, `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")} h apart`);

/** The next campus day, counting from tomorrow. */
export function nextDay(days: Day[], from = new Date()): Day | undefined {
  for (let i = 1; i <= 7; i++) {
    const d = DAYS[(from.getDay() + i) % 7];
    if (d && days.includes(d)) return d;
  }
  return days[0];
}
