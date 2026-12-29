"use client";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { Ain, AinFace } from "@/components/Ain";
import { Avatar, Btn, Card, DemoTag, LinkBtn, Screen } from "@/components/ui";
import { AREAS } from "@/lib/areas";
import { pickupTime } from "@/lib/pickup";
import { jd, sharedTaxi, studentCar } from "@/lib/fare";
import { savedMinutes, savedText } from "@/lib/saved";
import { student, tripsForDay, useFare, useStore } from "@/lib/store";
import { DAY_NAMES, fmt, nextDay } from "@/lib/time";
import { DAYS, type Day } from "@/lib/types";

export default function Home() {
  const s = useStore();
  const fare = useFare();
  const rider = s.profile?.role === "rider";
  const taxi = Object.entries(s.taxis).find(([, t]) => t.ok);
  const days = DAYS.filter((d) => s.week[d]);
  const day = nextDay(days);
  const trip = day && tripsForDay(s.trips, day)[0];
  const mate = trip && student(trip.studentId);
  // Ask people who can really come on the next campus day.
  const top3 = day ? s.matches.filter((m) => m.goodDays.includes(day) && !s.trips.some((t) => t.studentId === m.student.id)).slice(0, 3) : [];
  const waiting = s.trips.some((t) => t.status === "pending");
  const covered = (d: Day) => tripsForDay(s.trips, d).length > 0;
  const saved = s.profile?.wait && s.matches[0]?.goodDays.length ? savedMinutes(s.profile.wait, s.matches[0].goodDays) : 0;
  return (
    <Screen title={s.profile ? `أهلا ${s.profile.name}` : ""}>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start lg:gap-8"><div>
      {day && s.profile && (
        <section className="rounded-3xl bg-ink p-5 text-white lg:p-8">
          <p className="text-white/75">دوامك الجاي: {DAY_NAMES[day]}</p>
          {mate ? <>
            <div className="mt-3 flex items-center gap-3"><Avatar name={mate.name} size={56} /><div className="grow"><b className="block text-2xl">مع {mate.name}</b><span className="text-white/75">الطلعة {fmt(pickupTime(s.week[day]!.start, mate.week[day]?.start, s.profile.area))}</span></div><Ain pose="match" size={96} className="-my-3" /></div>
            <LinkBtn href={`/trip/${mate.id}`} kind="sun" className="mt-4">افتح المشوار</LinkBtn>
          </> : <>
            <b className="mt-1 block text-2xl leading-9">من {fmt(s.week[day]!.start)} لـ {fmt(s.week[day]!.end)}، ولسا ما في حدا معك</b>
            {waiting ? <div role="status" className="mt-4 flex items-center justify-center gap-3 rounded-2xl bg-white/10 px-3 py-2 font-bold"><Ain pose="waiting" size={84} />بنستنى الردود...</div> : top3.length > 0 ? <Btn kind="sun" className="mt-4" onClick={() => top3.forEach((m) => s.ask(m.student.id, m.goodDays))}>اطلب من أحسن {top3.length === 1 ? "زميل" : top3.length === 2 ? "زميلين" : "3 زملاء"}</Btn>
              : <LinkBtn href="/matches" kind="sun" className="mt-4">ما في حدا قريب من وقتك. شوف باقي الأيام</LinkBtn>}
          </>}
        </section>
      )}
      {saved > 0 && <details className="mt-4 rounded-3xl bg-sun px-5 py-4"><summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden"><b className="block text-xl">ممكن توفّر حوالي {savedText(saved)} بالأسبوع</b><span className="text-sm underline underline-offset-4">هاد تقدير. كيف حسبناه؟</span></summary><p className="mt-2 text-sm">{s.profile!.wait} دقيقة انتظار × {s.matches[0].goodDays.length} أيام مع {s.matches[0].student.name} × مشوارين باليوم = {saved} دقيقة.</p></details>}
      {s.profile && <div className={`mt-4 grid gap-3 ${rider ? "grid-cols-2" : ""}`}>
        <Link href="/cost" className="rounded-3xl border border-line bg-white p-4"><Ain pose="pay" size={76} /><b className="mt-1 block text-lg leading-7">{rider ? `مع زميل: ${jd(studentCar(fare, 1).each)}` : "قديش بساعدوك بالبنزين؟"}</b><span className="text-sm text-muted">{rider ? `بدل ${jd(fare)} لحالك` : "كل راكب بدفع نص أجرته"}</span></Link>
        {rider && <Link href={taxi ? `/taxi?day=${taxi[0]}` : "/taxi"} className="rounded-3xl border border-line bg-white p-4"><Ain pose="taxi" size={76} /><b className="mt-1 block text-lg leading-7">{taxi ? `تكسي ${DAY_NAMES[taxi[0] as Day]} جاهز` : "تكسي مشترك"}</b><span className="text-sm text-muted">لأربعة: {jd(sharedTaxi(fare, 4).each)} للواحد</span></Link>}
      </div>}
      <h2 className="mb-2 mt-7 text-lg font-extrabold">أسبوعك</h2>
      <ul className="grid grid-cols-5 gap-1.5">{DAYS.map((d) => <li key={d} className={`rounded-2xl border py-3 text-center text-sm ${covered(d) ? "border-road bg-road-soft" : "border-line bg-white"} ${s.week[d] ? "" : "opacity-50"}`}><b className="block text-xs">{DAY_NAMES[d].replace("ال", "")}</b><span className="mt-1 block text-xs text-muted">{!s.week[d] ? "عطلة" : covered(d) ? student(tripsForDay(s.trips, d)[0].studentId)?.name : "فاضي"}</span></li>)}</ul>
      <Link href="/assistant" className="mt-4 flex items-center gap-3 rounded-3xl border border-line bg-white p-4"><AinFace size={52} /><span className="grow"><b className="block">اسأل عين</b><span className="text-sm text-muted">&quot;بدي حدا من الجبيهة يوم الأحد الساعة 8&quot;</span></span><ChevronLeft size={20} className="text-muted" /></Link>
      </div><div>
      <div className="mb-2 mt-7 flex items-center justify-between lg:mt-0"><h2 className="text-lg font-extrabold">الأنسب إلك</h2><DemoTag /></div>
      <Card className="!py-1">{s.matches.length ? <ul>{s.matches.slice(0, 3).map((m) => <li key={m.student.id} className="border-t border-line first:border-0"><Link href={`/match/${m.student.id}`} className="flex items-center gap-3 py-3"><Avatar name={m.student.name} size={40} /><span className="grow"><b className="block">{m.student.name}</b><span className="text-sm text-muted">{AREAS[m.student.area].name}</span></span><b className="text-xl text-road"><bdi dir="ltr">{m.percent}%</bdi></b></Link></li>)}</ul> : <p className="py-4 text-muted">ما لقينا حدا مناسب لسا.</p>}</Card>
      </div></div>
    </Screen>
  );
}
