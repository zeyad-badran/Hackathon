"use client";
import Link from "next/link";
import { useState } from "react";
import { Ain } from "@/components/Ain";
import { Btn, Card, Chip, DemoTag, LinkBtn, MatchCard, Screen } from "@/components/ui";
import { useStore } from "@/lib/store";
import { DAY_NAMES } from "@/lib/time";
import { DAYS, type Day } from "@/lib/types";

export default function Matches() {
  const s = useStore();
  const [day, setDay] = useState<Day | null>(null);
  const [near, setNear] = useState(false);
  const list = s.matches.filter((m) => (!day || m.goodDays.includes(day)) && (!near || m.sameArea));
  const state = (id: string) => s.trips.find((t) => t.studentId === id)?.status;
  return (
    <Screen title="زملاء بطريقك">
      <div className="flex items-center justify-between gap-3"><p className="font-bold">{list.length ? `لقينا ${list.length} من منطقتك أو قريب منها` : "ما في نتائج"}</p><DemoTag /></div>
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-2">
        <Chip on={near} onClick={() => setNear(!near)} className="shrink-0">نفس منطقتي</Chip>
        {DAYS.filter((d) => s.week[d]).map((d) => <Chip key={d} on={day === d} onClick={() => setDay(day === d ? null : d)} className="shrink-0">{DAY_NAMES[d]}</Chip>)}
      </div>
      <fieldset className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl bg-road-soft px-4 py-3"><legend className="contents"><span className="font-bold">قديش بتقدر تتأخر أو تبكّر؟</span></legend><div className="flex gap-2">{([[15, "ربع ساعة"], [30, "نص ساعة"], [60, "ساعة"]] as const).map(([f, t]) => <Chip key={f} on={s.flex === f} onClick={() => s.setFlex(f)}>{t}</Chip>)}</div></fieldset>
      <div className="mt-3 grid gap-3 lg:grid-cols-2 lg:gap-5">
        {list.slice(0, 10).map((m) => { const st = state(m.student.id); return (
          <MatchCard key={m.student.id} m={m} action={st === "accepted" ? <LinkBtn href={`/trip/${m.student.id}`} kind="soft">صار في موافقة، افتح المشوار</LinkBtn> : <Btn disabled={!!st || !m.goodDays.length} onClick={() => s.ask(m.student.id, m.goodDays)}>{st ? "بنستنى الرد..." : m.goodDays.length ? "اطلب تواصل" : "الأوقات مش قريبة كفاية"}</Btn>} />
        ); })}
        {!list.length && <Card className="text-center lg:col-span-2"><Ain pose="empty" size={170} className="mx-auto" /><b className="text-xl">لسا ما في زملاء بنفس دوامك بمنطقتك</b><p className="mt-1 text-muted">بنبلّش بكم منطقة قريبة من الجامعة، وكل طالب جديد بزيد فرصتك.</p>
          <div className="mx-auto mt-4 grid max-w-sm gap-2">{(day || near) && <Btn onClick={() => { setDay(null); setNear(false); }}>شيل الفلتر</Btn>}{s.flex !== 60 && <Btn kind="soft" onClick={() => s.setFlex(60)}>وسّع الوقت لساعة</Btn>}{s.profile?.role === "rider" && <LinkBtn href="/taxi" kind="soft">جرّب تكسي مشترك</LinkBtn>}{s.notify ? <p role="status" className="rounded-2xl bg-sun-soft p-3 text-sm font-bold">سجلنا طلبك على هالجهاز. الإشعار نفسه لسا مش مبني.</p> : <Btn kind="soft" onClick={s.setNotify}>بلّغني لما ينضم حدا</Btn>}</div><Link href="/setup" className="mt-2 inline-block min-h-11 font-bold text-road underline underline-offset-4">عدّل بياناتي</Link></Card>}
      </div>
    </Screen>
  );
}
