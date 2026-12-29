"use client";
import { tr } from "@/lib/lang";
import { useEffect, useRef, useState } from "react";
import type { AmmanScene } from "@/components/ammanScene";
import { clockInAmman, moodAt, type Mood } from "@/lib/amman";

/** The flag by its official shape: 1 by 2, a red triangle to the middle, and a white star with seven points. */
function paintFlag(h: number) {
  const c = document.createElement("canvas");
  const w = h * 2;
  c.width = w; c.height = h;
  const x = c.getContext("2d")!;
  ["#000000", "#ffffff", "#007a3d"].forEach((color, i) => { x.fillStyle = color; x.fillRect(0, (h / 3) * i, w, h / 3 + 1); });
  x.fillStyle = "#ce1126";
  x.beginPath(); x.moveTo(0, 0); x.lineTo(h, h / 2); x.lineTo(0, h); x.fill();
  x.fillStyle = "#fff";
  x.beginPath();
  for (let i = 0; i < 14; i++) {
    const r = (h / 14) * (i % 2 ? 0.45 : 1), a = (i * Math.PI) / 7 - Math.PI / 2;
    x.lineTo(h * 0.309 + r * Math.cos(a), h / 2 + r * Math.sin(a));
  }
  x.fill();
  return c;
}

/** The flag as moving cloth: thin columns that ride a wave, with light and shade on the folds. A tap brings wind. */
function Flag() {
  const ref = useRef<HTMLCanvasElement>(null);
  const wind = useRef(0);
  useEffect(() => {
    const c = ref.current!, x = c.getContext("2d")!;
    const H = 240, W = H * 2, PAD = 60;
    c.width = W; c.height = H + PAD * 2;
    const flat = paintFlag(H);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let id = 0, seen = false, phase = 0, last = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(50, now - last); last = now;
      wind.current *= Math.exp(-dt / 1100);
      phase += (dt / 1000) * (3.4 + wind.current * 5);
      const size = 15 + wind.current * 17;
      x.clearRect(0, 0, c.width, c.height);
      for (let i = 0; i < W; i += 2) {
        const u = i / W, a = u * 8.5 - phase, b = u * 15 - phase * 1.6;
        const hold = Math.pow(u, 0.7); // The side at the pole does not move.
        const y = PAD + hold * size * (Math.sin(a) + 0.3 * Math.sin(b));
        x.drawImage(flat, i, 0, 2, H, i, y, 2.6, H);
        const fold = hold * (Math.cos(a) + 0.35 * Math.cos(b));
        x.fillStyle = fold > 0 ? `rgb(0 0 0 / ${fold * 0.26})` : `rgb(255 255 255 / ${-fold * 0.2})`;
        x.fillRect(i, y, 2, H);
      }
    };
    draw(last);
    if (still) return;
    const loop = (now: number) => { draw(now); id = requestAnimationFrame(loop); };
    const watch = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === seen) return;
      seen = e.isIntersecting;
      cancelAnimationFrame(id);
      if (seen) { last = performance.now(); id = requestAnimationFrame(loop); }
    });
    watch.observe(c);
    return () => { cancelAnimationFrame(id); watch.disconnect(); };
  }, []);
  return (
    <button type="button" aria-label={tr("علم الأردن، اكبس عشان يقوى الهوا", "Flag of Jordan. Press for more wind")} onClick={() => { wind.current = 1; }} onPointerEnter={() => { wind.current = Math.max(wind.current, 0.5); }} className="block w-full cursor-pointer">
      <canvas ref={ref} className="block w-full" />
    </button>
  );
}

const MOODS = (): [Mood, string][] => [["day", tr("نهار", "Day")], ["dusk", tr("غروب", "Sunset")], ["night", tr("ليل", "Night")]];

/** The flag over Amman, in the light of the real hour there. Devices without 3D get the flag alone. */
export function JordanScene() {
  const frame = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<AmmanScene | null>(null);
  const [state, setState] = useState<"wait" | "on" | "flat">("wait");
  const [mood, setMood] = useState<Mood>("dusk");
  const [clock, setClock] = useState("");
  const wanted = useRef<Mood>("dusk");

  useEffect(() => {
    const real = moodAt(new Date());
    wanted.current = real; setMood(real);
    const tick = () => setClock(clockInAmman(new Date()));
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const box = frame.current!, c = canvas.current!;
    let dead = false, asked = false, seen = false;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wake = () => scene.current?.run(seen && !document.hidden);
    const load = async () => {
      try {
        const { createAmman } = await import("@/components/ammanScene");
        if (dead) return;
        scene.current = createAmman(c, wanted.current, still);
        setState("on"); wake();
      } catch { if (!dead) setState("flat"); }
    };
    // Load a little before it is needed, and rest when it is off screen.
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting && !asked) { asked = true; load(); } }, { rootMargin: "500px" });
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); });
    const size = new ResizeObserver(() => scene.current?.size());
    const lost = (e: Event) => { e.preventDefault(); scene.current?.dispose(); scene.current = null; setState("flat"); };
    near.observe(box); view.observe(box); size.observe(box);
    document.addEventListener("visibilitychange", wake);
    c.addEventListener("webglcontextlost", lost);
    return () => {
      dead = true;
      near.disconnect(); view.disconnect(); size.disconnect();
      document.removeEventListener("visibilitychange", wake);
      c.removeEventListener("webglcontextlost", lost);
      scene.current?.dispose(); scene.current = null;
    };
  }, []);

  const pick = (m: Mood) => { wanted.current = m; setMood(m); scene.current?.mood(m); };
  return (
    <section ref={frame} aria-label={tr("علم الأردن فوق عمّان", "The flag of Jordan over Amman")} className="relative h-[clamp(36rem,88svh,60rem)] w-full overflow-hidden bg-gradient-to-b from-[#2c2466] via-[#b3548f] to-[#ffab5e] text-white"
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); scene.current?.lean(((e.clientX - r.left) / r.width) * 2 - 1); }} onPointerLeave={() => scene.current?.lean(0)}>
      {state === "flat" ? <div className="mx-auto max-w-md px-8 pt-16"><Flag /></div>
        : <button type="button" onClick={() => scene.current?.gust()} aria-label={tr("علم الأردن فوق عمّان، اكبس عشان يقوى الهوا", "The flag of Jordan over Amman. Press for more wind")} className="absolute inset-0 cursor-pointer"><canvas ref={canvas} className={`block size-full transition-opacity duration-1000 ${state === "on" ? "opacity-100" : "opacity-0"}`} /></button>}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-3 bg-gradient-to-t from-ink via-ink/70 to-transparent px-5 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-24 sm:flex-row sm:items-end sm:justify-between sm:px-8 lg:pb-8">
        <div><p className="text-2xl font-extrabold lg:text-4xl">{tr("من عمّان، وعلى طريق وحدة.", "From Amman, on one road.")}</p><p className="mt-1 min-h-6 whitespace-nowrap text-white/85">{clock && tr(`الساعة هلأ بعمّان ${clock}`, `It's ${clock} in Amman now`)}</p></div>
        {state !== "flat" && <div role="group" aria-label={tr("وقت المشهد", "Time of day in the scene")} className="pointer-events-auto flex gap-1 self-start rounded-2xl bg-ink/70 p-1 sm:self-auto">{MOODS().map(([m, label]) => <button key={m} type="button" aria-pressed={mood === m} onClick={() => pick(m)} className={`min-h-11 min-w-16 rounded-xl px-3 font-bold transition ${mood === m ? "bg-sun text-ink" : "text-white hover:bg-white/10"}`}>{label}</button>)}</div>}
      </div>
    </section>
  );
}
