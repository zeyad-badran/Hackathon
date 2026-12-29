"use client";
import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { Ain } from "@/components/Ain";
import { CarSum } from "@/components/Cost";
import { Card, Chip, LinkBtn, Screen } from "@/components/ui";
import { AREAS } from "@/lib/areas";
import { jd, MAX_RIDERS, MAX_TAXI, sharedTaxi, studentCar } from "@/lib/fare";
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
    <Screen title="حاسبة الأجرة" back="/home" nav={false} width="wide">
      <div className="flex items-center gap-3 rounded-3xl bg-sun-soft pe-5 ps-2"><Ain pose="pay" size={124} /><div className="py-3"><b className="text-xl">{driver ? "سيارتك بتساعدك بالبنزين" : "ليش تدفع الأجرة كاملة؟"}</b><p className="mt-1">{driver ? "كل راكب بدفع نص الأجرة، والمجموع إلك." : "مع زميل بتدفع النص، ومع مجموعة تكسي بتقسموها."}</p></div></div>
      <Card className="mt-4 flex flex-wrap items-center justify-between gap-3"><div><b>الأجرة العادية لحالك</b><p className="text-sm text-muted">{s.profile ? `من ${AREAS[s.profile.area].name} للجامعة. ` : ""}{s.fare === null ? "هاد تقديرنا، عدّله للي بتدفعه عادة." : "السعر اللي حطيته إنت."}</p></div>
        <div className="flex items-center gap-2"><button aria-label="نقّص الأجرة" className="grid size-12 place-items-center rounded-2xl border border-line" onClick={() => step(-0.25)}><Minus size={20} /></button><output className="min-w-28 text-center text-xl font-extrabold">{jd(fare)}</output><button aria-label="زيد الأجرة" className="grid size-12 place-items-center rounded-2xl border border-line" onClick={() => step(0.25)}><Plus size={20} /></button></div></Card>
      <div className="mt-4 grid gap-4 lg:grid-cols-2 lg:gap-6">
        <Card><h2 className="text-xl font-extrabold">مع طالب معه سيارة</h2>
          <p className="mt-1"><b className="text-4xl font-extrabold text-road">{jd(car.each)}</b> <span className="text-muted">على كل راكب</span></p>
          <p className="mb-2 mt-4 text-sm font-bold">كم راكب؟</p><div className="grid grid-cols-3 gap-2">{Array.from({ length: MAX_RIDERS }, (_, i) => i + 1).map((n) => <Chip key={n} on={riders === n} onClick={() => setRiders(n)}>{n}</Chip>)}</div>
          <div className="mt-2"><CarSum fare={fare} riders={riders} /></div></Card>
        <Card><h2 className="text-xl font-extrabold">تكسي مشترك</h2>
          <p className="mt-1"><b className="text-4xl font-extrabold text-road">{jd(taxi.each)}</b> <span className="text-muted">على كل واحد</span></p>
          <p className="mb-2 mt-4 text-sm font-bold">كم واحد؟</p><div className="grid grid-cols-3 gap-2">{Array.from({ length: MAX_TAXI - 1 }, (_, i) => i + 2).map((n) => <Chip key={n} on={group === n} onClick={() => setGroup(n)}>{n}</Chip>)}</div>
          <p className="mt-4">أجرة تكسي وحدة، {jd(fare)}، بتنقسم على {group}. واحد بطلب، والباقي بدفعوله.</p>
          {!driver && <LinkBtn href="/taxi" className="mt-4">لاقي مجموعة تكسي</LinkBtn>}</Card>
      </div>
      {!driver && days > 0 && <p className="mt-4 rounded-3xl bg-ink p-5 text-lg text-white">إذا رحت ورجعت مع زميل {days === 1 ? "يوم" : days === 2 ? "يومين" : `${days} أيام`} بالأسبوع، بتوفّر حوالي <b className="text-sun">{jd(car.saved * days * 2)}</b> عن التكسي لحالك.</p>}
      <p className="mt-4 text-sm text-muted">بتدفعوا لبعض كاش أو كليك. التطبيق بحسب بس، وما بمسك مصاري وما بياخد نسبة. الأسعار تقديرية، والتشغيل الحقيقي بده موافقة هيئة النقل البري.</p>
    </Screen>
  );
}
