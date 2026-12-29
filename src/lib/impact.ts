import { AREA_IDS } from "./areas";
import { findMatches } from "./matching";
import { savedMinutes } from "./saved";
import { toMin } from "./time";
import type { AreaId, Student } from "./types";

export const HOURS = [8, 9, 10, 11] as const;
/** The usual wait used for the estimate, because demo students did not answer the question. */
export const ASSUMED_WAIT = 20;

/** Totals for the university. They hold counts only, never names. */
export function impact(all: Student[]) {
  const riders = all.filter((s) => s.role === "rider");
  const best = new Map(riders.map((s) => [s.id, findMatches(s, all).find((m) => m.goodDays.length)] as const));
  const matched = riders.filter((s) => best.get(s.id));
  const areas = AREA_IDS.map((area) => ({ area, drivers: all.filter((s) => s.area === area && s.role === "driver").length, riders: riders.filter((s) => s.area === area).length })).sort((a, b) => b.riders - a.riders);
  const cell = (area: AreaId, hour: number) => {
    const here = riders.filter((s) => s.area === area && s.week.sun && Math.floor(toMin(s.week.sun.start) / 60) === hour);
    return { riders: here.length, alone: here.filter((s) => !best.get(s.id)).length };
  };
  return {
    students: all.length, drivers: all.length - riders.length, riders: riders.length, matched: matched.length,
    minutes: matched.reduce((t, s) => t + savedMinutes(ASSUMED_WAIT, best.get(s.id)!.goodDays), 0),
    areas, table: areas.map(({ area }) => ({ area, cells: HOURS.map((h) => cell(area, h)) })),
  };
}
