"use client";
import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { Ain } from "@/components/Ain";
import { CarSum } from "@/components/Cost";
import { Card, Chip, LinkBtn, Screen } from "@/components/ui";
import { AREAS } from "@/lib/areas";
import { jd, MAX_RIDERS, MAX_TAXI, sharedTaxi, studentCar } from "@/lib/fare";
import { tr } from "@/lib/lang";
import { useFare, useStore } from "@/lib/store";
import { DAYS } from "@/lib/types";

export default function CostPage() {
  const s = useStore();
  const fare = useFare();
  const [riders, setRiders] = useState(3);
  const [group, setGroup] = useState(4);
  const car = studentCar(fare, riders);
  const taxi = sharedTaxi(fare, group);
  const days = DAYS.filter((d) => s.week[d]).length;
  const step = (d: number) => s.setFare(Math.min(20, Math.max(1, fare + d)));
  const driver = s.profile?.role === "driver";
  return (
    <Screen title={tr("حاسبة الأجرة", "Fare calculator")} back="/home" nav={false} width="wide">
      <div className="flex items-center gap-3 rounded-3xl bg-sun-soft pe-5 ps-2"><Ain pose="pay" size={124} /><div className="py-3"><b className="text-xl">{driver ? tr("سيارتك بتساعدك بالبنزين", "Your car can help pay for its fuel") : tr("ليش تدفع الأجرة كاملة؟", "Why pay the full fare?")}</b><p className="mt-1">{driver ? tr("كل راكب بدفع نص الأجرة، والمجموع إلك.", "Each rider pays half of the fare, and you get the sum.") : tr("مع زميل بتدفع النص، ومع مجموعة تكسي بتقسموها.", "With a student driver you pay half. In a taxi group you split it.")}</p></div></div>
      <Card className="mt-4 flex flex-wrap items-center justify-between gap-3"><div><b>{tr("الأجرة العادية لحالك", "The usual fare alone")}</b><p className="text-sm text-muted">{s.profile ? tr(`من ${AREAS[s.profile.area].name} للجامعة. `, `From ${AREAS[s.profile.area].name} to the university. `) : ""}{s.fare === null ? tr("هاد تقديرنا، عدّله للي بتدفعه عادة.", "This is our estimate. Change it to what you usually pay.") : tr("السعر اللي حطيته إنت.", "The price you set.")}</p></div>
        <div className="flex items-center gap-2"><button aria-label={tr("نقّص الأجرة", "Lower the fare")} className="grid size-12 place-items-center rounded-2xl border border-line" onClick={() => step(-0.25)}><Minus size={20} /></button><output className="min-w-28 text-center text-xl font-extrabold">{jd(fare)}</output><button aria-label={tr("زيد الأجرة", "Raise the fare")} className="grid size-12 place-items-center rounded-2xl border border-line" onClick={() => step(0.25)}><Plus size={20} /></button></div></Card>
      <div className="mt-4 grid gap-4 lg:grid-cols-2 lg:gap-6">
        <Card><h2 className="text-xl font-extrabold">{tr("مع طالب معه سيارة", "With a student driver")}</h2>
          <p className="mt-1"><b className="text-4xl font-extrabold text-road">{jd(car.each)}</b> <span className="text-muted">{tr("على كل راكب", "from each rider")}</span></p>
          <p className="mb-2 mt-4 text-sm font-bold">{tr("كم راكب؟", "How many riders?")}</p><div className="grid grid-cols-3 gap-2">{Array.from({ length: MAX_RIDERS }, (_, i) => i + 1).map((n) => <Chip key={n} on={riders === n} onClick={() => setRiders(n)}>{n}</Chip>)}</div>
          <div className="mt-2"><CarSum fare={fare} riders={riders} /></div></Card>
        <Card><h2 className="text-xl font-extrabold">{tr("تكسي مشترك", "Shared taxi")}</h2>
          <p className="mt-1"><b className="text-4xl font-extrabold text-road">{jd(taxi.each)}</b> <span className="text-muted">{tr("على كل واحد", "each")}</span></p>
          <p className="mb-2 mt-4 text-sm font-bold">{tr("كم واحد؟", "How many people?")}</p><div className="grid grid-cols-3 gap-2">{Array.from({ length: MAX_TAXI - 1 }, (_, i) => i + 2).map((n) => <Chip key={n} on={group === n} onClick={() => setGroup(n)}>{n}</Chip>)}</div>
          <p className="mt-4">{tr(`أجرة تكسي وحدة، ${jd(fare)}، بتنقسم على ${group}. واحد بطلب، والباقي بدفعوله.`, `One taxi fare, ${jd(fare)}, split by ${group}. One of you orders, and the others pay them back.`)}</p>
          {!driver && <LinkBtn href="/taxi" className="mt-4">{tr("لاقي مجموعة تكسي", "Find a taxi group")}</LinkBtn>}</Card>
      </div>
      {!driver && days > 0 && <p className="mt-4 rounded-3xl bg-ink p-5 text-lg text-white">{tr(`إذا رحت ورجعت مع زميل ${days === 1 ? "يوم" : days === 2 ? "يومين" : `${days} أيام`} بالأسبوع، بتوفّر حوالي `, `If you go and come back with a student driver ${days === 1 ? "1 day" : `${days} days`} a week, you save about `)}<b className="text-sun">{jd(car.saved * days * 2)}</b>{tr(" عن التكسي لحالك.", " compared with a taxi alone.")}</p>}
      <p className="mt-4 text-sm text-muted">{tr("بتدفعوا لبعض كاش أو كليك. التطبيق بحسب بس، وما بمسك مصاري وما بياخد نسبة. الأسعار تقديرية، والتشغيل الحقيقي بده موافقة هيئة النقل البري.", "You pay each other by cash or CliQ. The app only calculates. It holds no money and takes no share. Prices are estimates, and a real launch needs approval from the Land Transport Regulatory Commission.")}</p>
    </Screen>
  );
}
