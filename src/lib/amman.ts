import { tr } from "./lang";
export type Mood = "day" | "dusk" | "night";
const LAT = 31.95, LNG = 35.93, rad = Math.PI / 180;

/** The light over Amman at a moment, from the sun's position. "dusk" is about 45 minutes around sunrise and sunset. */
export function moodAt(now: Date): Mood {
  const day = Math.floor((now.getTime() - Date.UTC(now.getUTCFullYear(), 0, 0)) / 864e5);
  const tilt = -23.44 * Math.cos((2 * Math.PI * (day + 10)) / 365) * rad;
  const half = Math.acos(-Math.tan(LAT * rad) * Math.tan(tilt)) / rad / 15;
  const noon = 12 - LNG / 15;
  const hour = now.getUTCHours() + now.getUTCMinutes() / 60;
  const fromNoon = Math.abs(((hour - noon + 36) % 24) - 12);
  return Math.abs(fromNoon - half) < 0.75 ? "dusk" : fromNoon < half ? "day" : "night";
}

export const clockInAmman = (now: Date) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Amman", hour: "numeric", minute: "2-digit" }).format(now).replace(/\s?AM/, tr(" ص", " AM")).replace(/\s?PM/, tr(" م", " PM"));
