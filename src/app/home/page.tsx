"use client";
import { Bot, ChevronLeft } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { JordanScene } from "@/components/JordanFlag";
import { Avatar, Btn, Card, DemoTag, LinkBtn, Roads, Screen } from "@/components/ui";
import { AREAS } from "@/lib/areas";
import { pickupTime } from "@/lib/pickup";
import { savedMinutes, savedText } from "@/lib/saved";
import { student, tripsForDay, useStore } from "@/lib/store";
import { DAY_NAMES, fmt, nextDay } from "@/lib/time";
import { DAYS, type Day } from "@/lib/types";

const HomeMap = dynamic(() => import("@/components/HomeMap"), { ssr: false });

export default function Home() {
  const s = useStore();
  const [noMap, setNoMap] = useState(false);
  const days = DAYS.filter((d) => s.week[d]);
  const day = nextDay(days);
  const trip = day && tripsForDay(s.trips, day)[0];
  const mate = trip && student(trip.studentId);
  // Ask people who can really come on the next campus day.
  const top3 = day ? s.matches.filter((m) => m.goodDays.includes(day) && !s.trips.some((t) => t.studentId === m.student.id)).slice(0, 3) : [];
  // Before anyone accepts, the map shows the best match.
  const shown = mate ?? s.matches[0]?.student;
  const waiting = s.trips.some((t) => t.status === "pending");
  const covered = (d: Day) => tripsForDay(s.trips, d).length > 0;
  const saved = s.profile?.wait && s.matches[0]?.goodDays.length ? savedMinutes(s.profile.wait, s.matches[0].goodDays) : 0;
  return (
    <Screen title={s.profile ? `أهلا ${s.profile.name}` : ""} foot={<JordanScene />}>
      {day && s.profile && (
        <section className="overflow-hidden rounded-3xl bg-ink text-white lg:grid lg:grid-cols-[23rem_minmax(0,1fr)]">
          {!noMap && <div className="relative h-72 lg:order-2 lg:h-[26rem]"><HomeMap me={{ name: s.profile.name, role: s.profile.role, area: s.profile.area }} mate={shown && { name: shown.name, role: shown.role, area: shown.area }} sure={!!mate} onFail={() => setNoMap(true)} /></div>}
          <div className="p-5 lg:flex lg:flex-col lg:justify-center lg:p-8">
          <p className="text-white/75">دوامك الجاي: {DAY_NAMES[day]}</p>
          {mate ? <>
            <div className="mt-3 flex items-center gap-3"><Avatar name={mate.name} size={56} /><div className="grow"><b className="block text-2xl">مع {mate.name}</b><span className="text-white/75">الطلعة {fmt(pickupTime(s.week[day]!.start, mate.week[day]?.start, s.profile.area))}</span></div><Roads score={1} className="w-20 rounded-lg bg-white/10 p-1.5" /></div>
            <LinkBtn href={`/trip/${mate.id}`} kind="sun" className="mt-4">افتح المشوار</LinkBtn>
          </> : <>
            <b className="mt-1 block text-2xl leading-9">من {fmt(s.week[day]!.start)} لـ {fmt(s.week[day]!.end)}، ولسا ما في حدا معك</b>
            {waiting ? <p role="status" className="mt-4 rounded-2xl bg-white/10 p-3 text-center font-bold">بنستنى الردود...</p> : top3.length > 0 ? <Btn kind="sun" className="mt-4" onClick={() => top3.forEach((m) => s.ask(m.student.id, m.goodDays))}>اطلب من أحسن {top3.length === 1 ? "زميل" : top3.length === 2 ? "زميلين" : "3 زملاء"}</Btn>
              : <LinkBtn href="/matches" kind="sun" className="mt-4">ما في حدا قريب من وقتك. شوف باقي الأيام</LinkBtn>}
          </>}
          </div>
        </section>
      )}
      <div className="lg:mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start lg:gap-8"><div>
      {saved > 0 && <details className="mt-4 rounded-3xl bg-sun lg:mt-0 px-5 py-4"><summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden"><b className="block text-xl">ممكن توفّر حوالي {savedText(saved)} بالأسبوع</b><span className="text-sm underline underline-offset-4">هاد تقدير. كيف حسبناه؟</span></summary><p className="mt-2 text-sm">{s.profile!.wait} دقيقة انتظار × {s.matches[0].goodDays.length} أيام مع {s.matches[0].student.name} × مشوارين باليوم = {saved} دقيقة.</p></details>}
      <h2 className="mb-2 mt-7 text-lg font-extrabold">أسبوعك</h2>
      <ul className="grid grid-cols-5 gap-1.5">{DAYS.map((d) => <li key={d} className={`rounded-2xl border py-3 text-center text-sm ${covered(d) ? "border-road bg-road-soft" : "border-line bg-white"} ${s.week[d] ? "" : "opacity-50"}`}><b className="block text-xs">{DAY_NAMES[d].replace("ال", "")}</b><span className="mt-1 block text-xs text-muted">{!s.week[d] ? "عطلة" : covered(d) ? student(tripsForDay(s.trips, d)[0].studentId)?.name : "فاضي"}</span></li>)}</ul>
      <Link href="/assistant" className="mt-4 flex items-center gap-3 rounded-3xl border border-line bg-white p-4"><Bot size={30} className="text-road" /><span className="grow"><b className="block">اسأل المساعد</b><span className="text-sm text-muted">&quot;بدي حدا من الجبيهة يوم الأحد الساعة 8&quot;</span></span><ChevronLeft size={20} className="text-muted" /></Link>
      </div><div>
      <div className="mb-2 mt-7 flex items-center justify-between lg:mt-0"><h2 className="text-lg font-extrabold">الأنسب إلك</h2><DemoTag /></div>
      <Card className="!py-1">{s.matches.length ? <ul>{s.matches.slice(0, 3).map((m) => <li key={m.student.id} className="border-t border-line first:border-0"><Link href={`/match/${m.student.id}`} className="flex items-center gap-3 py-3"><Avatar name={m.student.name} size={40} /><span className="grow"><b className="block">{m.student.name}</b><span className="text-sm text-muted">{AREAS[m.student.area].name}</span></span><b className="text-xl text-road"><bdi dir="ltr">{m.percent}%</bdi></b></Link></li>)}</ul> : <p className="py-4 text-muted">ما لقينا حدا مناسب لسا.</p>}</Card>
      </div></div>
    </Screen>
  );
}
