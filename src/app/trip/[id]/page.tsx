"use client";
import { CalendarPlus, Phone, Share2, ShieldAlert } from "lucide-react";
import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CostCard } from "@/components/Cost";
import { Ain } from "@/components/Ain";
import { Avatar, Btn, Card, Chip, LinkBtn, Report, Screen } from "@/components/ui";
import { AREAS, MEETING_POINTS } from "@/lib/areas";
import { calendarFile } from "@/lib/ics";
import { pickupTime } from "@/lib/pickup";
import { jd, studentCar } from "@/lib/fare";
import { ROUTES } from "@/lib/routes";
import { student, tripsForDay, useFare, useStore } from "@/lib/store";
import { DAY_NAMES, fmt, nextDay, toMin, toTime } from "@/lib/time";
import { by, type Day } from "@/lib/types";

const STAGES = ["ready", "coming", "arrived", "riding", "done"] as const;
type Stage = (typeof STAGES)[number];
/** How long each drive lasts on screen. */
const DRIVE_MS = { coming: 7000, riding: 16000 };
const PIN_WAIT_MS = 5000;
const MEET = 0.16;

const RideMap = dynamic(() => import("@/components/RideMap"), { ssr: false, loading: () => <div className="grid h-full place-items-center"><Ain pose="loading" size={150} /></div> });

