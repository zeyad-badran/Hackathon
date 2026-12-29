"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Ain, AinFigure } from "@/components/Ain";
import { Traveller } from "@/components/Journey";
import { Btn, Card } from "@/components/ui";
import { AREAS } from "@/lib/areas";
import { jd, MAX_TAXI, sharedTaxi } from "@/lib/fare";
import { tr } from "@/lib/lang";
import { ROUTES } from "@/lib/routes";
import { by, type AreaId, type Gender } from "@/lib/types";

const RideMap = dynamic(() => import("@/components/RideMap"), { ssr: false, loading: () => <div className="grid h-full place-items-center"><Ain pose="loading" size={150} /></div> });

export type Rider = { name: string; gender: Gender; me?: boolean };
/** How long each part lasts on screen. */
const TO_STOP_MS = 4200, GET_IN_MS = 2200, TO_CAMPUS_MS = 13000;
/** If the map is not ready by then, a simple drawing takes its place. */
const MAP_WAIT_MS = 12000;

/**
 * A simulated taxi: it picks the students up one after the other at public points of their area, then goes on to the campus.
 * Steps: -1 waits for the map, then "drive" and "get in" for each student, then the road to the campus, then the end.
 */
export function TaxiRide({ area, crew, fare, settle, onClose }: { area: AreaId; crew: Rider[]; fare: number; /** Who gives how much to whom. */ settle: string; onClose: () => void }) {
  const [step, setStep] = useState(-1);
  const [flat, setFlat] = useState(false);
  const n = crew.length, km = ROUTES[area].km;
  const ride = 2 * n, end = ride + 1;
  const now = Math.floor(step / 2);
  const inside = step < 0 ? 0 : Math.min(n, Math.floor((step + 1) / 2));
  const driving = step >= 0 && step < ride && step % 2 === 0;
  // Stops are close together: at most 1.2 km apart on a long road.
  const gap = Math.min(0.12, 1.2 / km), at = (i: number) => gap * (i + 1);
  const start = () => setStep((s) => (s < 0 ? 0 : s));

  useEffect(() => {
    if (step === end) return;
    const id = setTimeout(() => { if (step < 0) { setFlat(true); setStep(0); } else setStep(step + 1); }, step < 0 ? MAP_WAIT_MS : step === ride ? TO_CAMPUS_MS + 300 : driving ? TO_STOP_MS + 200 : GET_IN_MS);
    return () => clearTimeout(id);
  }, [step, end, ride, driving]);

  const leg = step < 0 ? { from: 0, to: 0, ms: 0 }
    : step === end ? { from: 1, to: 1, ms: 0 }
    : step === ride ? { from: at(n - 1), to: 1, ms: TO_CAMPUS_MS }
    : driving ? { from: now ? at(now - 1) : 0, to: at(now), ms: TO_STOP_MS } : { from: at(now), to: at(now), ms: 0 };
  const who = crew[Math.min(Math.max(now, 0), n - 1)];
  const label = step < 0 ? tr("عم نجهّز التكسي...", "Getting the taxi ready...")
    : step === end ? (n > 1 ? tr("وصلتوا الجامعة", "You all arrived") : tr("وصلت الجامعة", "You arrived"))
    : step === ride ? (n > 1 ? tr("الكل طلع، وكمّلنا على الجامعة", "Everyone is in. On to the campus") : tr("بالطريق على الجامعة", "On the way to the campus"))
    : driving ? (who.me ? tr("التكسي بالطريق إلك", "The taxi is coming to you") : tr(`رايحين ناخد ${who.name}`, `Going to pick up ${who.name}`))
    : who.me ? tr("طلعت بالتكسي", "You got in") : tr(`${who.name} ${by(who, "طلع", "طلعت")} كمان`, `${who.name} got in`);
  const each = sharedTaxi(fare, Math.max(inside, 1)).each;

  return (
    <div className="grid gap-3">
      <section className="relative -mx-4 h-[52dvh] min-h-80 overflow-hidden bg-ink text-white lg:mx-0 lg:h-[56dvh] lg:rounded-3xl">
        {flat ? <Drawing leg={leg} crew={crew} at={at} inside={inside} />
          : <RideMap area={area} leg={leg} follow={step >= 0 && step !== end} stops={crew.map((c, i) => ({ at: at(i), label: c.me ? tr("إنت", "You") : c.name, in: i < inside }))} onReady={start} onFail={() => { setFlat(true); start(); }} />}
        <div className="pointer-events-none absolute start-3 top-3 flex max-w-[80%] items-center gap-2 rounded-2xl bg-white py-1.5 pe-4 ps-2 text-ink shadow-lg">
          <Ain pose={step === end ? "done" : "taxi"} size={56} />
          <div><p aria-live="polite" className="text-lg font-extrabold leading-7">{label}</p><p className="text-sm text-muted">{tr(`من ${AREAS[area].name}، محاكاة`, `From ${AREAS[area].name}, simulation`)}</p></div>
        </div>
      </section>

      <Card>
        <div className="flex items-center justify-between gap-3">
          <div><b>{inside > 1 ? tr("حصة كل واحد هلأ", "Each share now") : tr("الأجرة لحالك", "The fare alone")}</b><p className="text-sm text-muted">{inside > 1 ? tr(`${jd(fare)} ÷ ${inside}`, `${jd(fare)} ÷ ${inside}`) : tr("ما حدا بقسمها معك لسا", "Nobody splits it with you yet")}</p></div>
          <b key={inside > 1 ? inside : 1} data-testid="share" className="pop text-4xl font-extrabold text-road">{jd(each)}</b>
        </div>
        <ul className="mt-4 grid grid-cols-4 gap-2" aria-label={tr("مين بالتكسي", "Who is in the taxi")}>
          {Array.from({ length: MAX_TAXI }, (_, i) => { const c = crew[i], on = i < inside; return (
            <li key={i} className={`grid justify-items-center rounded-2xl border-2 pt-2 pb-1.5 text-center text-sm font-bold ${on ? "border-transparent bg-[#fff0c9]" : "border-dashed border-line text-muted"}`}>
              <svg viewBox="-34 -66 68 68" aria-hidden className={`w-14 ${on ? "" : "opacity-15"}`}>{c ? <g className={on ? "land" : undefined}><AinFigure girl={c.gender === "f"} /></g> : <circle cy="-30" r="16" fill="var(--color-mint)" />}</svg>
              <span className="w-full truncate px-1">{c ? (c.me ? tr("إنت", "You") : c.name) : tr("فاضي", "Empty")}</span>{c && !on && <span className="sr-only">{tr("لسا ما طلع", "Not in yet")}</span>}
            </li>
          ); })}
        </ul>
      </Card>

      {step === end && <Card className="rise flex items-center gap-3"><div className="grow"><b className="text-lg">{tr("الدفع", "Payment")}</b><p className="mt-1">{settle}</p><p className="mt-1 text-sm text-muted">{tr("السعر تقديري، والتطبيق ما بيلمس المصاري.", "The price is an estimate, and the app never handles the money.")}</p></div><Ain pose="pay" size={96} /></Card>}
      <p className="text-sm text-muted">{tr("التكسي بوقف بنقطة عامة قريبة من كل واحد، مش عند باب البيت.", "The taxi stops at a public point near each student, not at their door.")}</p>
      <div className="grid gap-2 sm:grid-cols-2">{step === end && <Btn onClick={() => setStep(0)}>{tr("عيد المشوار", "Play it again")}</Btn>}<Btn kind="soft" onClick={onClose}>{tr("ارجع للتفاصيل", "Back to the details")}</Btn></div>
    </div>
  );
}

