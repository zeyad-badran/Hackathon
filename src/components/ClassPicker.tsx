"use client";
import { useState } from "react";
import { Btn, Chip } from "./ui";
import { DAY_NAMES, fmt, sortDays, toMin, toTime } from "@/lib/time";
import { DAYS, type ClassItem, type Day } from "@/lib/types";

const PATTERNS: { label: string; days: Day[] }[] = [
  { label: "أحد ثلاثاء خميس", days: ["sun", "tue", "thu"] },
  { label: "اثنين أربعاء", days: ["mon", "wed"] },
];
const STARTS = Array.from({ length: 21 }, (_, i) => toTime(8 * 60 + i * 30));
const LENGTHS = [{ m: 60, t: "ساعة" }, { m: 90, t: "ساعة ونص" }, { m: 120, t: "ساعتين" }, { m: 180, t: "3 ساعات" }];

/** Adds or edits one course with taps only. */
export function ClassPicker({ initial, count, onSave, onClose }: { initial?: ClassItem; count: number; onSave: (c: ClassItem) => void; onClose: () => void }) {
  const [days, setDays] = useState<Day[]>(initial?.days ?? []);
  const [start, setStart] = useState(initial?.start ?? "");
  const [len, setLen] = useState(initial ? toMin(initial.end) - toMin(initial.start) : 60);
  const same = (d: Day[]) => d.length === days.length && d.every((x) => days.includes(x));
  // A time read from a photo may not be on the half hour, so it keeps its own button.
  const starts = start && !STARTS.includes(start) ? [...STARTS, start].sort() : STARTS;
  const lengths = LENGTHS.some((l) => l.m === len) ? LENGTHS : [...LENGTHS, { m: len, t: `${len} دقيقة` }];
  return (
    <div className="rise grid gap-5 rounded-3xl border-2 border-road bg-white p-4">
      <div><b>أي أيام؟</b>
        <div className="mt-2 grid grid-cols-2 gap-2">{PATTERNS.map((p) => <Chip key={p.label} on={same(p.days)} onClick={() => setDays(p.days)}>{p.label}</Chip>)}</div>
        <div className="mt-2 grid grid-cols-5 gap-1.5">{DAYS.map((d) => <Chip key={d} className="!px-0 !text-xs" on={days.includes(d)} onClick={() => setDays(sortDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d]))}>{DAY_NAMES[d].replace("ال", "")}</Chip>)}</div>
      </div>
      <div><b>بتبلش الساعة؟</b><div className="mt-2 grid grid-cols-4 gap-1.5">{starts.map((t) => <Chip key={t} className="!px-0" on={start === t} onClick={() => setStart(t)}>{fmt(t)}</Chip>)}</div></div>
      <div><b>مدتها؟</b><div className="mt-2 grid grid-cols-2 gap-2">{lengths.map((l) => <Chip key={l.m} on={len === l.m} onClick={() => setLen(l.m)}>{l.t}</Chip>)}</div></div>
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <Btn disabled={!days.length || !start} onClick={() => onSave({ id: initial?.id ?? `tap-${Date.now()}`, name: initial?.name ?? `مادة ${count + 1}`, days, start, end: toTime(toMin(start) + len) })}>
          {start && days.length ? `${initial ? "احفظ" : "أضف"}: ${fmt(start)} - ${fmt(toTime(toMin(start) + len))}` : "اختار الأيام والوقت"}
        </Btn>
        <Btn kind="soft" onClick={onClose}>إلغاء</Btn>
      </div>
    </div>
  );
}
