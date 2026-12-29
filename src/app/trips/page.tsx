"use client";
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
    <Screen title="مشاويري">
      <div className="flex items-center justify-between"><p className="font-bold">خطة الأسبوع، وبتتكرر كل أسبوع</p><DemoTag text="محاكاة" /></div>
      {pending > 0 && <div role="status" className="mt-3 flex items-center justify-center gap-3 rounded-2xl bg-sun-soft px-3 py-1 font-bold"><Ain pose="waiting" size={84} />بنستنى {pending === 1 ? "رد واحد" : `${pending} ردود`}...</div>}
      <div className="mt-3 grid gap-3 lg:grid-cols-2 lg:gap-5">{DAYS.filter((d) => s.week[d]).map((d) => {
        const [main, ...backup] = tripsForDay(s.trips, d);
        const mate = main && student(main.studentId);
        return (
          <Card key={d}>
            <div className="flex items-baseline justify-between"><h2 className="text-lg font-extrabold">{DAY_NAMES[d]}</h2><span className="text-sm text-muted">{fmt(s.week[d]!.start)} - {fmt(s.week[d]!.end)}</span></div>
            {mate ? <>
              <Link href={`/trip/${mate.id}?day=${d}`} className="mt-3 flex items-center gap-3 rounded-2xl bg-road-soft p-3"><Avatar name={mate.name} size={40} /><span className="grow"><b className="block">{mate.name}</b><span className="text-sm text-road-dark">{mate.role === "driver" ? by(mate, "السائق", "السائقة") : by(mate, "راكب معك", "راكبة معك")}</span></span><b className="text-sm text-road-dark">افتح</b></Link>
              <p className="mt-2 text-sm text-muted">{backup.length ? `الاحتياط: ${backup.map((t) => student(t.studentId)?.name).join("، ")}` : "ما في احتياط لهاليوم"}</p>
            </> : <Link href="/matches" className="mt-3 block rounded-2xl border border-dashed border-line p-3 text-center font-bold text-road">لاقيلي حدا</Link>}
          </Card>
        );
      })}</div>
      {!s.trips.length && <LinkBtn href="/matches" className="mt-4 lg:!w-auto">شوف الزملاء</LinkBtn>}
    </Screen>
  );
}