/** For phones that cannot show the 3D map. */
function Drawing({ leg, crew, at, inside }: { leg: { to: number; ms: number }; crew: Rider[]; at: (i: number) => number; inside: number }) {
  // The first stops get more room than on the real road, so the students do not cover each other.
  const last = at(crew.length - 1), x = (f: number) => (f <= last ? 370 - (f / last) * 240 : 130 - ((f - last) / (1 - last)) * 80);
  return (
    <div className="grid h-full place-items-end">
      <svg viewBox="0 0 400 200" className="w-full ltr:-scale-x-100" aria-hidden>
        <rect x="10" y="80" width="60" height="70" fill="#fff" /><path d="M4 80L40 56L76 80Z" fill="var(--color-mint)" />
        <rect y="148" width="400" height="60" fill="#17102e" /><path d="M400 172H0" stroke="#6b5aa3" strokeWidth="3" strokeDasharray="16 14" />
        {crew.map((c, i) => i >= inside && <g key={i} transform={`translate(${x(at(i)) - 30} 148) scale(.75)`}><Traveller role="rider" gender={c.gender} mirrored /></g>)}
        <g style={{ transform: `translate(${x(leg.to)}px, 172px)`, transition: `transform ${leg.ms}ms ease-in-out` }}><Traveller role="driver" taxi mirrored /></g>
      </svg>
    </div>
  );
}
