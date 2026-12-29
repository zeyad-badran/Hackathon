import { AREAS } from "./areas";
import { toMin } from "./time";
import { DAYS, type AreaId, type Day, type DayMatch, type Gender, type Match, type Role, type Student, type Week } from "./types";

export type Query = { area: AreaId; role: Role; gender: Gender; sameGenderOnly: boolean; week: Week;
  /** Minutes the student can come early or stay late. 30 is the normal rule. */
  flex?: number;
  /** Students this person blocked. */
  blocked?: string[];
  /** The usual one-way fare the student typed, if any. */
  fare?: number;
};

export const MIN_PERCENT = 30;

export function areaScore(a: AreaId, b: AreaId) {
  if (a === b) return 1;
  return AREAS[a].near.includes(b) || AREAS[b].near.includes(a) ? 0.6 : 0;
}

export function gapScore(gap: number, flex = 30) {
  const minutes = (gap * 30) / flex;
  if (minutes <= 30) return 1;
  if (minutes <= 60) return 0.6;
  if (minutes <= 90) return 0.3;
  return 0;
}

export function compareDays(mine: Week, theirs: Week, flex = 30): DayMatch[] {
  return DAYS.flatMap((day) => {
    const a = mine[day];
    if (!a) return [];
    const b = theirs[day];
    if (!b) return [{ day, score: 0, mine: a }];
    const startGap = Math.abs(toMin(a.start) - toMin(b.start));
    const endGap = Math.abs(toMin(a.end) - toMin(b.end));
    return [{ day, score: (gapScore(startGap, flex) + gapScore(endGap, flex)) / 2, mine: a, theirs: b, startGap, endGap }];
  });
}

/** Fixed rules, no AI. The same input always gives the same result. */
export function matchOne(q: Query, s: Student): Match | null {
  if (s.role === q.role || q.blocked?.includes(s.id)) return null;
  if ((q.sameGenderOnly || s.sameGenderOnly) && s.gender !== q.gender) return null;
  const area = areaScore(q.area, s.area);
  const days = compareDays(q.week, s.week, q.flex);
  if (!area || !days.length) return null;
  const avg = days.reduce((t, d) => t + d.score, 0) / days.length;
  return {
    student: s,
    percent: Math.round(area * avg * 100),
    sameArea: area === 1,
    days,
    goodDays: days.filter((d) => d.score >= 0.6).map((d) => d.day),
  };
}

/** Riders from the same area who arrive at about the same time, for one shared taxi. */
export function findTaxiGroup(q: Query, day: Day, students: Student[], size = 3): { student: Student; gap: number }[] {
  const mine = q.week[day];
  if (!mine) return [];
  return students.flatMap((s) => {
    const theirs = s.week[day];
    if (s.role !== "rider" || s.area !== q.area || !theirs || q.blocked?.includes(s.id)) return [];
    if ((q.sameGenderOnly || s.sameGenderOnly) && s.gender !== q.gender) return [];
    const gap = Math.abs(toMin(mine.start) - toMin(theirs.start));
    return gapScore(gap, q.flex) === 1 ? [{ student: s, gap }] : [];
  }).sort((a, b) => a.gap - b.gap || a.student.id.localeCompare(b.student.id)).slice(0, size);
}

export function findMatches(q: Query, students: Student[]): Match[] {
  return students
    .map((s) => matchOne(q, s))
    .filter((m): m is Match => !!m && m.percent >= MIN_PERCENT)
    .sort((a, b) => b.percent - a.percent || a.student.id.localeCompare(b.student.id));
}
