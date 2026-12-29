"use client";
import { useEffect, useRef, useState } from "react";
import { tr } from "@/lib/lang";

const MAX = 20;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const EXAMPLES = () => [tr("ليان", "Layan"), tr("كريم", "Kareem"), tr("سارة", "Sara"), tr("يزن", "Yazan")];

/** Types and deletes example names while the field is empty. Screen readers skip it, because the question is the label. */
function Examples() {
  const [n, setN] = useState(0);
  const [still, setStill] = useState(false);
  const names = EXAMPLES();
  useEffect(() => { if (calm()) { setStill(true); return; } const id = setInterval(() => setN((x) => x + 1), 170); return () => clearInterval(id); }, []);
  // Each name takes 18 ticks: it is typed, waits, and is deleted.
  const name = names[Math.floor(n / 18) % names.length], at = n % 18;
  const len = still ? name.length : Math.max(0, Math.min(at, name.length, 17 - at));
  return <span aria-hidden className="pointer-events-none absolute inset-y-0 start-6 flex items-center gap-2 text-3xl font-bold text-muted/70"><span className="text-xl">{tr("مثلاً", "e.g.")}</span><span>{name.slice(0, len)}</span></span>;
}

type Letter = { id: number; ch: string; x: number };

/** The name question. Each letter jumps out of the field, and Ain in the scene above takes a step (Journey, `letters`). */
export function NameField({ value, onChange, bad, labelledBy, errorId }: { value: string; onChange: (v: string) => void; bad: boolean; labelledBy: string; errorId: string }) {
  const field = useRef<HTMLInputElement>(null);
  const [letters, setLetters] = useState<Letter[]>([]);
  const next = useRef(0);

  const type = (v: string) => {
    onChange(v);
    const el = field.current;
    if (!el || v.length !== value.length + 1 || !v.trim() || calm()) return;
    const ch = (el.selectionStart && v[el.selectionStart - 1]) || v[v.length - 1];
    if (!ch.trim()) return;
    // The letter starts where the text ends.
    const pen = document.createElement("canvas").getContext("2d")!;
    pen.font = getComputedStyle(el).font;
    const id = next.current++;
    setLetters((l) => [...l.slice(-5), { id, ch, x: Math.min(el.clientWidth - 44, 24 + pen.measureText(v).width) }]);
    setTimeout(() => setLetters((l) => l.filter((k) => k.id !== id)), 900);
  };

  return (
    <div className="relative">
        {/* The field is transparent over a white box, so the example name can lie between them. */}
        <div aria-hidden className="absolute inset-0 rounded-3xl bg-white" />
        {!value && <Examples />}
        <input ref={field} aria-labelledby={labelledBy} aria-invalid={bad} aria-describedby={bad ? errorId : undefined} value={value} maxLength={MAX} autoComplete="given-name" enterKeyHint="next" onChange={(e) => type(e.target.value)} className="relative h-20 w-full rounded-3xl bg-transparent px-6 text-3xl font-extrabold text-ink caret-road" />
        <div aria-hidden className="pointer-events-none absolute inset-0">{letters.map((l) => <b key={l.id} className="letter-up absolute top-1 grid size-11 place-items-center rounded-2xl bg-sun text-2xl text-ink" style={{ insetInlineStart: l.x, "--lean": `${(l.id % 3) * 14 - 14}deg` } as React.CSSProperties}>{l.ch}</b>)}</div>
    </div>
  );
}
