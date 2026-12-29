"use client";
import { tr } from "@/lib/lang";
import { useEffect, useRef, useState } from "react";

/** Rounded shares of the students who answered. The counts are in docs/project-brief.md, section 3. */
const FACTS = () => [
  { p: 63, t: tr("تأخروا أو راحت عليهم محاضرة الشهر الماضي", "were late or missed a class last month"), short: tr("تأخروا", "were late"), r: 172, color: "var(--color-sun)" },
  { p: 63, t: tr("بشاركوا الطريق مع طالب موثوق", "would share the way with a trusted student"), short: tr("بشاركوا", "would share"), r: 131, color: "var(--color-mint)" },
  { p: 20, t: tr("دوّروا على حدا يروح معهم وما لاقوا", "looked for someone to go with and found nobody"), short: tr("ما لاقوا", "found nobody"), r: 90, color: "#ffa94d" },
];
/** A full lane from the top, in the direction cars go round in Jordan. */
const lane = (r: number) => `M200 ${200 - r}A${r} ${r} 0 1 0 200 ${200 + r}A${r} ${r} 0 1 0 200 ${200 - r}`;
const HALF_CAR = 19;

/** The survey as a roundabout. One full turn is 100%, and each car stops at its share. */
export function SurveyChart() {
  const [on, setOn] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  // The cars wait at the start until the chart is on screen. Without JavaScript they are already in place.
  useEffect(() => {
    const el = box.current!;
    el.dataset.wait = "";
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { delete el.dataset.wait; seen.disconnect(); } }, { threshold: 0.35 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <div className="survey grid items-center gap-8 rounded-3xl p-5 pb-7 text-white lg:grid-cols-[1fr_27rem] lg:gap-14 lg:p-12">
      <ul className="order-last grid gap-2 lg:order-first lg:gap-3">{FACTS().map((f, i) => (
        <li key={f.t}>
          <button type="button" aria-pressed={on === i} onClick={() => setOn(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOn(i); }} onFocus={() => setOn(i)}
            className={`flex w-full items-center gap-4 rounded-2xl px-3 py-3 text-start transition-colors lg:gap-6 lg:px-5 lg:py-4 ${on === i ? "bg-white/10" : ""}`}>
            <i aria-hidden className="h-12 w-2 shrink-0 rounded-full lg:h-16" style={{ background: f.color }} />
            <b className="w-20 shrink-0 text-4xl font-extrabold leading-none lg:w-32 lg:text-6xl"><bdi dir="ltr">{f.p}%</bdi></b>
            <span className="leading-6 lg:text-xl lg:leading-8">{f.t}</span>
          </button>
        </li>
      ))}</ul>
      <div ref={box} className="mx-auto w-full max-w-[23rem] lg:max-w-none" aria-hidden>
        <svg viewBox="-26 -26 452 452" className="block w-full">
          <circle cx="200" cy="200" r="190" fill="#180f33" />
          {FACTS().map((f, i) => {
            const turn = f.p * 3.6;
            const back = (HALF_CAR / f.r) * (180 / Math.PI);
            return (
              <g key={f.r} className="lane-row" data-on={on === i || undefined} onPointerEnter={() => setOn(i)}>
                <path d={lane(f.r)} fill="none" stroke="#3a2b6e" strokeWidth="32" />
                <path className="lane-lit lane-glow" pathLength={100} d={lane(f.r)} fill="none" stroke={f.color} strokeWidth="42" strokeDasharray="100" style={{ strokeDashoffset: 100 - f.p }} />
                <path className="lane-lit" pathLength={100} d={lane(f.r)} fill="none" stroke={f.color} strokeWidth="32" strokeDasharray="100" style={{ strokeDashoffset: 100 - f.p }} />
                <path d={lane(f.r)} fill="none" stroke="#180f33" strokeOpacity=".55" strokeWidth="2.5" strokeDasharray="11 11" />
                <g className="lane-car" style={{ transform: `rotate(${back - turn}deg)`, "--from": `${back}deg` } as React.CSSProperties}>
                  <g transform={`translate(200 ${200 - f.r})`}>
                    <path d="M-17-6L-46-15V15L-17 6Z" fill="#fff6c9" opacity=".35" />
                    <rect x="-19" y="-10.500" width="38" height="21" rx="7.500" fill="#fff" stroke="#180f33" strokeWidth="2.500" />
                    <path d="M-6-7q-5 7 0 14l5-1.500v-11ZM10-6.500q4 6.500 0 13l-4-1.500v-10Z" fill="#231942" />
                    <path d="M-17.500-7v3M-17.500 4v3" stroke="#ffc83d" strokeWidth="2.500" strokeLinecap="round" />
                  </g>
                </g>
              </g>
            );
          })}
          <path d="M200 8V126" stroke="#fff" strokeWidth="3" />
          <g fill="#fff" fillOpacity=".78" fontSize="14" fontWeight="700" textAnchor="middle" direction="ltr">
            <text x="200" y="-2">100%</text><text x="-7" y="205">25%</text><text x="200" y="412">50%</text><text x="407" y="205">75%</text>
          </g>
          <circle cx="200" cy="200" r="66" fill="#231942" stroke="#4a3a86" strokeWidth="2" />
          <g key={on} className="word" textAnchor="middle" fill="#fff" style={{ transformBox: "fill-box" }}>
            <text x="200" y="208" fontSize="44" fontWeight="800" direction="ltr">{FACTS()[on].p}%</text>
            <text x="200" y="234" fontSize={tr(17, 15)} fontWeight="700" direction={tr("rtl", "ltr")}>{FACTS()[on].short}</text>
          </g>
        </svg>
      </div>
    </div>
  );
}
