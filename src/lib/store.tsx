"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLang, useLangNow } from "@/components/Lang";
import { MEETING_POINTS } from "./areas";
import { usualFare } from "./fare";
import type { ChatMsg } from "./chat";
import { findMatches, type Query } from "./matching";
import { DEMO_CLASSES, demoName, isDemoName, SEED } from "./seed";
import { weekFromClasses } from "./time";
import type { AreaId, ClassItem, Day, Gender, Match, Role, Week } from "./types";

export type Profile = { name: string; gender: Gender; area: AreaId; role: Role; sameGenderOnly: boolean;
  /** Minutes usually spent waiting for transport. Used only for the saved-time estimate. */
  wait?: number };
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
type Data = { profile: Profile | null; card: CardKind | null; classes: ClassItem[]; confirmed: boolean; trips: Trip[];
  flex: 15 | 30 | 60;
  /** Set once: the student promises to be on time and says how long they will wait. */
  pledge: { minutes: number } | null;
  blocked: string[];
  /** Messages by student. They stay on this device. */
  chats: Record<string, ChatMsg[]>;
  /** Asked to hear about new students. */
  notify: boolean;
  /** The usual one-way fare that the student typed. Empty means our estimate. */
  fare: number | null;
  /** Shared taxis, one for each day. */
  taxis: Partial<Record<Day, Taxi>>;
};
/** The group answers after two seconds, like the other demo students. */
export type Taxi = { ids: string[]; at: number; ok: boolean; pays: boolean };
type Ask = { studentId: string; days: Day[] };

const EMPTY: Data = { profile: null, card: null, classes: [], confirmed: false, trips: [], flex: 30, pledge: null, blocked: [], chats: {}, notify: false, fare: null, taxis: {} };
const KEY = "3atareeqak-v1";
/** Demo students answer after two seconds. */
const ANSWER_MS = 2000;

/** The demo student has a name in both languages. */
const shown = (p: Profile | null, card: CardKind | null) => (p && card === "sample" && isDemoName(p.name) ? { ...p, name: demoName() } : p);

