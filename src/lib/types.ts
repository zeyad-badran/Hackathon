export const DAYS = ["sun", "mon", "tue", "wed", "thu"] as const;
export type Day = (typeof DAYS)[number];
export type Gender = "f" | "m";
export type Role = "driver" | "rider";

/** One course on the schedule. Times are 24-hour "HH:MM". */
export type ClassItem = { id: string; name: string; days: Day[]; start: string; end: string;
  /** The photo reader was not sure about this course. */
  unsure?: boolean };

/** First class start and last class end for each day the student is on campus. */
export type Week = Partial<Record<Day, { start: string; end: string }>>;

export type Student = {
  id: string;
  name: string;
  gender: Gender;
  area: AreaId;
  role: Role;
  sameGenderOnly: boolean;
  week: Week;
  isDemo: boolean;
};

/** Picks the right Arabic form for a student. */
export const by = (s: { gender: Gender }, m: string, f: string) => (s.gender === "f" ? f : m);

export type AreaId =
  | "shafa" | "jubeiha" | "rashid" | "abunseir" | "sweileh" | "tabarbour" | "hashmi" | "zarqa";

export type DayMatch = {
  day: Day;
  score: number;
  mine: { start: string; end: string };
  theirs?: { start: string; end: string };
  startGap?: number;
  endGap?: number;
};

export type Match = {
  student: Student;
  percent: number;
  sameArea: boolean;
  days: DayMatch[];
  goodDays: Day[];
};
