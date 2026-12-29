import { AinFigure } from "@/components/Ain";
import { useLang } from "@/components/Lang";
import type { Gender, Role } from "@/lib/types";

/** The yellow of the taxi, as in public/ain/taxi.svg. */
export const TAXI = "#ffd166";
const Wheel = ({ x, turn }: { x: number; turn: number }) => (
  <g transform={`translate(${x} -10)`}><g style={{ transform: `rotate(${turn}deg)`, transition: "transform 0.9s cubic-bezier(.5,0,.2,1)" }}>
    <circle r="9" fill="var(--color-ink)" stroke="#fff" strokeWidth="4" /><path d="M-6 0H6M0-6V6" stroke="var(--color-mint)" strokeWidth="2" />
  </g></g>
);

type Look = { role?: Role; gender?: Gender; cap?: boolean; turn?: number; /** The colour of the car or the backpack. */ paint?: string; taxi?: boolean;
  /** The picture around it is a mirror image in English. A letter must not be. */ mirrored?: boolean };
/** Ain on the road, with a car or a backpack. The car faces left, towards the campus. */
export function Traveller({ role, gender, cap, turn = 0, paint = "var(--color-sun)", taxi, mirrored }: Look) {
  const girl = gender === "f", way = mirrored ? "ltr:-scale-x-100" : undefined;
  if (role === "driver") return (
    <g><g className="idle">
      <g transform="translate(5 1)"><g className={way}><AinFigure girl={girl} cap={cap} sitting /></g></g>
      <path d="M-29-28L-19-46" stroke="var(--color-mint)" strokeWidth="3.5" strokeLinecap="round" />
      <path className="car" d="M-47-10Q-50-28-34-30Q-28-31-24-28H40Q50-28 49-18L48-10Q48-7 45-7H-44Q-47-7-47-10Z" fill={taxi ? TAXI : paint} stroke="var(--color-ink)" strokeWidth="1.5" />
      <path d="M-20-21H-1" stroke="var(--color-ink)" strokeWidth="1.6" strokeLinecap="round" opacity=".45" />
      {taxi && <g transform="translate(6 -18)"><g className={way}><rect x="-15" y="-7" width="30" height="13" rx="3" fill="var(--color-ink)" /><text y="3.2" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={TAXI} direction="ltr">TAXI</text></g></g>}
      <circle cx="-44" cy="-21" r="3.5" fill="#fff" stroke="var(--color-ink)" strokeWidth="1" />
    </g><Wheel x={-26} turn={turn} /><Wheel x={28} turn={turn} /></g>
  );
  return <g className="idle"><g className={way}><AinFigure girl={girl} cap={cap} bag={role === "rider" ? (paint === "var(--color-sun)" ? "var(--color-mint)" : paint) : undefined} /></g></g>;
}

/** The road to the campus. It is also the progress bar: each answer moves the student closer. */
export function Journey({ step, steps, name, role, gender, area, letters = 0 }: { step: number; steps: number; name?: string; role?: Role; gender?: Gender; area?: string; /** Letters typed so far. Ain hops one step for each. */ letters?: number }) {
  // The road runs in the reading direction, so English shows its mirror image.
  const { lang } = useLang();
  const t = (step + Math.min(letters, 9) * 0.09) / steps;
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
        <g style={{ transform: `translate(${x}px, 170px)`, transition: move }}><g key={`${role}${gender}`} className="land"><g key={letters} className={letters ? "key-hop" : undefined}><Traveller role={role} gender={gender} turn={t * -1400} mirrored /></g></g></g>
      </svg>
      {name && <span className="pop absolute top-[31%] max-w-28 -translate-x-1/2 truncate rounded-xl bg-white px-3 py-0.5 text-sm font-bold text-ink" style={{ left: `${lang === "en" ? 100 - x / 4 : x / 4}%`, transition: "left 0.9s cubic-bezier(.5,0,.2,1)" }}>{name}</span>}
      {area && step > 2 && <span className="rise absolute bottom-[14%] start-[3%] grid justify-items-center"><b className="rounded-lg bg-road px-2 py-0.5 text-xs text-white">{area}</b><i className="h-6 w-1 bg-white" /></span>}
    </div>
  );
}
