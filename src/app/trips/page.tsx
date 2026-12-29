"use client";
import { tr } from "@/lib/lang";
import { ChevronLeft, Plus } from "lucide-react";
import Link from "next/link";
import { Ain } from "@/components/Ain";
import { Avatar, ChatBtn, DemoTag, LinkBtn, Screen } from "@/components/ui";
import { placeName } from "@/lib/areas";
import { pickupTime } from "@/lib/pickup";
import { student, tripsForDay, useStore } from "@/lib/store";
import { DAY_NAMES, fmt, nextDay } from "@/lib/time";
import { by, DAYS, type Student } from "@/lib/types";

const job = (m: Student) => m.role === "driver" ? by(m, tr("السائق", "Driver"), tr("السائقة", "Driver")) : by(m, tr("راكب معك", "Rides with you"), tr("راكبة معك", "Rides with you"));

/** The next trip first, then the whole week in one list. */
export default function Trips() {
  const s = useStore();
  const pending = s.trips.filter((t) => t.status === "pending").length;
  const days = DAYS.filter((d) => s.week[d]);
  const ready = days.filter((d) => tripsForDay(s.trips, d).length);
  const next = ready.length ? nextDay(ready) : undefined;
  const trip = next && tripsForDay(s.trips, next)[0];
  const mate = trip && student(trip.studentId);
  return (
    <Screen title={tr("مشاويري", "My trips")}>
      {pending > 0 && <div role="status" className="mb-3 flex items-center justify-center gap-3 rounded-2xl bg-sun-soft px-3 py-1 font-bold"><Ain pose="waiting" size={84} /><span>{tr("بنستنى ", "Waiting for ")}{pending === 1 ? tr("رد واحد", "1 answer") : tr(`${pending} ردود`, `${pending} answers`)}...</span></div>}
      <div className="grid gap-7 lg:grid-cols-[24rem_minmax(0,1fr)] lg:items-start">
        {next && trip && mate && s.profile ? <section className="rounded-3xl bg-ink p-5 text-white lg:sticky lg:top-24">
          <div className="flex items-center justify-between gap-2"><h2 className="font-bold text-white/80">{tr("المشوار الجاي", "Next trip")}</h2><DemoTag text={tr("محاكاة", "Simulation")} /></div>
          <p className="mt-2 text-3xl font-extrabold leading-[1.4]">{DAY_NAMES[next]} <span className="text-sun">{fmt(pickupTime(s.week[next]!.start, mate.week[next]?.start, s.profile.area))}</span></p>
          <p className="text-white/80">{tr("اللقاء: ", "Meet at: ")}{placeName(trip.meeting)}</p>
          <div className="mt-4 flex items-center gap-3 border-t border-white/15 pt-4"><Avatar name={mate.name} size={44} /><span><b className="block text-lg leading-6">{mate.name}</b><span className="text-sm text-white/80">{job(mate)}</span></span></div>
          <div className="mt-4 flex gap-2"><LinkBtn href={`/trip/${mate.id}?day=${next}`} kind="sun" className="min-w-0">{tr("افتح المشوار", "Open trip")}</LinkBtn><ChatBtn id={mate.id} name={mate.name} /></div>
        </section> : <section className="rounded-3xl bg-ink p-5 text-center text-white lg:sticky lg:top-24">
          <Ain pose="guide" size={130} className="mx-auto" /><h2 className="mt-2 text-xl font-extrabold">{tr("لسا ما في مشاوير", "No trips yet")}</h2><p className="mt-1 text-white/80">{tr("اختار زميل، ولما يوافق بيطلع مشوارك هون.", "Choose a student. When they accept, your trip shows here.")}</p>
          <LinkBtn href="/matches" kind="sun" className="mt-4">{tr("شوف الزملاء", "See students")}</LinkBtn>
        </section>}

        <section>
          <div className="mb-2 flex items-baseline justify-between gap-2"><h2 className="text-lg font-extrabold">{tr("أسبوعك", "Your week")}</h2><span className="text-sm text-muted">{tr(`${ready.length} من ${days.length} جاهزين`, `${ready.length} of ${days.length} ready`)}</span></div>
          <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">{days.map((d) => {
            const [main, ...backup] = tripsForDay(s.trips, d);
            const m = main && student(main.studentId);
            const when = <span className="w-28 shrink-0"><b className="block">{DAY_NAMES[d]}</b><span className="block whitespace-nowrap text-xs text-muted">{fmt(s.week[d]!.start)} - {fmt(s.week[d]!.end)}</span></span>;
            return <li key={d}>{m
              ? <Link href={`/trip/${m.id}?day=${d}`} className="flex min-h-[4.5rem] items-center gap-3 px-4 py-2.5 transition hover:bg-page">{when}<Avatar name={m.name} size={36} /><span className="min-w-0 grow"><b className="block leading-6">{m.name}</b><span className="block text-xs text-muted">{backup.length ? tr(`الاحتياط: ${backup.map((t) => student(t.studentId)?.name).join("، ")}`, `Backup: ${backup.map((t) => student(t.studentId)?.name).join(", ")}`) : job(m)}</span></span><ChevronLeft size={18} aria-hidden className="shrink-0 text-muted ltr:rotate-180" /></Link>
              : <Link href="/matches" className="flex min-h-[4.5rem] items-center gap-3 px-4 py-2.5 transition hover:bg-page">{when}<span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full border border-dashed border-road text-road"><Plus size={18} /></span><b className="grow text-road">{tr("لاقيلي حدا", "Find me someone")}</b></Link>}</li>;
          })}</ul>
          <p className="mt-2 text-sm text-muted">{tr("الخطة بتتكرر كل أسبوع.", "The plan repeats every week.")}</p>
        </section>
      </div>
    </Screen>
  );
}
