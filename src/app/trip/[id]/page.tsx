"use client";
import { Check, Phone, Share2, ShieldAlert } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar, Btn, Card, Chip, DemoTag, LinkBtn, Screen } from "@/components/ui";
import { AREAS, MEETING_POINTS } from "@/lib/areas";
import { pickupTime } from "@/lib/pickup";
import { student, tripsForDay, useStore } from "@/lib/store";
import { DAY_NAMES, fmt, nextDay, toMin, toTime } from "@/lib/time";
import { by, type Day } from "@/lib/types";

const STAGES = ["ready", "coming", "arrived", "riding", "done"] as const;
type Stage = (typeof STAGES)[number];
const STEP_MS = 3500;

export default function TripPage() {
  const { id } = useParams<{ id: string }>();
  const s = useStore();
  const router = useRouter();
  const trip = s.trips.find((t) => t.studentId === id && t.status === "accepted");
  const mate = student(id);
  const [day, setDay] = useState<Day | undefined>();
  const [stage, setStage] = useState<Stage>("ready");
  const [cancelled, setCancelled] = useState(false);
  const [typed, setTyped] = useState("");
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
    }, STEP_MS);
    return () => clearTimeout(t);
    // The timer depends only on the stage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  // For a rider, the simulated driver types the code after a short wait.
  useEffect(() => {
    if (stage !== "arrived" || iDrive) return;
    const t = setTimeout(() => setStage("riding"), STEP_MS + 1500);
    return () => clearTimeout(t);
  }, [stage, iDrive]);

  if (!trip || !mate || !s.profile || !day || !s.week[day])
    return <Screen title="المشوار" back="/trips" nav={false}>{s.ready && !trip && <Card>ما في مشوار مؤكد هون.</Card>}</Screen>;

  const pickup = pickupTime(s.week[day]!.start, mate.week[day]?.start, s.profile.area);
  const arrive = toTime(toMin(pickup) + AREAS[s.profile.area].minutes);
  const backup = tripsForDay(s.trips, day).filter((t) => t.studentId !== id);
  const fresh = s.matches.filter((m) => m.goodDays.includes(day) && !s.trips.some((t) => t.studentId === m.student.id)).slice(0, 2);
  const at = STAGES.indexOf(stage);
  const share = `أنا رايح على الجامعة مع ${mate.name} (${DAY_NAMES[day]}). الطلعة ${fmt(pickup)} من ${trip.meeting}، والوصول تقريباً ${fmt(arrive)}. من تطبيق عطريقك (نسخة تجريبية).`;
  const LABEL: Record<Stage, string> = {
    ready: "المشوار جاهز",
    coming: iDrive ? "إنت بالطريق لنقطة اللقاء" : `${mate.name} بالطريق إلك`,
    arrived: iDrive ? "وصلت نقطة اللقاء" : `${mate.name} ${by(mate, "وصل", "وصلت")}`,
    riding: "بالطريق على الجامعة", done: "وصلتوا بالسلامة",
  };

  if (cancelled) return (
    <Screen title="تغيّرت الخطة" back="/trips" nav={false}>
      <div className="rounded-3xl bg-sun-soft p-5"><b className="text-xl">{mate.name} {by(mate, "اعتذر", "اعتذرت")} عن {DAY_NAMES[day]}</b><p className="mt-1">باقي أيامكم زي ما هي. هاي الحلول لهاليوم:</p></div>
      <div className="mt-4 grid gap-3">
        {backup.map((t) => { const b = student(t.studentId)!; return <Card key={b.id} className="flex items-center gap-3"><Avatar name={b.name} /><div className="grow"><b className="block text-lg">{b.name}</b><span className="text-sm text-muted">احتياط، والموافقة موجودة</span></div><LinkBtn href={`/trip/${b.id}?day=${day}`} className="!w-auto shrink-0 whitespace-nowrap">روحوا سوا</LinkBtn></Card>; })}
        {!backup.length && fresh.map((m) => <Card key={m.student.id} className="flex items-center gap-3"><Avatar name={m.student.name} /><div className="grow"><b className="block text-lg">{m.student.name}</b><span className="text-sm text-muted">توافق {m.percent}%</span></div><Btn className="!w-auto shrink-0" onClick={() => { s.ask(m.student.id, m.goodDays); router.push("/trips"); }}>اطلب</Btn></Card>)}
        {!backup.length && !fresh.length && <Card>ما في بديل لهاليوم. احسب وقت أطول للباص أو التكسي.</Card>}
        <Btn kind="soft" onClick={() => { s.updateTrip(id, { off: trip.off.filter((d) => d !== day) }); setCancelled(false); }}>رجّع الخطة زي ما كانت</Btn>
        <LinkBtn href="/trips" kind="soft">ارجع لمشاويري</LinkBtn>
      </div>
    </Screen>
  );

  return (
    <Screen title={`مشوار ${DAY_NAMES[day]}`} back="/trips" nav={false}>
      <section className="rounded-3xl bg-ink p-5 text-white" aria-live="polite">
        <div className="flex items-center justify-between"><DemoTag text="محاكاة" /><span className="text-sm text-white/75">مش تتبّع حقيقي</span></div>
        <h2 className="mt-3 text-2xl font-extrabold">{LABEL[stage]}</h2>
        <svg viewBox="0 0 340 92" className="mt-3 w-full" aria-hidden>
          <path d="M325 14C240 14 240 46 180 46" fill="none" stroke="var(--color-sun)" strokeWidth="9" strokeLinecap="round" />
          <path d="M325 78C240 78 240 46 180 46H30" fill="none" stroke="var(--color-mint)" strokeWidth="9" strokeLinecap="round" />
          <circle cx="30" cy="46" r="13" fill="#fff" /><circle cx="30" cy="46" r="5" fill="var(--color-ink)" />
          <circle r="12" fill="#fff" stroke="var(--color-ink)" strokeWidth="5" style={{ transform: `translate(${[325, 250, 180, 95, 30][at]}px,${[14, 27, 46, 46, 46][at]}px)`, transition: `transform ${stage === "ready" ? 0 : 1.6}s ease-in-out` }} />
        </svg>
        <div className="flex justify-between text-sm text-white/75"><span>{AREAS[s.profile.area].name}</span><span>الجامعة</span></div>
      </section>

      {stage === "ready" && <div className="mt-4 grid gap-3">
        <Card>
          <div className="flex items-center gap-3"><Avatar name={mate.name} /><div className="grow"><b className="block text-lg">{mate.name}</b><span className="text-sm text-muted">{mate.role === "driver" ? by(mate, "السائق", "السائقة") : by(mate, "الراكب", "الراكبة")} · رقم التواصل بظهر هون بالنسخة الحقيقية</span></div></div>
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4"><div><dt className="text-sm text-muted">الطلعة</dt><dd className="text-2xl font-extrabold">{fmt(pickup)}</dd></div><div><dt className="text-sm text-muted">الوصول تقريباً</dt><dd className="text-2xl font-extrabold">{fmt(arrive)}</dd></div></dl>
          <p className="mt-2 text-sm text-muted">حسبنا 20 دقيقة زيادة للأزمة والمشي للقاعة.</p>
        </Card>
        <Card><b>نقطة اللقاء</b><p className="text-sm text-muted">مكان عام بس، مش عنوان البيت.</p><div className="mt-2 grid gap-2">{MEETING_POINTS.map((p) => <Chip key={p} on={trip.meeting === p} onClick={() => s.updateTrip(id, { meeting: p })} className="text-start">{p}</Chip>)}</div></Card>
        <Btn onClick={() => setStage("coming")}>ابدأ المحاكاة</Btn>
        <Btn kind="soft" onClick={() => { s.updateTrip(id, { off: [...trip.off, day] }); setCancelled(true); }}>جرّب: {mate.name} {by(mate, "اعتذر", "اعتذرت")} الصبح</Btn>
        <button className="min-h-11 font-bold text-stop underline underline-offset-4" onClick={() => { s.removeTrip(id); router.push("/trips"); }}>إلغاء الاتفاق مع {mate.name}</button>
      </div>}

      {stage === "arrived" && <Card className="mt-4 text-center">
        <b>{iDrive ? `اكتب الرمز اللي مع ${mate.name}` : `اعطي هالرمز لـ ${mate.name} قبل ما تطلع`}</b>
        <p dir="ltr" className="my-2 text-5xl font-extrabold tracking-[.25em]">{iDrive ? typed.padEnd(4, "•") : trip.pin}</p>
        {iDrive ? <>
          <p className="text-sm text-muted">{mate.name} {by(mate, "بحكيلك", "بتحكيلك")}: الرمز <bdi dir="ltr">{trip.pin}</bdi> (محاكاة)</p>
          <div dir="ltr" className="mx-auto mt-3 grid max-w-60 grid-cols-3 gap-2">{[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => <Chip key={n} className={`!min-h-13 text-xl ${n === 0 ? "col-start-2" : ""}`} onClick={() => { const v = (typed + n).slice(0, 4); if (v === trip.pin) setStage("riding"); setTyped(v.length === 4 && v !== trip.pin ? "" : v); }}>{n}</Chip>)}</div>
        </> : <p className="text-muted">بأكد إنك طالع مع الشخص الصح. {mate.name} {by(mate, "عم يدخله", "عم تدخله")}...</p>}
      </Card>}

      {stage === "done" && <div className="mt-4 grid gap-3">
        <Card className="text-center"><span className="mx-auto grid size-14 place-items-center rounded-full bg-road text-white"><Check size={30} /></span><b className="mt-2 block text-xl">المشوار خلص</b><p className="text-muted">الرجعة الساعة {fmt(s.week[day]!.end)}{mate.week[day] && mate.week[day]!.end !== s.week[day]!.end ? `، و${mate.name} ${by(mate, "بخلص", "بتخلص")} ${fmt(mate.week[day]!.end)}` : ""}</p></Card>
        <LinkBtn href="/home">تمام</LinkBtn><Btn kind="soft" onClick={() => { setTyped(""); setStage("ready"); }}>عيد المحاكاة</Btn>
      </div>}

      {stage !== "done" && <div className="mt-4 grid grid-cols-2 gap-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-line bg-white font-bold"><Share2 size={18} />طمّن أهلك</a>
        <a href="tel:911" className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-stop/30 bg-white font-bold text-stop"><ShieldAlert size={18} />طوارئ 911<Phone size={14} /></a>
      </div>}
    </Screen>
  );
}
