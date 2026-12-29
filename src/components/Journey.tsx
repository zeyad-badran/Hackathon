import { useLang } from "@/components/Lang";
import type { Role } from "@/lib/types";

const PIN = "M0 0C-8.7-17.4-29-35.7-29-56A29 29 0 1 1 29-56C29-35.7 8.7-17.4 0 0Z";
const Eyes = ({ y, gap, r }: { y: number; gap: number; r: number }) => (
  <g className="blink" fill="var(--color-ink)" style={{ transformOrigin: `0 ${y}px` }}><circle cx={-gap - r} cy={y} r={r} /><circle cx={gap - r} cy={y} r={r} /></g>
);
const Wheel = ({ x, turn }: { x: number; turn: number }) => (
  <g transform={`translate(${x} -10)`}><g style={{ transform: `rotate(${turn}deg)`, transition: "transform 0.9s cubic-bezier(.5,0,.2,1)" }}>
    <circle r="9" fill="var(--color-ink)" stroke="#fff" strokeWidth="4" /><path d="M-6 0H6M0-6V6" stroke="var(--color-mint)" strokeWidth="2" />
  </g></g>
);

/** The student on the road: a pin like the one in the logo, with a car or a backpack. It faces left, towards the campus. */
export function Traveller({ role, cap, turn = 0 }: { role?: Role; cap?: boolean; turn?: number }) {
  if (role === "driver") return (
    <g><g className="idle">
      <path className="car" d="M-46-10Q-48-30-30-33L-20-51Q-17-57-9-57H16Q23-57 28-50L38-34Q50-31 49-18L48-10Z" fill="var(--color-sun)" />
      <path d="M-22-34L-13-48Q-12-50-9-50H3V-34ZM8-34V-50H15Q19-50 21-47L30-34Z" fill="var(--color-ink)" />
      <g transform="translate(-5 0)"><circle cy="-39" r="8" fill="#fff" /><Eyes y={-40} gap={3} r={1.6} /></g>
      <circle cx="-43" cy="-22" r="3.5" fill="#fff" />
    </g><Wheel x={-26} turn={turn} /><Wheel x={28} turn={turn} /></g>
  );
  return (
    <g className="idle"><g transform="scale(.72)">
      {role === "rider" && <rect x="16" y="-74" width="24" height="38" rx="9" fill="var(--color-mint)" />}
      <path d={PIN} fill="#fff" stroke="var(--color-ink)" strokeWidth="2" />
      <Eyes y={-58} gap={9} r={4.2} />
      {role === "rider" && <path d="M14-80Q24-62 17-36" fill="none" stroke="var(--color-road)" strokeWidth="5" strokeLinecap="round" />}
      {cap && <><path d="M0-102L36-88L0-74L-36-88Z" fill="var(--color-road)" /><path d="M-26-86V-70" stroke="var(--color-road)" strokeWidth="4" strokeLinecap="round" /></>}
    </g></g>
  );
}

/** The road to the campus. It is also the progress bar: each answer moves the student closer. */
export function Journey({ step, steps, name, role, area }: { step: number; steps: number; name?: string; role?: Role; area?: string }) {
  // The road runs in the reading direction, so English shows its mirror image.
  const { lang } = useLang();
  const t = step / steps;
  const x = 335 - t * 235;
  const move = "transform 0.9s cubic-bezier(.5,0,.2,1)";
  return (
    <div className="relative overflow-hidden" aria-hidden>
      <svg viewBox="0 0 400 190" className="block w-full ltr:-scale-x-100">
        <circle cx="305" cy="0" r="24" fill="var(--color-sun)" style={{ transform: `translateY(${120 - t * 75}px)`, transition: move }} />
        <path d="M-60 165V120Q0 70 80 108T230 96T380 88T520 120V165Z" fill="#342660" style={{ transform: `translateX(${t * 22}px)`, transition: move }} />
        <path d="M-90 165V140Q-20 104 70 138T250 126T420 132T540 140V165Z" fill="#45337d" style={{ transform: `translateX(${t * 48}px)`, transition: move }} />
        <g>
          <path d="M8 100L46 76L84 100Z" fill="var(--color-mint)" /><rect x="13" y="100" width="66" height="65" fill="#fff" />
          {Array.from({ length: steps }, (_, i) => <rect key={i} x={19 + (i % 3) * 20} y={108 + Math.floor(i / 3) * 20} width="13" height="13" rx="3" style={{ fill: i < step ? "var(--color-road)" : "#ddd3f5", transition: "fill 0.5s 0.5s" }} />)}
          <rect x="60" y="146" width="13" height="19" rx="3" fill="var(--color-ink)" />
          <path d="M46 76V54" stroke="#fff" strokeWidth="3" /><path className="flag" d="M46 54H66L60 60L66 67H46Z" fill="var(--color-sun)" />
        </g>
        <rect y="163" width="400" height="27" fill="#17102e" />
        <path d="M400 177H0" stroke="#6b5aa3" strokeWidth="3" strokeDasharray="16 14" style={{ strokeDashoffset: t * -300, transition: "stroke-dashoffset 0.9s cubic-bezier(.5,0,.2,1)" }} />
        <g style={{ transform: `translate(${x}px, 170px)`, transition: move }}><g key={role} className="land"><Traveller role={role} turn={t * -1400} /></g></g>
      </svg>
      {name && <span className="pop absolute top-[34%] max-w-28 -translate-x-1/2 truncate rounded-xl bg-white px-3 py-0.5 text-sm font-bold text-ink" style={{ left: `${lang === "en" ? 100 - x / 4 : x / 4}%`, transition: "left 0.9s cubic-bezier(.5,0,.2,1)" }}>{name}</span>}
      {area && step > 2 && <span className="rise absolute bottom-[14%] start-[3%] grid justify-items-center"><b className="rounded-lg bg-road px-2 py-0.5 text-xs text-white">{area}</b><i className="h-6 w-1 bg-white" /></span>}
    </div>
  );
}
