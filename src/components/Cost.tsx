"use client";
import { useState } from "react";
import { Card, Chip } from "@/components/ui";
import { jd, MAX_RIDERS, studentCar } from "@/lib/fare";
import { by, type Student } from "@/lib/types";

export const people = (n: number) => (n === 1 ? "راكب واحد" : n === 2 ? "راكبين" : `${n} ركاب`);

/** The sum, step by step, so that nobody has to trust a hidden number. */
export function CarSum({ fare, riders }: { fare: number; riders: number }) {
  const c = studentCar(fare, riders);
  const rows = [
    [riders === 1 ? "الأجرة لو راح لحاله" : `الأجرة لو كل واحد راح لحاله: ${riders} × ${fare.toFixed(2)}`, jd(c.alone)],
    ["نصها بروح للسائق، مساهمة بالبنزين أو الكهربا", jd(c.driver)],
    [riders === 1 ? "بدفع الراكب" : `على ${people(riders)}، كل واحد بدفع`, jd(c.each)],
  ];
  return <dl>{rows.map(([t, v], i) => <div key={t} className={`flex items-baseline justify-between gap-3 border-t border-line py-2.5 first:border-0 ${i === 2 ? "text-lg font-extrabold" : ""}`}><dt>{t}</dt><dd className="shrink-0 font-bold">{v}</dd></div>)}</dl>;
}

/** Shown before the request and on the trip, so the price is agreed early. */
export function CostCard({ mate, fare, iDrive }: { mate: Student; fare: number; iDrive: boolean }) {
  const [riders, setRiders] = useState(1);
  const c = studentCar(fare, riders);
  return (
    <Card>
      <div className="flex items-start justify-between gap-3"><div><h3 className="font-extrabold">{iDrive ? `${mate.name} ${by(mate, "بساعدك", "بتساعدك")} بالبنزين` : "قديش بتدفع؟"}</h3><p className="text-sm text-muted">للمشوار الواحد. سعر تقديري.</p></div>
        <p className="shrink-0 text-end"><b className="block text-2xl font-extrabold text-road">{jd(c.each)}</b>{!iDrive && <span className="text-sm text-muted">بدل {jd(fare)}</span>}</p></div>
      <p className="mb-2 mt-4 text-sm font-bold">كم راكب بالسيارة؟</p>
      <div className="grid grid-cols-3 gap-2">{Array.from({ length: MAX_RIDERS }, (_, i) => i + 1).map((n) => <Chip key={n} on={riders === n} onClick={() => setRiders(n)}>{n}</Chip>)}</div>
      <div className="mt-2"><CarSum fare={fare} riders={riders} /></div>
      <p className="border-t border-line pt-3 text-sm text-muted">بتدفعوا لبعض كاش أو كليك بعد المشوار. التطبيق بحسب بس، وما بمسك مصاري.</p>
    </Card>
  );
}
