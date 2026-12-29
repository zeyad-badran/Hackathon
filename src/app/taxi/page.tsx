"use client";
import { Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Ain } from "@/components/Ain";
import { Avatar, Btn, Card, Chip, DemoTag, LinkBtn, Screen } from "@/components/ui";
import { AREAS, MEETING_POINTS } from "@/lib/areas";
import { jd, sharedTaxi } from "@/lib/fare";
import { findTaxiGroup } from "@/lib/matching";
import { pickupTime } from "@/lib/pickup";
import { SEED } from "@/lib/seed";
import { student, useFare, useStore } from "@/lib/store";
import { DAY_NAMES, fmt, gapText, nextDay } from "@/lib/time";
import { DAYS, type Day } from "@/lib/types";

/** For riders with no student driver. One person orders a taxi in a licensed app, and the group splits the fare. */
export default function TaxiPage() {
  const s = useStore();
  const fare = useFare();
  const days = DAYS.filter((d) => s.week[d]);
  const [picked, setPicked] = useState<Day | null>(null);
  useEffect(() => { const d = new URLSearchParams(location.search).get("day") as Day | null; if (d && DAYS.includes(d)) setPicked(d); }, []);
  const day = picked && s.week[picked] ? picked : nextDay(days);
  if (!s.query || !day || !s.profile) return <Screen title="تكسي مشترك" back="/home" nav={false}>{null}</Screen>;
  const mine = s.week[day]!;
  const taxi = s.taxis[day];
  const group = taxi ? taxi.ids.map((id) => student(id)!).filter(Boolean).map((st) => ({ student: st, gap: 0 })) : findTaxiGroup(s.query, day, SEED);
  const n = group.length + 1;
  const cost = sharedTaxi(fare, n);
  // The group leaves in time for whoever starts first.
  const first = [mine.start, ...group.map((g) => g.student.week[day]?.start ?? mine.start)].sort()[0];
  const leave = pickupTime(mine.start, first, s.profile.area);
  const text = `تكسي مشترك ${DAY_NAMES[day]} من ${AREAS[s.profile.area].name} للجامعة، الطلعة ${fmt(leave)} من ${MEETING_POINTS[0]}. إحنا ${n}، والحصة حوالي ${jd(cost.each)}. من تطبيق عطريقك (نسخة تجريبية).`;
  return (
    <Screen title="تكسي مشترك" back="/home" nav={false} width="form">
      {s.profile.role === "driver" ? <Card className="text-center"><b className="text-xl">إنت معك سيارة</b><p className="mt-1 text-muted">التكسي المشترك للي ما لقوا سائق. شوف مين بده يروح معك.</p><LinkBtn href="/matches" className="mt-4">شوف الركاب</LinkBtn></Card> : <>
      <div className="flex items-center gap-3 rounded-3xl bg-sun-soft pe-5 ps-2"><Ain pose="taxi" size={128} /><div className="py-3"><b className="text-xl">ما لقيت حدا معه سيارة؟</b><p className="mt-1">بنجمعك مع طلاب من منطقتك، بتطلبوا تكسي واحد وبتقسموا الأجرة.</p></div></div>
      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">{days.map((d) => <Chip key={d} on={day === d} onClick={() => setPicked(d)} className="shrink-0">{DAY_NAMES[d]}</Chip>)}</div>

      {!group.length ? <Card className="mt-4 text-center"><Ain pose="empty" size={150} className="mx-auto" /><b className="text-xl">ما لقينا مجموعة بهالوقت</b><p className="mt-1 text-muted">جرّب يوم ثاني، أو وسّع الوقت.</p>{s.flex !== 60 && <Btn kind="soft" className="mt-4" onClick={() => s.setFlex(60)}>وسّع الوقت لساعة</Btn>}</Card> : <>
        <Card className="mt-4">
          <div className="flex items-center justify-between"><h2 className="text-lg font-extrabold">{taxi?.ok ? "مجموعتك جاهزة" : `لقينا ${n === 2 ? "زميل" : n === 3 ? "زميلين" : "3 زملاء"} من منطقتك`}</h2><DemoTag /></div>
          <ul className="mt-2"><li className="flex items-center gap-3 py-2.5"><Avatar name={s.profile.name} size={40} /><b className="grow">إنت</b><span className="text-sm text-muted">{fmt(mine.start)}</span></li>
            {group.map((g) => <li key={g.student.id} className="flex items-center gap-3 border-t border-line py-2.5"><Avatar name={g.student.name} size={40} /><b className="grow">{g.student.name}</b><span className="text-sm text-muted">{fmt(g.student.week[day]!.start)}{taxi ? "" : `، ${gapText(g.gap)}`}</span></li>)}</ul>
        </Card>
        <Card className="mt-3"><div className="flex items-end justify-between gap-3"><div><b>حصتك</b><p className="text-sm text-muted">أجرة {jd(fare)} ÷ {n}. سعر تقديري.</p></div><b className="text-3xl font-extrabold text-road">{jd(cost.each)}</b></div>
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3"><div><dt className="text-sm text-muted">الطلعة</dt><dd className="text-xl font-extrabold">{fmt(leave)}</dd></div><div><dt className="text-sm text-muted">نقطة اللقاء</dt><dd className="font-bold">{MEETING_POINTS[0]}</dd></div></dl></Card>
        {!taxi ? <Btn className="mt-4" onClick={() => s.askTaxi(day, group.map((g) => g.student.id))}>اطلب من المجموعة</Btn>
          : !taxi.ok ? <div role="status" className="mt-4 flex items-center justify-center gap-3 rounded-2xl bg-sun-soft px-3 py-1 font-bold"><Ain pose="waiting" size={84} />بنستنى الردود...</div>
          : <div className="rise mt-4 grid gap-3">
            <Card><b>مين بطلب التكسي؟</b><div className="mt-3 grid grid-cols-2 gap-2"><Chip on={taxi.pays} onClick={() => s.setTaxi(day, { pays: true })}>أنا</Chip><Chip on={!taxi.pays} onClick={() => s.setTaxi(day, { pays: false })}>{group[0].student.name}</Chip></div>
              <p className="mt-3 rounded-2xl bg-road-soft p-3 font-bold">{taxi.pays ? `إنت بتدفع للتكسي، وكل واحد بعطيك ${jd(cost.each)}.` : `بتعطي ${group[0].student.name} ${jd(cost.each)}، كاش أو كليك.`}</p>
              <p className="mt-3 text-sm text-muted">الطلب من تطبيق تكسي مرخّص على تلفون واحد منكم. إحنا بس بنجمعكم وبنحسب الحصص.</p></Card>
            <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className="flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-road px-5 font-bold text-white"><Share2 size={18} />ابعت التفاصيل واتساب</a>
            <button className="min-h-11 font-bold text-stop underline underline-offset-4" onClick={() => s.setTaxi(day, null)}>إلغاء التكسي المشترك</button>
          </div>}
      </>}
      </>}
    </Screen>
  );
}
