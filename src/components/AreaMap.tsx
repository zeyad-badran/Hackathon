import { tr } from "@/lib/lang";
import { AREAS, AREA_IDS } from "@/lib/areas";
import type { AreaId } from "@/lib/types";

/** Where each area sits around the campus, in percent. It follows the real directions, not the real distances. */
const SPOT: Record<AreaId, [number, number]> = {
  abunseir: [21, 9], shafa: [73, 9], zarqa: [86, 34], sweileh: [14, 40], jubeiha: [36, 60], rashid: [25, 85], tabarbour: [77, 60], hashmi: [70, 85],
};
const CAMPUS: [number, number] = [54, 33];
const road = ([x, y]: [number, number]) => `M${x} ${y}Q${CAMPUS[0]} ${(y + CAMPUS[1]) / 2 + (y > CAMPUS[1] ? 8 : -8)} ${CAMPUS[0]} ${CAMPUS[1]}`;

export function AreaMap({ value, onPick }: { value?: AreaId; onPick: (a: AreaId) => void }) {
  const near = value ? AREAS[value].near : [];
  return (
    <div>
      <div className="relative isolate h-80">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" fill="none" strokeLinecap="round" aria-hidden>
          {AREA_IDS.map((a) => <path key={a} d={road(SPOT[a])} stroke="#4b3a86" strokeWidth="6" vectorEffect="non-scaling-stroke" />)}
          {near.map((a) => <path key={a} d={road(SPOT[a])} stroke="var(--color-mint)" strokeWidth="6" vectorEffect="non-scaling-stroke" />)}
          {value && <path key={value} className="route" d={road(SPOT[value])} stroke="var(--color-sun)" strokeWidth="9" vectorEffect="non-scaling-stroke" />}
        </svg>
        <span className="absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl bg-white px-3 py-1.5 text-sm font-extrabold text-ink" style={{ left: `${CAMPUS[0]}%`, top: `${CAMPUS[1]}%` }}>{tr("الجامعة", "Campus")}</span>
        {AREA_IDS.map((a, i) => (
          <button key={a} type="button" aria-pressed={value === a} onClick={() => onPick(a)}
            className={`absolute min-h-11 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-3.5 text-[0.9375rem] font-bold transition active:scale-95 ${value === a ? "z-10 scale-110 bg-sun text-ink" : near.includes(a) ? "bg-mint text-ink" : "bg-[#3b2c6d] text-white hover:bg-[#4b3a86]"}`}
            style={{ left: `${SPOT[a][0]}%`, top: `${SPOT[a][1]}%` }}><span className="rise block" style={{ animationDelay: `${i * 40}ms` }}>{AREAS[a].name}</span></button>
        ))}
      </div>
      <p aria-live="polite" className="min-h-14 text-white/80">
        {!value ? tr("الرسمة تقريبية. بناخد اسم المنطقة بس، بدون عنوان.", "The drawing is approximate. We only take the area name, never an address.") : near.length ? tr(`بندوّرلك بـ${AREAS[value].name}، وكمان بـ${near.map((a) => AREAS[a].name).join(" و")}.`, `We'll look in ${AREAS[value].name}, and also in ${near.map((a) => AREAS[a].name).join(" and ")}.`) : tr(`بندوّرلك بـ${AREAS[value].name}.`, `We'll look in ${AREAS[value].name}.`)}
      </p>
    </div>
  );
}
