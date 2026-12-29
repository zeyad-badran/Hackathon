"use client";
import { CarTaxiFront, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Ain } from "@/components/Ain";
import { TaxiRide } from "@/components/TaxiRide";
import { Avatar, Btn, Card, Chip, DemoTag, LinkBtn, Screen } from "@/components/ui";
import { AREAS } from "@/lib/areas";
import { jd, sharedTaxi } from "@/lib/fare";
import { tr } from "@/lib/lang";
import { findTaxiGroup } from "@/lib/matching";
import { pickupTime } from "@/lib/pickup";
import { SEED } from "@/lib/seed";
import { student, useFare, useStore } from "@/lib/store";
import { DAY_NAMES, dayShort, fmt, gapText, nextDay, toMin, toTime } from "@/lib/time";
import { by, DAYS, type Day } from "@/lib/types";

/** Extra minutes for each stop after the first one. Our assumption. */
const STOP_MIN = 3;

/** For riders with no student driver. One person orders a taxi in a licensed app, and the group splits the fare. */
export default function TaxiPage() {
  const s = useStore();
  const fare = useFare();
  const days = DAYS.filter((d) => s.week[d]);
  const [people, setPeople] = useState<number | null>(null);
  const [riding, setRiding] = useState(false);
  const [picked, setPicked] = useState<Day | null>(null);
  useEffect(() => { const d = new URLSearchParams(location.search).get("day") as Day | null; if (d && DAYS.includes(d)) setPicked(d); }, []);
  const day = picked && s.week[picked] ? picked : nextDay(days);
  if (!s.query || !day || !s.profile) return <Screen title={tr("تكسي مشترك", "Shared taxi")} back="/home" nav={false}>{null}</Screen>;
  const mine = s.week[day]!;
  const taxi = s.taxis[day];
  const found = taxi ? taxi.ids.map((id) => student(id)!).filter(Boolean).map((st) => ({ student: st, gap: 0 })) : findTaxiGroup(s.query, day, SEED);
  // Until the group is asked, the student chooses how many go. More people means a smaller share.
  const n = taxi ? found.length + 1 : Math.min(people ?? 4, found.length + 1);
  const group = found.slice(0, n - 1), alone = n === 1;
  const cost = sharedTaxi(fare, n);
  // The group leaves in time for whoever starts first.
  const first = [mine.start, ...group.map((g) => g.student.week[day]?.start ?? mine.start)].sort()[0];
  const leave = toTime(toMin(pickupTime(mine.start, first, s.profile.area)) - Math.ceil((group.length * STOP_MIN) / 5) * 5);
  const settle = alone ? tr(`لحالك بتدفع الأجرة كاملة: ${jd(cost.each)}.`, `Alone, you pay the whole fare: ${jd(cost.each)}.`)
    : taxi && !taxi.pays ? tr(`بتعطي ${group[0].student.name} ${jd(cost.each)}، كاش أو كليك.`, `You give ${group[0].student.name} ${jd(cost.each)}, by cash or CliQ.`)
    : group.length === 1 ? tr(`إنت بتدفع للتكسي، و${group[0].student.name} ${by(group[0].student, "بعطيك", "بتعطيك")} ${jd(cost.each)}.`, `You pay the taxi, and ${group[0].student.name} gives you ${jd(cost.each)}.`)
    : tr(`إنت بتدفع للتكسي، وكل واحد بعطيك ${jd(cost.each)}.`, `You pay the taxi, and each of the others gives you ${jd(cost.each)}.`);
  const pick = (d: Day) => { setPicked(d); setPeople(null); };
  const text = tr(`تكسي مشترك ${DAY_NAMES[day]} من ${AREAS[s.profile.area].name} للجامعة، الطلعة ${fmt(leave)}، والتكسي بوخد كل واحد من نقطة عامة قريبة منه. إحنا ${n}، والحصة حوالي ${jd(cost.each)}. من تطبيق عطريقك (نسخة تجريبية).`,
    `Shared taxi on ${DAY_NAMES[day]} from ${AREAS[s.profile.area].name} to the university. We leave at ${fmt(leave)}, and the taxi picks each of us up at a public point nearby. There are ${n} of us, about ${jd(cost.each)} each. Sent from 3aTareeqak (demo version).`);
  if (riding) return (
    <Screen title={alone ? tr("مشوار التكسي", "Taxi ride") : tr("تكسي مشترك", "Shared taxi")} back="/home" nav={false} width="read">
      <TaxiRide area={s.profile.area} fare={fare} settle={settle} onClose={() => { setRiding(false); scrollTo({ top: 0 }); }} crew={[{ name: s.profile.name, gender: s.profile.gender, me: true }, ...group.map((g) => ({ name: g.student.name, gender: g.student.gender }))]} />
    </Screen>
  );
  const watch = <Btn kind="sun" onClick={() => { setRiding(true); scrollTo({ top: 0 }); }}><CarTaxiFront size={21} />{tr("شوف المشوار 3D", "Watch the ride in 3D")}</Btn>;
  return (
    <Screen title={tr("تكسي مشترك", "Shared taxi")} back="/home" nav={false} width="form">
      {s.profile.role === "driver" ? <Card className="text-center"><b className="text-xl">{tr("إنت معك سيارة", "You have a car")}</b><p className="mt-1 text-muted">{tr("التكسي المشترك للي ما لقوا سائق. شوف مين بده يروح معك.", "The shared taxi is for students without a driver. See who wants to ride with you.")}</p><LinkBtn href="/matches" className="mt-4">{tr("شوف الركاب", "See riders")}</LinkBtn></Card> : <>
      <div className="flex items-center gap-3 rounded-3xl bg-sun-soft pe-5 ps-2"><Ain pose="taxi" size={128} /><div className="py-3"><b className="text-xl">{tr("ما لقيت حدا معه سيارة؟", "No student driver?")}</b><p className="mt-1">{tr("بنجمعك مع طلاب من منطقتك، بتطلبوا تكسي واحد وبتقسموا الأجرة.", "We group you with students from your area. You order one taxi and split the fare.")}</p></div></div>
      <div className="mt-4 flex gap-1.5">{days.map((d) => <Chip key={d} on={day === d} onClick={() => pick(d)} aria-label={DAY_NAMES[d]} className="min-w-0 flex-1 !px-1">{dayShort(d)}</Chip>)}</div>

      {!taxi && found.length > 0 && <fieldset className="mt-4"><legend className="mb-2 font-bold">{tr("كم واحد بالتكسي؟", "How many in the taxi?")}</legend><div className="flex gap-1.5">{Array.from({ length: found.length + 1 }, (_, i) => i + 1).map((k) => <Chip key={k} on={n === k} onClick={() => setPeople(k)} className="min-w-0 flex-1 !px-1 !py-1.5 leading-5"><span className="block">{k === 1 ? tr("لحالي", "Just me") : k}</span><span className={`block text-xs font-normal ${n === k ? "text-white/80" : "text-muted"}`}>{jd(sharedTaxi(fare, k).each)}</span></Chip>)}</div></fieldset>}

      {!found.length && <Card className="mt-4 text-center"><Ain pose="empty" size={150} className="mx-auto" /><b className="text-xl">{tr("ما لقينا مجموعة بهالوقت", "No group at this time")}</b><p className="mt-1 text-muted">{tr("جرّب يوم ثاني، أو وسّع الوقت.", "Try another day, or widen the time.")}</p>{s.flex !== 60 && <Btn kind="soft" className="mt-4" onClick={() => s.setFlex(60)}>{tr("وسّع الوقت لساعة", "Widen the time to 1 hour")}</Btn>}</Card>}
      {!alone && <Card className="mt-4">
          <div className="flex items-center justify-between"><h2 className="text-lg font-extrabold">{taxi?.ok ? tr("مجموعتك جاهزة", "Your group is ready") : tr(`لقينا ${n === 2 ? "زميل" : n === 3 ? "زميلين" : "3 زملاء"} من منطقتك`, `We found ${n === 2 ? "1 student" : `${n - 1} students`} from your area`)}</h2><DemoTag /></div>
          <ul className="mt-2"><li className="flex items-center gap-3 py-2.5"><Avatar name={s.profile.name} size={40} /><b className="grow">{tr("إنت", "You")}</b><span className="text-sm text-muted">{fmt(mine.start)}</span></li>
            {group.map((g) => <li key={g.student.id} className="flex items-center gap-3 border-t border-line py-2.5"><Avatar name={g.student.name} size={40} /><b className="grow">{g.student.name}</b><span className="text-sm text-muted">{fmt(g.student.week[day]!.start)}{taxi ? "" : tr(`، ${gapText(g.gap)}`, `, ${gapText(g.gap)}`)}</span></li>)}</ul>
        </Card>}
        <Card className="mt-3"><div className="flex items-end justify-between gap-3"><div><b>{alone ? tr("الأجرة لحالك", "The fare alone") : tr("حصتك", "Your share")}</b><p className="text-sm text-muted">{alone ? tr("نفس السعر العادي. تقديري.", "The usual price. An estimate.") : tr(`أجرة ${jd(fare)} ÷ ${n}. سعر تقديري.`, `${jd(fare)} fare ÷ ${n}. An estimate.`)}</p></div><b className="text-3xl font-extrabold text-road">{jd(cost.each)}</b></div>
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3"><div><dt className="text-sm text-muted">{tr("الطلعة", "Leave at")}</dt><dd className="text-xl font-extrabold">{fmt(leave)}</dd></div><div><dt className="text-sm text-muted">{tr("من وين؟", "Pickup")}</dt><dd className="font-bold">{alone ? tr("نقطة عامة قريبة منك", "A public point near you") : tr(`${n === 2 ? "وقفتين" : `${n} وقفات`}، قريبة من كل واحد`, `${n} stops, one near each of you`)}</dd></div></dl></Card>
        {alone ? <div className="mt-4">{watch}</div> : !taxi ? <Btn kind="send" className="mt-4" onClick={() => s.askTaxi(day, group.map((g) => g.student.id))}>{tr("اطلب من المجموعة", "Ask the group")}</Btn>
          : !taxi.ok ? <div role="status" className="mt-4 flex items-center justify-center gap-3 rounded-2xl bg-sun-soft px-3 py-1 font-bold"><Ain pose="waiting" size={84} />{tr("بنستنى الردود...", "Waiting for answers...")}</div>
          : <div className="rise mt-4 grid gap-3">
            {watch}
            <Card><b>{tr("مين بطلب التكسي؟", "Who orders the taxi?")}</b><div className="mt-3 grid grid-cols-2 gap-2"><Chip on={taxi.pays} onClick={() => s.setTaxi(day, { pays: true })}>{tr("أنا", "Me")}</Chip><Chip on={!taxi.pays} onClick={() => s.setTaxi(day, { pays: false })}>{group[0].student.name}</Chip></div>
              <p className="mt-3 rounded-2xl bg-road-soft p-3 font-bold">{settle}</p>
              <p className="mt-3 text-sm text-muted">{tr("الطلب من تطبيق تكسي مرخّص على تلفون واحد منكم. إحنا بس بنجمعكم وبنحسب الحصص.", "One of you orders in a licensed taxi app. We only group you and work out the shares.")}</p></Card>
            <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className="flex min-h-13 items-center justify-center gap-2 glass-send rounded-full px-5 font-bold transition active:scale-[.98]"><Share2 size={18} />{tr("ابعت التفاصيل واتساب", "Send the details on WhatsApp")}</a>
            <button className="min-h-11 font-bold text-stop underline underline-offset-4" onClick={() => s.setTaxi(day, null)}>{tr("إلغاء التكسي المشترك", "Cancel the shared taxi")}</button>
          </div>}
      </>}
    </Screen>
  );
}
