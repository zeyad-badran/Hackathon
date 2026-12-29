"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { MEETING_POINTS } from "./areas";
import { findMatches, type Query } from "./matching";
import { DEMO_CLASSES, SEED } from "./seed";
import { weekFromClasses } from "./time";
import type { AreaId, ClassItem, Day, Gender, Match, Role, Week } from "./types";

export type Profile = { name: string; gender: Gender; area: AreaId; role: Role; sameGenderOnly: boolean };
export type Trip = {
  studentId: string;
  status: "pending" | "accepted";
  askedAt: number;
  days: Day[];
  off: Day[];
  meeting: string;
  pin: string;
  done: number;
};
/** How the card was checked: a photo of a card, or the demo card. The photo and the number are not kept. */
export type CardKind = "read" | "sample";
type Data = { profile: Profile | null; card: CardKind | null; classes: ClassItem[]; confirmed: boolean; trips: Trip[] };

const EMPTY: Data = { profile: null, card: null, classes: [], confirmed: false, trips: [] };
const KEY = "3atareeqak-v1";
/** Demo students answer after two seconds. */
const ANSWER_MS = 2000;

type Store = Data & {
  ready: boolean;
  week: Week;
  query: Query | null;
  matches: Match[];
  setProfile: (p: Profile) => void;
  setCard: (c: CardKind) => void;
  setClasses: (c: ClassItem[]) => void;
  confirm: () => void;
  ask: (studentId: string, days: Day[]) => void;
  updateTrip: (studentId: string, patch: Partial<Trip>) => void;
  removeTrip: (studentId: string) => void;
  tryDemo: () => void;
  reset: () => void;
};
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setData({ ...EMPTY, ...JSON.parse(raw) });
    } catch { /* A private window may block storage. The app still works. */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* same as above */ }
  }, [data, ready]);

  useEffect(() => {
    const waiting = data.trips.filter((t) => t.status === "pending");
    if (!waiting.length) return;
    const wait = Math.max(0, Math.min(...waiting.map((t) => t.askedAt + ANSWER_MS - Date.now())));
    const id = setTimeout(() => setData((d) => ({
      ...d,
      trips: d.trips.map((t) => (t.status === "pending" && Date.now() >= t.askedAt + ANSWER_MS - 50 ? { ...t, status: "accepted" } : t)),
    })), wait);
    return () => clearTimeout(id);
  }, [data.trips]);

  const week = useMemo(() => weekFromClasses(data.classes), [data.classes]);
  const query = useMemo<Query | null>(() => (data.profile ? { ...data.profile, week } : null), [data.profile, week]);
  const matches = useMemo(() => (query ? findMatches(query, SEED) : []), [query]);

  const ask = useCallback((studentId: string, days: Day[]) => setData((d) => d.trips.some((t) => t.studentId === studentId) ? d : {
    ...d,
    trips: [...d.trips, {
      studentId, days, status: "pending", askedAt: Date.now(), off: [], meeting: MEETING_POINTS[0], done: 0,
      pin: String(1000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 9000)),
    }],
  }), []);

  const value: Store = {
    ...data, ready, week, query, matches, ask,
    // A new name needs a new card check.
    // Changing the profile or the schedule changes the matches, so old trips no longer fit.
    setProfile: (profile) => setData((d) => ({ ...d, profile, card: d.profile?.name === profile.name ? d.card : null, trips: d.profile && d.profile.name === profile.name && JSON.stringify(d.profile) === JSON.stringify(profile) ? d.trips : [] })),
    setCard: (card) => setData((d) => ({ ...d, card })),
    setClasses: (classes) => setData((d) => ({ ...d, classes, confirmed: false, trips: [] })),
    confirm: () => setData((d) => ({ ...d, confirmed: true })),
    updateTrip: (id, patch) => setData((d) => ({ ...d, trips: d.trips.map((t) => (t.studentId === id ? { ...t, ...patch } : t)) })),
    removeTrip: (id) => setData((d) => ({ ...d, trips: d.trips.filter((t) => t.studentId !== id) })),
    tryDemo: () => setData({ profile: { name: "زيد", gender: "m", area: "shafa", role: "rider", sameGenderOnly: false }, card: "sample", classes: DEMO_CLASSES, confirmed: true, trips: [] }),
    reset: () => setData(EMPTY),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("StoreProvider is missing");
  return s;
}

export const student = (id: string) => SEED.find((s) => s.id === id);
/** The partner for a day. Anyone accepted after the first is a backup. */
export const tripsForDay = (trips: Trip[], day: Day) => trips.filter((t) => t.status === "accepted" && t.days.includes(day) && !t.off.includes(day));
