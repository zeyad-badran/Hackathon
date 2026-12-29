"use client";
import { tr } from "@/lib/lang";
import Link from "next/link";
import { Ain } from "@/components/Ain";
import { Avatar, Card, DemoTag, LinkBtn, Screen } from "@/components/ui";
import { student, tripsForDay, useStore } from "@/lib/store";
import { DAY_NAMES, fmt } from "@/lib/time";
import { by, DAYS } from "@/lib/types";

export default function Trips() {
  const s = useStore();
  const pending = s.trips.filter((t) => t.status === "pending").length;
  return (
    <Screen title={tr("مشاويري", "My trips")}>
      <div className="flex items-center justify-between"><p className="font-bold">{tr("خطة الأسبوع، وبتتكرر كل أسبوع", "Your week. It repeats every week")}</p><DemoTag text={tr("محاكاة", "Simulation")} /></div>
      {pending > 0 && <div role="status" className="mt-3 flex items-center justify-center gap-3 rounded-2xl bg-sun-soft px-3 py-1 font-bold"><Ain pose="waiting" size={84} /><span>{tr("بنستنى ", "Waiting for ")}{pending === 1 ? tr("رد واحد", "1 answer") : tr(`${pending} ردود`, `${pending} answers`)}...</span></div>}
      <div className="mt-3 grid gap-3 lg:grid-cols-2 lg:gap-5">{DAYS.filter((d) => s.week[d]).map((d) => {
        const [main, ...backup] = tripsForDay(s.trips, d);
        const mate = main && student(main.studentId);
        return (
          <Card key={d}>
            <div className="flex items-baseline justify-between"><h2 className="text-lg font-extrabold">{DAY_NAMES[d]}</h2><span className="text-sm text-muted">{fmt(s.week[d]!.start)} - {fmt(s.week[d]!.end)}</span></div>
            {mate ? <>
              <Link href={`/trip/${mate.id}?day=${d}`} className="mt-3 flex items-center gap-3 rounded-2xl bg-road-soft p-3"><Avatar name={mate.name} size={40} /><span className="grow"><b className="block">{mate.name}</b><span className="text-sm text-road-dark">{mate.role === "driver" ? by(mate, tr("السائق", "Driver"), tr("السائقة", "Driver")) : by(mate, tr("راكب معك", "Rides with you"), tr("راكبة معك", "Rides with you"))}</span></span><b className="text-sm text-road-dark">{tr("افتح", "Open")}</b></Link>
              <p className="mt-2 text-sm text-muted">{backup.length ? tr(`الاحتياط: ${backup.map((t) => student(t.studentId)?.name).join("، ")}`, `Backup: ${backup.map((t) => student(t.studentId)?.name).join(", ")}`) : tr("ما في احتياط لهاليوم", "No backup for this day")}</p>
            </> : <Link href="/matches" className="mt-3 block rounded-2xl border border-dashed border-line p-3 text-center font-bold text-road">{tr("لاقيلي حدا", "Find me someone")}</Link>}
          </Card>
        );
      })}</div>
      {!s.trips.length && <LinkBtn href="/matches" className="mt-4 lg:!w-auto">{tr("شوف الزملاء", "See students")}</LinkBtn>}
    </Screen>
  );
}
