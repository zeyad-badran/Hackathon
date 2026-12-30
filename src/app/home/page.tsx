"use client";
import { tr } from "@/lib/lang";
import { Check, ChevronLeft } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { Ain, AinFace } from "@/components/Ain";
import { JordanScene } from "@/components/JordanFlag";
import { Avatar, Btn, Card, DemoTag, LinkBtn, Screen } from "@/components/ui";
import { AREAS } from "@/lib/areas";
import { pickupTime } from "@/lib/pickup";
import { jd, sharedTaxi, studentCar } from "@/lib/fare";
import { ROUTES } from "@/lib/routes";
import { savedMinutes, savedText } from "@/lib/saved";
import { student, tripsForDay, useFare, useStore } from "@/lib/store";
import { DAY_NAMES, dayShort, fmt, nextDay } from "@/lib/time";
import { DAYS, type Day } from "@/lib/types";

const HomeMap = dynamic(() => import("@/components/HomeMap"), { ssr: false });

/** Home right after the setup questions: the student's own road and the steps left. No other student shows before the card check. */
function FirstSteps() {
  const s = useStore();
  const [noMap, setNoMap] = useState(false);
  const p = s.profile;
  const steps = [
    { done: !!s.card, href: "/verify", title: tr("افحص بطاقتك الجامعية", "Check your university card"), note: tr("بتنقرأ على جهازك، وما بنحفظ الصورة.", "It is read on your device. We don't keep the photo."), go: tr("افحص بطاقتك", "Check your card") },
    { done: s.confirmed && s.classes.length > 0, href: "/schedule", title: tr("ضيف جدولك", "Add your schedule"), note: tr("صوّره أو اختار أوقاتك.", "Take a photo or choose your times."), go: tr("ضيف جدولك", "Add your schedule") },
  ];
  const left = steps.filter((x) => !x.done);
  const now = left[0];
  if (!p || !now) return null;
  return (
    <section className="mx-auto w-full max-w-md px-4 pt-1 md:max-w-3xl lg:max-w-6xl lg:px-8">
      <div className={`rounded-3xl border border-line bg-white p-2 ${noMap ? "" : "md:grid md:grid-cols-[minmax(0,1fr)_19rem] lg:grid-cols-[minmax(0,1fr)_24rem]"}`}>
        {!noMap && <div className="relative isolate h-[clamp(14rem,32svh,20rem)] overflow-hidden rounded-2xl bg-ink text-white md:h-[26rem] lg:h-[28rem]"><HomeMap me={{ name: p.name, role: p.role, gender: p.gender, area: p.area }} sure={false} onFail={() => setNoMap(true)} /></div>}
        <div className="flex flex-col justify-center px-3 pb-3 pt-4 md:px-6">
          <h2 className="text-2xl font-extrabold leading-9">{left.length === 2 ? tr("باقي خطوتين عشان نلاقيلك زملاء", "2 steps left before we find you a match") : tr("باقي خطوة وحدة عشان نلاقيلك زملاء", "1 step left before we find you a match")}</h2>
          <ol className="mt-4 grid gap-3">{steps.map((x, i) => (
            <li key={x.href} className="flex items-start gap-3">
              <span aria-hidden className={`grid size-9 shrink-0 place-items-center rounded-full font-extrabold ${x.done ? "bg-sun text-ink" : x === now ? "bg-road text-white" : "bg-road-soft text-road-dark"}`}>{x.done ? <Check size={20} strokeWidth={3} /> : i + 1}</span>
              <span><b className="block leading-6">{x.title}{x.done && <span className="sr-only">{tr("، خلصت", ", done")}</span>}</b><span className="text-sm text-muted">{x.note}</span></span>
            </li>))}</ol>
          <LinkBtn href={now.href} className="mt-5">{now.go}</LinkBtn>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const s = useStore();
  const [noMap, setNoMap] = useState(false);
  const fare = useFare();
  const rider = s.profile?.role === "rider";
  const taxi = Object.entries(s.taxis).find(([, t]) => t.ok);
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
  const me = s.profile && { name: s.profile.name, role: s.profile.role, gender: s.profile.gender, area: s.profile.area };
  const other = shown && { name: shown.name, role: shown.role, gender: shown.gender, area: shown.area };
  // One card with a clear edge: the map, and next to it what to do next.
  const next = day && s.profile && me ? (
        <section className="mx-auto w-full max-w-md px-4 pt-1 md:max-w-3xl lg:max-w-6xl lg:px-8">
          <div className={`rounded-3xl border border-line bg-white p-2 ${noMap ? "" : "md:grid md:grid-cols-[minmax(0,1fr)_19rem] lg:grid-cols-[minmax(0,1fr)_22rem]"}`}>
          {!noMap && <div className="relative isolate h-[clamp(17rem,40svh,22rem)] overflow-hidden rounded-2xl bg-ink text-white md:h-[24rem] lg:h-[27rem]"><HomeMap me={me} mate={other} sure={!!mate} onFail={() => setNoMap(true)} /></div>}
          <div className="flex flex-col justify-center px-3 pb-3 pt-4 md:px-6">
          <p className="text-muted">{tr("دوامك الجاي: ", "Your next campus day: ")}{DAY_NAMES[day]}</p>
          {mate ? <>
            <div className="mt-3 flex items-center gap-3"><Avatar name={mate.name} size={56} /><div className="grow"><b className="block text-2xl">{tr("مع ", "With ")}{mate.name}</b><span className="whitespace-nowrap text-muted">{tr("الطلعة ", "Leave at ")}{fmt(pickupTime(s.week[day]!.start, mate.week[day]?.start, s.profile.area))}</span></div></div>
            <LinkBtn href={`/trip/${mate.id}`} className="mt-4">{tr("افتح المشوار", "Open trip")}</LinkBtn>
          </> : <>
            <b className="mt-1 block text-2xl leading-9">{tr("من ", "")}{fmt(s.week[day]!.start)}{tr(" لـ ", " to ")}{fmt(s.week[day]!.end)}{tr("، ولسا ما في حدا معك", ", and nobody is with you yet")}</b>
            {waiting ? <div role="status" className="mt-4 flex items-center justify-center gap-3 rounded-2xl bg-road-soft px-3 py-1 font-bold"><Ain pose="waiting" size={72} />{tr("بنستنى الردود...", "Waiting for answers...")}</div> : top3.length > 0 ? <Btn className="mt-4" onClick={() => top3.forEach((m) => s.ask(m.student.id, m.goodDays))}>{tr("اطلب من أحسن ", "Ask the best ")}{top3.length === 1 ? tr("زميل", "match") : top3.length === 2 ? tr("زميلين", "2 matches") : tr("3 زملاء", "3 matches")}</Btn>
              : <><p className="mt-2 text-muted">{tr("ما في حدا قريب من وقتك هاليوم.", "Nobody is close to your time on this day.")}</p><LinkBtn href="/matches" className="mt-4">{tr("شوف باقي الأيام", "See other days")}</LinkBtn></>}
          </>}
            <p className="mt-4 border-t border-line pt-3 text-sm text-muted">{tr(`${AREAS[me.area].name} للجامعة، حوالي ${ROUTES[me.area].km} كم`, `${AREAS[me.area].name} to campus, about ${ROUTES[me.area].km} km`)}</p>
          </div>
          </div>
        </section>
  ) : null;
  if (s.ready && s.profile && !(s.card && s.confirmed && s.classes.length)) return <Screen title={tr(`أهلا ${s.profile.name}`, `Hi ${s.profile.name}`)} needs="profile" head={<FirstSteps />} foot={<JordanScene />}>{null}</Screen>;
  return (
    <Screen title={s.profile ? tr(`أهلا ${s.profile.name}`, `Hi ${s.profile.name}`) : ""} head={next} foot={<JordanScene />}>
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
