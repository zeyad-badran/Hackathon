"use client";
import { tr } from "@/lib/lang";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Ain, AinFace } from "@/components/Ain";
import { JordanScene } from "@/components/JordanFlag";
import { Avatar, Card, DemoTag, Screen } from "@/components/ui";
import { NextDayInfo, NextDayMap, useNextDay } from "@/components/NextDay";
import { AREAS } from "@/lib/areas";
import { jd, sharedTaxi, studentCar } from "@/lib/fare";
import { savedMinutes, savedText } from "@/lib/saved";
import { student, tripsForDay, useFare, useStore } from "@/lib/store";
import { DAY_NAMES, dayShort } from "@/lib/time";
import { DAYS, type Day } from "@/lib/types";

export default function Home() {
  const s = useStore();
  const [noMap, setNoMap] = useState(false);
  const fare = useFare();
  const rider = s.profile?.role === "rider";
  const taxi = Object.entries(s.taxis).find(([, t]) => t.ok);
  const { day } = useNextDay();
  const covered = (d: Day) => tripsForDay(s.trips, d).length > 0;
  const saved = s.profile?.wait && s.matches[0]?.goodDays.length ? savedMinutes(s.profile.wait, s.matches[0].goodDays) : 0;
  // On phones the card sits under the map like a sheet. From 768 px it floats over it.
  const map = day && s.profile ? (
        <section className="relative text-white">
          {!noMap && <div className="relative h-[max(20rem,calc(100svh-22rem))] bg-ink md:h-[calc(100svh-4rem)] md:min-h-[34rem] lg:h-[calc(100svh-5rem)]"><NextDayMap onFail={() => setNoMap(true)} /></div>}
          <div className={`rounded-3xl bg-ink p-5 ${noMap ? "mx-4 lg:mx-8" : "relative -mt-6 md:absolute md:bottom-28 md:start-6 md:mt-0 md:w-[23rem] md:p-6 md:shadow-2xl md:shadow-black/50 md:ring-1 md:ring-white/15 lg:bottom-8 lg:start-8"}`}>
            <NextDayInfo />
          </div>
        </section>
  ) : null;
  return (
    <Screen title={s.profile ? tr(`أهلا ${s.profile.name}`, `Hi ${s.profile.name}`) : ""} head={map} foot={<JordanScene />}>
      <div className="md:mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start lg:gap-8"><div>
      {saved > 0 && <details className="mt-4 rounded-3xl bg-sun lg:mt-0 px-5 py-4"><summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden"><b className="block text-xl">{tr("ممكن توفّر حوالي ", "You could save about ")}{savedText(saved)}{tr(" بالأسبوع", " a week")}</b><span className="text-sm underline underline-offset-4">{tr("هاد تقدير. كيف حسبناه؟", "This is an estimate. How we got it")}</span></summary><p className="mt-2 text-sm">{s.profile!.wait}{tr(" دقيقة انتظار × ", " min of waiting × ")}{s.matches[0].goodDays.length}{tr(" أيام مع ", " days with ")}{s.matches[0].student.name}{tr(" × مشوارين باليوم = ", " × 2 trips a day = ")}{saved}{tr(" دقيقة.", " minutes.")}</p></details>}
      {s.profile && <div className={`mt-4 grid gap-3 ${rider ? "grid-cols-2" : ""}`}>
        <Link href="/cost" className="rounded-3xl border border-line bg-white p-4"><Ain pose="pay" size={76} /><b className="mt-1 block text-lg leading-7">{rider ? tr(`مع زميل: ${jd(studentCar(fare, 1).each)}`, `With a driver: ${jd(studentCar(fare, 1).each)}`) : tr("قديش بساعدوك بالبنزين؟", "How much do riders help with fuel?")}</b><span className="text-sm text-muted">{rider ? tr(`بدل ${jd(fare)} لحالك`, `Instead of ${jd(fare)} alone`) : tr("كل راكب بدفع نص أجرته", "Each rider pays half of their fare")}</span></Link>
        {rider && <Link href={taxi ? `/taxi?day=${taxi[0]}` : "/taxi"} className="rounded-3xl border border-line bg-white p-4"><Ain pose="taxi" size={76} /><b className="mt-1 block text-lg leading-7">{taxi ? tr(`تكسي ${DAY_NAMES[taxi[0] as Day]} جاهز`, `${DAY_NAMES[taxi[0] as Day]} taxi is ready`) : tr("تكسي مشترك", "Shared taxi")}</b><span className="text-sm text-muted">{tr(`لأربعة: ${jd(sharedTaxi(fare, 4).each)} للواحد`, `For 4: ${jd(sharedTaxi(fare, 4).each)} each`)}</span></Link>}
      </div>}
      <h2 className="mb-2 mt-7 text-lg font-extrabold">{tr("أسبوعك", "Your week")}</h2>
      <ul className="grid grid-cols-5 gap-1.5">{DAYS.map((d) => <li key={d} className={`rounded-2xl border py-3 text-center text-sm ${covered(d) ? "border-road bg-road-soft" : "border-line bg-white"} ${s.week[d] ? "" : "opacity-50"}`}><b className="block text-xs">{dayShort(d)}</b><span className="mt-1 block text-xs text-muted">{!s.week[d] ? tr("عطلة", "Off") : covered(d) ? student(tripsForDay(s.trips, d)[0].studentId)?.name : tr("فاضي", "Free")}</span></li>)}</ul>
      <Link href="/assistant" className="mt-4 flex items-center gap-3 rounded-3xl border border-line bg-white p-4"><AinFace size={52} /><span className="grow"><b className="block">{tr("اسأل عين", "Ask Ain")}</b><span className="text-sm text-muted">{tr("\"بدي حدا من الجبيهة يوم الأحد الساعة 8\"", "\"I need someone from Jubeiha on Sunday at 8\"")}</span></span><ChevronLeft size={20} className="text-muted ltr:rotate-180" /></Link>
      </div><div>
      <div className="mb-2 mt-7 flex items-center justify-between lg:mt-0"><h2 className="text-lg font-extrabold">{tr("الأنسب إلك", "Your best matches")}</h2><DemoTag /></div>
      <Card className="!py-1">{s.matches.length ? <ul>{s.matches.slice(0, 3).map((m) => <li key={m.student.id} className="border-t border-line first:border-0"><Link href={`/match/${m.student.id}`} className="flex items-center gap-3 py-3"><Avatar name={m.student.name} size={40} /><span className="grow"><b className="block">{m.student.name}</b><span className="text-sm text-muted">{AREAS[m.student.area].name}</span></span><b className="text-xl text-road"><bdi dir="ltr">{m.percent}%</bdi></b></Link></li>)}</ul> : <p className="py-4 text-muted">{tr("ما لقينا حدا مناسب لسا.", "No good match yet.")}</p>}</Card>
      </div></div>
    </Screen>
  );
}