export default function TripPage() {
  const { id } = useParams<{ id: string }>();
  const s = useStore();
  const router = useRouter();
  const trip = s.trips.find((t) => t.studentId === id && t.status === "accepted");
  const mate = student(id);
  const fare = useFare(mate?.area);
  const [paid, setPaid] = useState("");
  const [day, setDay] = useState<Day | undefined>();
  const [stage, setStage] = useState<Stage>("ready");
  const [cancelled, setCancelled] = useState(false);
  const [typed, setTyped] = useState("");
  const [flat, setFlat] = useState(false);
  const [seen, setSeen] = useState(0);
  const iDrive = s.profile?.role === "driver";
  const active = trip?.days.filter((d) => !trip.off.includes(d)) ?? [];

  useEffect(() => {
    if (!trip || day) return;
    const asked = new URLSearchParams(location.search).get("day") as Day | null;
    setDay(asked && trip.days.includes(asked) ? asked : nextDay(active));
  }, [trip, day, active]);

  useEffect(() => {
    if (stage !== "coming" && stage !== "riding") return;
    const t = setTimeout(() => {
      if (stage === "coming") setStage("arrived");
      else { setStage("done"); s.updateTrip(id, { done: (trip?.done ?? 0) + 1 }); }
    }, DRIVE_MS[stage] + 300);
    return () => clearTimeout(t);
    // The timer depends only on the stage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  // For a rider, the simulated driver types the code after a short wait.
  useEffect(() => {
    if (stage !== "arrived" || iDrive) return;
    const t = setTimeout(() => setStage("riding"), PIN_WAIT_MS);
    return () => clearTimeout(t);
  }, [stage, iDrive]);

  if (!trip || !mate || !s.profile || !day || !s.week[day])
    return <Screen title="المشوار" back="/trips" nav={false}>{s.ready && !trip && <Card>ما في مشوار مؤكد هون.</Card>}</Screen>;

  const pickup = pickupTime(s.week[day]!.start, mate.week[day]?.start, s.profile.area);
  const arrive = toTime(toMin(pickup) + AREAS[s.profile.area].minutes);
  const backup = tripsForDay(s.trips, day).filter((t) => t.studentId !== id);
  const fresh = s.matches.filter((m) => m.goodDays.includes(day) && !s.trips.some((t) => t.studentId === m.student.id)).slice(0, 2);
  const saveCalendar = () => {
    const file = calendarFile(active.filter((d) => s.week[d]).map((d) => {
      const start = pickupTime(s.week[d]!.start, mate.week[d]?.start, s.profile!.area);
      return { day: d, start, end: toTime(toMin(start) + AREAS[s.profile!.area].minutes), title: `عطريقك مع ${mate.name}`, place: trip.meeting };
    }));
    const url = URL.createObjectURL(new Blob([file], { type: "text/calendar;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: url, download: "3atareeqak.ics" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };
  const at = STAGES.indexOf(stage);
  const family = `أنا رايح على الجامعة مع ${mate.name} (${DAY_NAMES[day]}). الطلعة ${fmt(pickup)} من ${trip.meeting}، والوصول تقريباً ${fmt(arrive)}. من تطبيق عطريقك (نسخة تجريبية).`;
  const LEGS: Record<Stage, { from: number; to: number; ms: number }> = {
    ready: { from: 0, to: 0, ms: 0 },
    coming: { from: 0, to: MEET, ms: DRIVE_MS.coming },
    arrived: { from: MEET, to: MEET, ms: 0 },
    riding: { from: MEET, to: 1, ms: DRIVE_MS.riding },
    done: { from: 1, to: 1, ms: 0 },
  };
  // Minutes left in the real trip, scaled to where the car is on the map.
  const share = stage === "coming" ? MEET - seen : stage === "riding" ? 1 - seen : null;
  const left = share === null ? null : Math.max(1, Math.ceil(share * AREAS[s.profile.area].minutes));
  const LABEL: Record<Stage, string> = {
    ready: "المشوار جاهز",
    coming: iDrive ? "إنت بالطريق لنقطة اللقاء" : `${mate.name} بالطريق إلك`,
    arrived: iDrive ? "وصلت نقطة اللقاء" : `${mate.name} ${by(mate, "وصل", "وصلت")}`,
    riding: "بالطريق على الجامعة", done: "وصلتوا بالسلامة",
  };

  if (cancelled) return (
    <Screen title="تغيّرت الخطة" back="/trips" nav={false} width="form">
      <div className="flex items-center gap-3 rounded-3xl bg-sun-soft p-4"><Ain pose="sorry" size={120} /><div><b className="text-xl">{mate.name} {by(mate, "اعتذر", "اعتذرت")} عن {DAY_NAMES[day]}</b><p className="mt-1">باقي أيامكم زي ما هي. هاي الحلول لهاليوم:</p></div></div>
      <div className="mt-4 grid gap-3">
        {backup.map((t) => { const b = student(t.studentId)!; return <Card key={b.id} className="flex items-center gap-3"><Avatar name={b.name} /><div className="grow"><b className="block text-lg">{b.name}</b><span className="text-sm text-muted">احتياط، والموافقة موجودة</span></div><LinkBtn href={`/trip/${b.id}?day=${day}`} className="!w-auto shrink-0 whitespace-nowrap">روحوا سوا</LinkBtn></Card>; })}
        {!backup.length && fresh.map((m) => <Card key={m.student.id} className="flex items-center gap-3"><Avatar name={m.student.name} /><div className="grow"><b className="block text-lg">{m.student.name}</b><span className="text-sm text-muted">توافق {m.percent}%</span></div><Btn className="!w-auto shrink-0" onClick={() => { s.ask(m.student.id, m.goodDays); router.push("/trips"); }}>اطلب</Btn></Card>)}
        {!backup.length && !fresh.length && <Card>ما في بديل لهاليوم. جرّب تكسي مشترك.</Card>}
        {!iDrive && <Card className="flex items-center gap-3"><Ain pose="taxi" size={72} /><div className="grow"><b className="block text-lg">تكسي مشترك</b><span className="text-sm text-muted">مع طلاب من منطقتك، وبتقسموا الأجرة</span></div><LinkBtn href={`/taxi?day=${day}`} className="!w-auto shrink-0">شوف</LinkBtn></Card>}
        <Btn kind="soft" onClick={() => { s.updateTrip(id, { off: trip.off.filter((d) => d !== day) }); setCancelled(false); }}>رجّع الخطة زي ما كانت</Btn>
        <LinkBtn href="/trips" kind="soft">ارجع لمشاويري</LinkBtn>
      </div>
    </Screen>
  );

  return (
    <Screen title={`مشوار ${DAY_NAMES[day]}`} back="/trips" nav={false}>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-6">
      <section className={`relative -mx-4 min-h-80 lg:sticky lg:top-20 lg:mx-0 lg:!h-[calc(100dvh-7.5rem)] lg:rounded-3xl overflow-hidden bg-ink text-white ${stage === "coming" || stage === "riding" ? "h-[calc(100dvh-9.5rem)]" : "h-[54dvh]"}`}>
        {flat ? <div className="grid h-full place-items-center px-5"><svg viewBox="0 0 340 92" className="mt-3 w-full" aria-hidden>
          <path d="M325 14C240 14 240 46 180 46" fill="none" stroke="var(--color-sun)" strokeWidth="9" strokeLinecap="round" />
          <path d="M325 78C240 78 240 46 180 46H30" fill="none" stroke="var(--color-mint)" strokeWidth="9" strokeLinecap="round" />
          <circle cx="30" cy="46" r="13" fill="#fff" /><circle cx="30" cy="46" r="5" fill="var(--color-ink)" />
          <circle r="12" fill="#fff" stroke="var(--color-ink)" strokeWidth="5" style={{ transform: `translate(${[325, 250, 180, 95, 30][at]}px,${[14, 27, 46, 46, 46][at]}px)`, transition: `transform ${stage === "ready" ? 0 : 1.6}s ease-in-out` }} />
        </svg></div>
          : <RideMap area={s.profile.area} leg={LEGS[stage]} follow={stage !== "ready" && stage !== "done"} meetLabel={trip.meeting} onProgress={setSeen} onFail={() => setFlat(true)} />}
        <div className="pointer-events-none absolute start-3 top-3 flex max-w-[78%] items-center gap-2 rounded-2xl bg-white py-1.5 pe-4 ps-2 text-ink shadow-lg">
          <Ain pose={stage === "ready" ? "guide" : stage === "arrived" ? "code" : stage === "done" ? "done" : "driver"} size={60} />
          <div>
          <p aria-live="polite" className="text-lg font-extrabold leading-7">{LABEL[stage]}</p>
          <p className="text-sm text-muted">{left !== null ? `باقي ${left <= 1 ? "دقيقة" : left === 2 ? "دقيقتين" : left <= 10 ? `${left} دقايق` : `${left} دقيقة`}` : `حوالي ${ROUTES[s.profile.area].km} كم من ${AREAS[s.profile.area].name}`} · محاكاة</p>
          </div>
        </div>
      </section>
      <div className="lg:[&>*:first-child]:mt-0">

      {stage === "ready" && <div className="mt-4 grid gap-3">
        <Btn kind="sun" onClick={() => setStage("coming")}>شوف المشوار 3D</Btn>
        <Card>
          <div className="flex items-center gap-3"><Avatar name={mate.name} /><div className="grow"><b className="block text-lg">{mate.name}</b><span className="text-sm text-muted">{mate.role === "driver" ? by(mate, "السائق", "السائقة") : by(mate, "الراكب", "الراكبة")} · رقم التواصل بظهر هون بالنسخة الحقيقية</span></div></div>
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4"><div><dt className="text-sm text-muted">الطلعة</dt><dd className="text-2xl font-extrabold">{fmt(pickup)}</dd></div><div><dt className="text-sm text-muted">الوصول تقريباً</dt><dd className="text-2xl font-extrabold">{fmt(arrive)}</dd></div></dl>
          <p className="mt-2 text-sm text-muted">حسبنا 20 دقيقة زيادة للأزمة والمشي للقاعة.{s.pledge ? ` ووعدت تستنى لحد ${s.pledge.minutes} ${s.pledge.minutes > 10 ? "دقيقة" : "دقايق"} إذا تأخر الثاني.` : ""}</p>
          <Btn kind="soft" className="mt-3" onClick={saveCalendar}><CalendarPlus size={19} />ضيف أيامكم على التقويم</Btn>
        </Card>
        <CostCard mate={mate} fare={fare} iDrive={iDrive} />
        <Card><div className="flex items-center gap-2"><div className="grow"><b>نقطة اللقاء</b><p className="text-sm text-muted">مكان عام بس، مش عنوان البيت.</p></div><Ain pose="guide" size={84} className="-my-2" /></div><div className="mt-2 grid gap-2">{MEETING_POINTS.map((p) => <Chip key={p} on={trip.meeting === p} onClick={() => s.updateTrip(id, { meeting: p })} className="text-start">{p}</Chip>)}</div></Card>
        <Btn kind="soft" onClick={() => { s.updateTrip(id, { off: [...trip.off, day] }); setCancelled(true); }}>جرّب: {mate.name} {by(mate, "اعتذر", "اعتذرت")} الصبح</Btn>
        <button className="min-h-11 font-bold text-stop underline underline-offset-4" onClick={() => { s.removeTrip(id); router.push("/trips"); }}>إلغاء الاتفاق مع {mate.name}</button>
        <Report id={id} name={mate.name} onDone={() => router.push("/trips")} />
      </div>}

      {stage === "arrived" && <Card className="mt-4 text-center">
        <Ain pose="code" size={110} className="mx-auto" /><b>{iDrive ? `اكتب الرمز اللي مع ${mate.name}` : `اعطي هالرمز لـ ${mate.name} قبل ما تطلع`}</b>
        <p dir="ltr" className="my-2 text-5xl font-extrabold tracking-[.25em]">{iDrive ? typed.padEnd(4, "•") : trip.pin}</p>
        {iDrive ? <>
          <p className="text-sm text-muted">{mate.name} {by(mate, "بحكيلك", "بتحكيلك")}: الرمز <bdi dir="ltr">{trip.pin}</bdi> (محاكاة)</p>
          <div dir="ltr" className="mx-auto mt-3 grid max-w-60 grid-cols-3 gap-2">{[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => <Chip key={n} className={`!min-h-13 text-xl ${n === 0 ? "col-start-2" : ""}`} onClick={() => { const v = (typed + n).slice(0, 4); if (v === trip.pin) setStage("riding"); setTyped(v.length === 4 && v !== trip.pin ? "" : v); }}>{n}</Chip>)}</div>
        </> : <p className="text-muted">بأكد إنك طالع مع الشخص الصح. {mate.name} {by(mate, "عم يدخله", "عم تدخله")}...</p>}
      </Card>}

      {stage === "done" && <div className="mt-4 grid gap-3">
        <Card className="text-center"><Ain pose="done" size={170} className="mx-auto" /><b className="mt-2 block text-xl">المشوار خلص</b><p className="text-muted">الرجعة الساعة {fmt(s.week[day]!.end)}{mate.week[day] && mate.week[day]!.end !== s.week[day]!.end ? `، و${mate.name} ${by(mate, "بخلص", "بتخلص")} ${fmt(mate.week[day]!.end)}` : ""}</p></Card>
        <Card><div className="flex items-center gap-2"><div className="grow"><b>{iDrive ? `${mate.name} ${by(mate, "بعطيك", "بتعطيك")}` : `بتعطي ${mate.name}`}</b><p className="text-3xl font-extrabold text-road">{jd(studentCar(fare, 1).each)}</p><p className="text-sm text-muted">{iDrive ? "مساهمة بالبنزين، من كل راكب" : `بدل ${jd(fare)} لحالك`}</p></div><Ain pose="pay" size={104} /></div>
          {paid ? <p role="status" className="mt-3 rounded-2xl bg-road-soft p-3 text-center font-bold">{iDrive ? "استلمت" : "دفعت"} {paid}. تمام! (محاكاة)</p> : <div className="mt-3 grid grid-cols-2 gap-2"><Chip onClick={() => setPaid("كاش")}>{iDrive ? "استلمت" : "دفعت"} كاش</Chip><Chip onClick={() => setPaid("كليك")}>{iDrive ? "استلمت" : "دفعت"} كليك</Chip></div>}</Card>
        <LinkBtn href="/home">تمام</LinkBtn><Btn kind="soft" onClick={() => { setPaid(""); setTyped(""); setStage("ready"); }}>عيد المحاكاة</Btn>
      </div>}

      {stage !== "done" && <div className="mt-4 grid grid-cols-2 gap-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(family)}`} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-line bg-white font-bold"><Share2 size={18} />طمّن أهلك</a>
        <a href="tel:911" className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-stop/30 bg-white font-bold text-stop"><ShieldAlert size={18} />طوارئ 911<Phone size={14} /></a>
      </div>}
      </div></div>
    </Screen>
  );
}
