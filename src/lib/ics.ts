import { toMin } from "./time";
import { DAYS, type Day } from "./types";

const two = (n: number) => String(n).padStart(2, "0");
const esc = (t: string) => t.replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n");
/** Calendar files allow 75 bytes in a line. Longer lines continue after a space. */
const fold = (line: string) => {
  const out: string[] = []; let cur = ""; let size = 0;
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length;
    if (size + n > 73) { out.push(cur); cur = " "; size = 1; }
    cur += ch; size += n;
  }
  return [...out, cur].join("\r\n");
};

/** One weekly event for each shared day, for 15 weeks. Times are local to the phone. */
export function calendarFile(events: { day: Day; start: string; end: string; title: string; place: string }[], from = new Date()) {
  const body = events.flatMap((e) => {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
    d.setDate(d.getDate() + (((DAYS.indexOf(e.day) - d.getDay() + 7) % 7) || 7));
    const at = (t: string) => `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}T${two(Math.floor(toMin(t) / 60))}${two(toMin(t) % 60)}00`;
    return ["BEGIN:VEVENT", `UID:${e.day}-${at(e.start)}@3atareeqak`, `DTSTAMP:${from.toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART:${at(e.start)}`, `DTEND:${at(e.end)}`, "RRULE:FREQ=WEEKLY;COUNT=15", `SUMMARY:${esc(e.title)}`, `LOCATION:${esc(e.place)}`, "END:VEVENT"];
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//3aTareeqak//AR", ...body, "END:VCALENDAR", ""].map(fold).join("\r\n");
}
