import { Traveller } from "@/components/Journey";
import { useLang } from "@/components/Lang";
import type { Match, Student } from "@/lib/types";

/** Colours for the drawings: background, then car or backpack. A student always gets the same ones. */
const LOOKS = [["#45337d", "#c6f135"], ["#ded3fb", "#6a3fd1"], ["#2f2356", "#a98bff"], ["#c6f135", "#6a3fd1"], ["#6a3fd1", "#ffffff"]];
const look = (s: Student) => LOOKS[(Number(s.id.replace(/\D/g, "")) || 0) % LOOKS.length];

/** A drawing, never a photo, because demo students must not look like real people. It shows who has a car. */
export function Portrait({ student, className = "" }: { student: Student; className?: string }) {
  const [tile, paint] = look(student);
  const driver = student.role === "driver";
  return (
    <svg viewBox="0 0 80 80" aria-hidden className={`shrink-0 rounded-2xl ltr:-scale-x-100 ${className}`} style={{ background: tile }}>
      <rect y="64" width="80" height="16" fill="#17102e" />
      <path d="M4 72H76" stroke="#6b5aa3" strokeWidth="2" strokeDasharray="9 7" />
      <g transform={driver ? "translate(39 71) scale(.68)" : "translate(39 70) scale(.88)"}><Traveller role={student.role} gender={student.gender} paint={paint} mirrored /></g>
    </svg>
  );
}

/** Where the three best matches stand, in a 400 wide picture. The best one is next to the campus. */
const SPOTS = [138, 238, 338];
/** The best match has the lime car, like the lime sign above it. */
const SCENE = ["#c6f135", "#a98bff", "#ffffff"];

/** The best matches on the road to the campus. The cards below say the same, so screen readers skip it. */
export function MatchScene({ matches, children }: { matches: Match[]; children: React.ReactNode }) {
  const { lang } = useLang();
  const best = matches.slice(0, 3);
  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-ink text-white md:flex md:items-end md:justify-between">
      <div className="relative z-10 p-5 pb-0 md:max-w-[45%] md:self-start md:p-7 lg:p-9">{children}</div>
      <div aria-hidden className="relative md:w-[55%] md:max-w-[36rem] md:shrink-0">
        <svg viewBox="0 0 400 170" className="block w-full overflow-visible ltr:-scale-x-100">
          <circle cx="372" cy="24" r="16" fill="var(--color-sun)" />
          <path d="M-900 150V112Q-760 60 -600 98T-300 82T-80 100T110 74T300 92T460 72T700 98T1300 84V150Z" fill="#342660" />
          <path d="M-900 150V128Q-740 96 -560 122T-240 112T-40 126T160 108T360 124T560 106T1300 120V150Z" fill="#45337d" />
          <path d="M8 85L46 61L84 85Z" fill="var(--color-mint)" /><rect x="13" y="85" width="66" height="61" fill="#fff" />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={19 + (i % 3) * 20} y={93 + Math.floor(i / 3) * 20} width="13" height="13" rx="3" fill={i < 3 ? "var(--color-road)" : "#ddd3f5"} />)}
          <rect x="60" y="127" width="13" height="19" rx="3" fill="var(--color-ink)" />
          <path d="M46 61V39" stroke="#fff" strokeWidth="3" /><path className="flag" d="M46 39H66L60 45L66 52H46Z" fill="var(--color-sun)" />
          <rect x="-900" y="144" width="2200" height="60" fill="#17102e" />
          <path d="M1300 158H-900" stroke="#6b5aa3" strokeWidth="3" strokeDasharray="16 14" />
          {best.map((m, i) => <g key={m.student.id} transform={`translate(${SPOTS[i]} 152)`}><g className="land" style={{ animationDelay: `${i * 0.12}s` }}><g transform={`scale(${m.student.role === "driver" ? 0.84 : 1})`}><Traveller role={m.student.role} gender={m.student.gender} paint={SCENE[i]} mirrored /></g></g></g>)}
        </svg>
        {best.map((m, i) => (
          <span key={m.student.id} className={`rise absolute bottom-[53%] -translate-x-1/2 whitespace-nowrap rounded-xl px-2.5 py-0.5 text-xs font-bold text-ink shadow-lg shadow-black/30 sm:text-sm ${i ? "bg-white" : "bg-sun"}`} style={{ left: `${lang === "en" ? 100 - SPOTS[i] / 4 : SPOTS[i] / 4}%` }}>{m.student.name} <bdi dir="ltr" className="max-[359px]:hidden">{m.percent}%</bdi></span>
        ))}
      </div>
    </section>
  );
}
