"use client";
import type { LucideIcon } from "lucide-react";
import { AinIcon } from "@/components/Ain";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/Lang";
import { tr } from "@/lib/lang";

export type WheelCard = { I: LucideIcon | typeof AinIcon; t: string; d: string; a: string; href: string };
/** A shorter move is a tap. */
const TAP_PX = 6;
const FAR_PX = 40;
/** A quick flick counts even when it is short. Speed is in pixels per millisecond. */
const FLICK_PX = 12, FLICK_SPEED = 0.2;

/** One card in front and one behind it on each side. The cards go round, so the last one leads to the first. */
export function CardWheel({ cards }: { cards: WheelCard[] }) {
  const { lang } = useLang();
  const n = cards.length;
  // The place keeps counting past the last card. While a finger moves the cards, it is between two whole numbers.
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; from: number; step: number; moved: number; id: number; t: number; speed: number } | null>(null);
  const dragged = useRef(false);
  /** Arabic goes to the left, English to the right. */
  const side = lang === "en" ? 1 : -1;
  const now = ((Math.round(at) % n) + n) % n;
  const away = (i: number) => ((((i - at + n / 2) % n) + n) % n) - n / 2;
  const goTo = (i: number) => setAt((p) => { const r = Math.round(p); return r + ((((i - r + n / 2) % n) + n) % n) - n / 2; });

  const down = (e: React.PointerEvent) => {
    dragged.current = false;
    if (e.button !== 0 || !e.isPrimary) return;
    drag.current = { x: e.clientX, from: Math.round(at), step: list.current!.firstElementChild!.clientWidth * 0.75, moved: 0, id: e.pointerId, t: e.timeStamp, speed: 0 };
  };
  const move = (e: React.PointerEvent) => {
    const g = drag.current;
    if (!g || g.id !== e.pointerId) return;
    const moved = e.clientX - g.x, ms = e.timeStamp - g.t;
    if (ms > 0) { g.speed = 0.4 * g.speed + (0.6 * (moved - g.moved)) / ms; g.t = e.timeStamp; }
    g.moved = moved;
    if (!dragged.current) {
      if (Math.abs(g.moved) < TAP_PX) return;
      dragged.current = true;
      setHeld(true);
      list.current!.setPointerCapture(e.pointerId);
    }
    setAt(g.from - side * Math.max(-1.4, Math.min(1.4, g.moved / g.step)));
  };
  const up = (e: React.PointerEvent) => {
    const g = drag.current;
    drag.current = null;
    if (!g || !dragged.current) return;
    setHeld(false);
    // A finger that stopped before it let go is not a flick.
    const flick = Math.abs(g.moved) > FLICK_PX && Math.abs(g.speed) > FLICK_SPEED && e.timeStamp - g.t < 80 && Math.sign(g.speed) === Math.sign(g.moved);
    setAt(flick || Math.abs(g.moved) > FAR_PX ? g.from - side * Math.sign(g.moved) : g.from);
  };
  // Two fingers on a touchpad. One swipe moves one card, and the push that fades out after it is ignored.
  useEffect(() => {
    const el = list.current!;
    let sum = 0, last = 0, turned = 0, low = 0;
    const wheel = (e: WheelEvent) => {
      const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return;
      // Also stops the browser from going back a page.
      e.preventDefault();
      const size = Math.abs(dx);
      if (e.timeStamp - last > 160) { sum = 0; turned = 0; }
      last = e.timeStamp;
      if (turned) {
        low = Math.min(low, size);
        // The push grows again, so this is a new swipe.
        if (e.timeStamp - turned < 350 || size < low * 2 + 8) return;
        turned = 0; sum = 0;
      }
      sum += dx;
      if (Math.abs(sum) < 24) return;
      const way = side * Math.sign(sum);
      turned = e.timeStamp; low = size;
      setAt((p) => Math.round(p) + way);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [side]);
  const key = (e: React.KeyboardEvent) => {
    const turn = e.key === "ArrowRight" ? side : e.key === "ArrowLeft" ? -side : 0;
    if (!turn) return;
    e.preventDefault();
    const next = (now + turn + n) % n;
    goTo(next);
    const box = e.currentTarget as HTMLElement;
    const onCard = list.current!.contains(document.activeElement);
    box.querySelectorAll<HTMLElement>(onCard ? "li a" : "[data-dot]")[next].focus({ preventScroll: true });
  };

  return (
    <div role="group" aria-label={tr("شو بتعمل عطريقك؟ اكبس الأسهم للتنقل", "What the app does. Use the arrow keys to move")} onKeyDown={key}>
      <ul ref={list} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onClickCapture={(e) => { if (dragged.current) { e.preventDefault(); e.stopPropagation(); dragged.current = false; } }}
        className={`wheel grid touch-pan-y select-none justify-center overflow-x-clip py-7 ${held ? "wheel-held cursor-grabbing" : "cursor-grab"}`}>
        {cards.map(({ I, t, d, a, href }, i) => {
          const x = away(i), far = Math.abs(x), front = i === now;
          const style = {
            transform: `translateX(${side * Math.sign(x) * (Math.min(far, 1) * 75 + Math.max(0, far - 1) * 8)}%) scale(${1 - Math.min(far, 2) * 0.15})`,
            opacity: Math.max(0, Math.min(1, 2 - far)), zIndex: 10 - Math.round(far * 2), visibility: far >= 2 ? "hidden" : "visible",
          } as const;
          return (
            <li key={href} aria-hidden={!front} style={style} className="col-start-1 row-start-1 w-[min(76vw,22rem)] sm:w-[25rem] lg:w-[30rem]">
              <Link href={href} draggable={false} tabIndex={front ? undefined : -1} onClick={(e) => { if (!front) { e.preventDefault(); goTo(i); } }}
                className={`relative flex h-full flex-col overflow-hidden rounded-3xl border bg-white p-6 transition-[border-color,box-shadow] duration-300 lg:p-10 ${front ? "border-road shadow-xl shadow-road/20" : "border-mint/60"}`}>
                <I size={34} strokeWidth={1.75} className="text-road" />
                <h3 className="mt-4 text-xl font-extrabold lg:text-2xl">{t}</h3><p className="mt-1 text-muted lg:text-lg">{d}</p>
                <span className="mt-auto pt-5 font-bold text-road underline underline-offset-4">{a}</span>
                <i aria-hidden className="absolute inset-0 bg-[#dccffa] transition-opacity duration-300" style={{ opacity: Math.min(far, 1) * 0.62 }} />
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="flex justify-center">{cards.map((c, i) => (
        <button key={c.href} type="button" data-dot aria-label={c.t} aria-current={i === now || undefined} onClick={() => goTo(i)} className="grid size-11 place-items-center">
          <i aria-hidden className={`h-2.5 rounded-full transition-all duration-300 ${i === now ? "w-7 bg-road" : "w-2.5 bg-[#8a7bb8]"}`} />
        </button>
      ))}</div>
    </div>
  );
}