const without = (chats: Data["chats"], id: string) => Object.fromEntries(Object.entries(chats).filter(([k]) => k !== id));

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
  /** Requests waiting for the promise. */
  queue: Ask[];
  promise: (minutes: number | null) => void;
  setFlex: (f: Data["flex"]) => void;
  block: (studentId: string) => void;
  unblock: (studentId: string) => void;
  say: (studentId: string, m: ChatMsg) => void;
  setNotify: () => void;
  setFare: (jd: number | null) => void;
  askTaxi: (day: Day, ids: string[]) => void;
  setTaxi: (day: Day, patch: Partial<Taxi> | null) => void;
  updateTrip: (studentId: string, patch: Partial<Trip>) => void;
  removeTrip: (studentId: string) => void;
  tryDemo: () => void;
  reset: () => void;
};
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  // Every screen reads the store, so all of them draw again after a language switch.
  const lang = useLangNow();
  const [data, setData] = useState<Data>(EMPTY);
  const [ready, setReady] = useState(false);
  const [queue, setQueue] = useState<Ask[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // 15 minutes was a filter on the Students page. It is gone, so nobody could undo it.
      if (raw) { const old = { ...EMPTY, ...JSON.parse(raw) }; setData({ ...old, flex: old.flex === 15 ? 30 : old.flex }); }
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

  useEffect(() => {
    const open = Object.values(data.taxis).filter((t) => !t.ok);
    if (!open.length) return;
    const id = setTimeout(() => setData((d) => ({ ...d, taxis: Object.fromEntries(Object.entries(d.taxis).map(([k, t]) => [k, Date.now() >= t.at + ANSWER_MS - 50 ? { ...t, ok: true } : t])) })), Math.max(0, Math.min(...open.map((t) => t.at)) + ANSWER_MS - Date.now()));
    return () => clearTimeout(id);
  }, [data.taxis]);

  const week = useMemo(() => weekFromClasses(data.classes), [data.classes]);
  const profile = useMemo(() => shown(data.profile, data.card), [data.profile, data.card, lang]);
  const query = useMemo<Query | null>(() => (profile ? { ...profile, week, flex: data.flex, blocked: data.blocked, fare: data.fare ?? undefined } : null), [profile, week, data.flex, data.blocked, data.fare]);
  const matches = useMemo(() => (query ? findMatches(query, SEED) : []), [query]);

  const send = useCallback((studentId: string, days: Day[]) => setData((d) => d.trips.some((t) => t.studentId === studentId) ? d : {
    ...d,
    trips: [...d.trips, {
      studentId, days, status: "pending", askedAt: Date.now(), off: [], meeting: MEETING_POINTS[0], done: 0,
      pin: String(1000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 9000)),
    }],
  }), []);

  const ask = (studentId: string, days: Day[]) => (data.pledge ? send(studentId, days) : setQueue((q) => [...q, { studentId, days }]));

  const value: Store = {
    ...data, profile, ready, week, query, matches, ask, queue,
    promise: (minutes) => {
      if (minutes !== null) { setData((d) => ({ ...d, pledge: { minutes } })); queue.forEach((q) => send(q.studentId, q.days)); }
      setQueue([]);
    },
    setFlex: (flex) => setData((d) => ({ ...d, flex })),
    block: (id) => setData((d) => ({ ...d, blocked: [...new Set([...d.blocked, id])], trips: d.trips.filter((t) => t.studentId !== id), chats: without(d.chats, id), taxis: Object.fromEntries(Object.entries(d.taxis).map(([k, t]) => [k, { ...t, ids: t.ids.filter((x) => x !== id) }]).filter(([, t]) => (t as Taxi).ids.length)) })),
    unblock: (id) => setData((d) => ({ ...d, blocked: d.blocked.filter((x) => x !== id) })),
    say: (id, m) => setData((d) => ({ ...d, chats: { ...d.chats, [id]: [...(d.chats[id] ?? []), m] } })),
    setNotify: () => setData((d) => ({ ...d, notify: true })),
    setFare: (fare) => setData((d) => ({ ...d, fare })),
    askTaxi: (day, ids) => setData((d) => ({ ...d, taxis: { ...d.taxis, [day]: { ids, at: Date.now(), ok: false, pays: true } } })),
    setTaxi: (day, patch) => setData((d) => { const taxis = { ...d.taxis }; if (!patch) delete taxis[day]; else if (taxis[day]) taxis[day] = { ...taxis[day], ...patch }; return { ...d, taxis }; }),
    // A new name needs a new card check.
    // Changing the profile or the schedule changes the matches, so old trips no longer fit.
    setProfile: (profile) => setData((d) => {
      const was = shown(d.profile, d.card);
      const same = !!was && JSON.stringify({ ...was, wait: 0 }) === JSON.stringify({ ...profile, wait: 0 });
      return { ...d, profile, card: was?.name === profile.name ? d.card : null, trips: same ? d.trips : [], chats: same ? d.chats : {},
        ...(was?.area === profile.area && was.role === profile.role && was.gender === profile.gender && was.sameGenderOnly === profile.sameGenderOnly ? {} : { taxis: {}, fare: null }) };
    }),
    setCard: (card) => setData((d) => ({ ...d, card })),
    setClasses: (classes) => setData((d) => ({ ...d, classes, confirmed: false, trips: [], chats: {}, taxis: {} })),
    confirm: () => setData((d) => ({ ...d, confirmed: true })),
    updateTrip: (id, patch) => setData((d) => ({ ...d, trips: d.trips.map((t) => (t.studentId === id ? { ...t, ...patch } : t)) })),
    removeTrip: (id) => setData((d) => ({ ...d, trips: d.trips.filter((t) => t.studentId !== id), chats: without(d.chats, id) })),
    tryDemo: () => setData({ ...EMPTY, profile: { name: demoName(), gender: "m", area: "shafa", role: "rider", sameGenderOnly: false, wait: 20 }, card: "sample", classes: DEMO_CLASSES, confirmed: true, trips: [] }),
    reset: () => setData(EMPTY),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  useLang();
  const s = useContext(Ctx);
  if (!s) throw new Error("StoreProvider is missing");
  return s;
}

export const student = (id: string) => SEED.find((s) => s.id === id);
/** The partner for a day. Anyone accepted after the first is a backup. */
export const tripsForDay = (trips: Trip[], day: Day) => trips.filter((t) => t.status === "accepted" && t.days.includes(day) && !t.off.includes(day));

/** The fare for a trip is the rider's fare, so it depends on where the rider lives. */
export function useFare(mateArea?: AreaId) {
  const s = useStore();
  if (!s.profile) return 0;
  return s.profile.role === "driver" && mateArea ? usualFare(mateArea) : s.fare ?? usualFare(s.profile.area);
}
