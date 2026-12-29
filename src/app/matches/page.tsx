"use client";
import { tr } from "@/lib/lang";
import Link from "next/link";
import { useState } from "react";
import { Ain } from "@/components/Ain";
import { Btn, Card, ChatBtn, Chip, DemoTag, LinkBtn, MatchCard, Screen } from "@/components/ui";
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
    <Screen title={tr("زملاء بطريقك", "Students on your way")}>
      <div className="flex items-center justify-between gap-3"><p className="font-bold">{list.length ? tr(`لقينا ${list.length} من منطقتك أو قريب منها`, `We found ${list.length} in your area or close to it`) : tr("ما في نتائج", "No results")}</p><DemoTag /></div>
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-2">
        <Chip on={near} onClick={() => setNear(!near)} className="shrink-0">{tr("نفس منطقتي", "My area only")}</Chip>
        {DAYS.filter((d) => s.week[d]).map((d) => <Chip key={d} on={day === d} onClick={() => setDay(day === d ? null : d)} className="shrink-0">{DAY_NAMES[d]}</Chip>)}
      </div>
      <fieldset className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl bg-road-soft px-4 py-3"><legend className="contents"><span className="font-bold">{tr("قديش بتقدر تتأخر أو تبكّر؟", "How early or late can you go?")}</span></legend><div className="flex gap-2">{([[15, tr("ربع ساعة", "15 min")], [30, tr("نص ساعة", "30 min")], [60, tr("ساعة", "1 hour")]] as const).map(([f, t]) => <Chip key={f} on={s.flex === f} onClick={() => s.setFlex(f)}>{t}</Chip>)}</div></fieldset>
      <div className="mt-3 grid gap-3 lg:grid-cols-2 lg:gap-5">
        {list.slice(0, 10).map((m) => { const st = state(m.student.id); return (
          <MatchCard key={m.student.id} m={m} action={<div className="flex gap-2">{st === "accepted" ? <LinkBtn href={`/trip/${m.student.id}`} className="min-w-0">{tr("افتح المشوار", "Open trip")}</LinkBtn> : <Btn className="min-w-0" disabled={!!st || !m.goodDays.length} onClick={() => s.ask(m.student.id, m.goodDays)}>{st ? tr("بنستنى الرد...", "Waiting for an answer...") : m.goodDays.length ? tr("اطلب تواصل", "Send request") : tr("الأوقات مش قريبة كفاية", "Times are too far apart")}</Btn>}{m.goodDays.length > 0 && <ChatBtn id={m.student.id} name={m.student.name} />}</div>} />
        ); })}
        {!list.length && <Card className="text-center lg:col-span-2"><Ain pose="empty" size={170} className="mx-auto" /><b className="text-xl">{tr("لسا ما في زملاء بنفس دوامك بمنطقتك", "No students with your hours in your area yet")}</b><p className="mt-1 text-muted">{tr("بنبلّش بكم منطقة قريبة من الجامعة، وكل طالب جديد بزيد فرصتك.", "We are starting with a few areas near the university. Every new student improves your chances.")}</p>
          <div className="mx-auto mt-4 grid max-w-sm gap-2">{(day || near) && <Btn onClick={() => { setDay(null); setNear(false); }}>{tr("شيل الفلتر", "Clear filters")}</Btn>}{s.flex !== 60 && <Btn kind="soft" onClick={() => s.setFlex(60)}>{tr("وسّع الوقت لساعة", "Widen the time to 1 hour")}</Btn>}{s.profile?.role === "rider" && <LinkBtn href="/taxi" kind="soft">{tr("جرّب تكسي مشترك", "Try a shared taxi")}</LinkBtn>}{s.notify ? <p role="status" className="rounded-2xl bg-sun-soft p-3 text-sm font-bold">{tr("سجلنا طلبك على هالجهاز. الإشعار نفسه لسا مش مبني.", "We saved your request on this device. The notification itself is not built yet.")}</p> : <Btn kind="soft" onClick={s.setNotify}>{tr("بلّغني لما ينضم حدا", "Tell me when someone joins")}</Btn>}</div><Link href="/setup" className="mt-2 inline-block min-h-11 font-bold text-road underline underline-offset-4">{tr("عدّل بياناتي", "Edit my details")}</Link></Card>}
      </div>
    </Screen>
  );
}
