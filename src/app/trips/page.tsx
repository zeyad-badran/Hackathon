"use client";
import { ChevronLeft, Plus } from "lucide-react";
import Link from "next/link";
import { NextDayInfo } from "@/components/NextDay";
import { Avatar, ChatBtn, DemoTag, LinkBtn, Screen } from "@/components/ui";
import { placeName } from "@/lib/areas";
import { tr } from "@/lib/lang";
import { pickupTime } from "@/lib/pickup";
import { student, tripsForDay, useStore } from "@/lib/store";
import { DAY_NAMES, fmt, nextDay } from "@/lib/time";
import { by, DAYS, type Student } from "@/lib/types";

const role = (m: Student) => (m.role === "driver" ? by(m, tr("السائق", "Driver"), tr("السائقة", "Driver")) : by(m, tr("راكب معك", "Rides with you"), tr("راكبة معك", "Rides with you")));

/** The next trip on top, then the whole week in one list. */
export default function Trips() {
  const s = useStore();
  const days = DAYS.filter((d) => s.week[d]);
  const ready = days.filter((d) => tripsForDay(s.trips, d).length);
  const day = nextDay(ready);
  const trip = day && tripsForDay(s.trips, day)[0];
  const mate = trip && student(trip.studentId);
  return (
    <Screen title={tr("مشاويري", "My trips")} width="form">
      <section className="rounded-3xl bg-ink p-5 text-white">
        {day && trip && mate ? <>
          <div className="flex items-center justify-between gap-3"><p className="font-bold text-white/80">{tr("المشوار الجاي", "Next trip")}</p><DemoTag text={tr("محاكاة", "Simulation")} /></div>
          <h2 className="mt-2 text-3xl font-extrabold leading-tight">{DAY_NAMES[day]} <span className="whitespace-nowrap text-sun">{fmt(pickupTime(s.week[day]!.start, mate.week[day]?.start, s.profile!.area))}</span></h2>
          <p className="mt-2 text-white/80">{tr("اللقاء: ", "Meet at: ")}{placeName(trip.meeting)}</p>
          <div className="mt-5 flex items-center gap-3 border-t border-white/15 pt-5"><Avatar name={mate.name} size={46} /><div><b className="block text-lg leading-6">{mate.name}</b><span className="text-sm text-white/75">{role(mate)}</span></div></div>
          <div className="mt-5 flex gap-2"><LinkBtn href={`/trip/${mate.id}?day=${day}`} kind="sun" className="min-w-0">{tr("افتح المشوار", "Open trip")}</LinkBtn><ChatBtn id={mate.id} name={mate.name} /></div>
        </> : <NextDayInfo />}
      </section>

      <div className="mb-3 mt-7 flex items-baseline justify-between gap-3"><h2 className="text-xl font-extrabold">{tr("أسبوعك", "Your week")}</h2><p className="text-sm text-muted">{tr(`${ready.length} من ${days.length} جاهزين`, `${ready.length} of ${days.length} ready`)}</p></div>
      <ul className="overflow-hidden rounded-3xl border border-line bg-white">{days.map((d) => {
        const [main, ...backup] = tripsForDay(s.trips, d);
        const m = main && student(main.studentId);
        const spare = backup.map((t) => student(t.studentId)?.name).join(tr("، ", ", "));
        return (
          <li key={d} className="border-t border-line first:border-0"><Link href={m ? `/trip/${m.id}?day=${d}` : "/matches"} className="flex min-h-[4.75rem] items-center gap-3 px-4 py-3 transition -outline-offset-4 hover:bg-page active:bg-road-soft">
            <span className="w-[7.5rem] shrink-0 max-[359px]:w-[6.5rem]"><b className="block leading-6">{DAY_NAMES[d]}</b><span className="block whitespace-nowrap text-xs text-muted">{fmt(s.week[d]!.start)} - {fmt(s.week[d]!.end)}</span></span>
            {m ? <Avatar name={m.name} size={38} /> : <span aria-hidden className="grid size-[2.375rem] shrink-0 place-items-center rounded-full border border-dashed border-road text-road"><Plus size={18} /></span>}
            {m ? <span className="min-w-0 grow"><b className="block leading-6">{m.name}</b><span className="block text-xs leading-5 text-muted">{role(m)}{spare && tr(`، والاحتياط ${spare}`, `, backup: ${spare}`)}</span></span> : <b className="grow text-road">{tr("لاقيلي حدا", "Find me someone")}</b>}
            {m && <ChevronLeft size={20} aria-hidden className="shrink-0 text-muted ltr:rotate-180" />}
          </Link></li>
        );
      })}</ul>
    </Screen>
  );
}
