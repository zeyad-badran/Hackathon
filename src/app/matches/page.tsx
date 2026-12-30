"use client";
import { tr } from "@/lib/lang";
import Link from "next/link";
import { useState } from "react";
import { Ain } from "@/components/Ain";
import { MatchScene } from "@/components/People";
import { Btn, Card, ChatBtn, DemoTag, LinkBtn, MatchCard, Screen } from "@/components/ui";
import { useStore } from "@/lib/store";
import { DAY_NAMES, dayShort } from "@/lib/time";
import { DAYS, type Day } from "@/lib/types";

/** One question with a few answers, all in view. The third text in an item is its full name for screen readers. */
function Pick<T extends string | number | boolean | null>({ label, items, now, onPick, className = "" }: { label: string; items: [T, string, string?][]; now: T; onPick: (v: T) => void; className?: string }) {
  return (
    <fieldset className={`min-w-0 ${className}`}><legend className="mb-2 text-sm font-bold">{label}</legend>
      <div className="flex rounded-2xl bg-road-soft p-1">{items.map(([v, text, full]) => <button key={String(v)} type="button" aria-pressed={now === v} aria-label={full} onClick={() => onPick(v)} className={`min-h-11 min-w-0 flex-1 rounded-xl px-0.5 text-[.8125rem] font-bold transition sm:text-sm ${now === v ? "bg-ink text-white shadow-md" : "text-ink hover:bg-white/70"}`}>{text}</button>)}</div>
    </fieldset>
  );
}

export default function Matches() {
  const s = useStore();
  const [day, setDay] = useState<Day | null>(null);
  const [near, setNear] = useState(false);
  const list = s.matches.filter((m) => (!day || m.goodDays.includes(day)) && (!near || m.sameArea));
  const state = (id: string) => s.trips.find((t) => t.studentId === id)?.status;
  const top = list[0];
  return (
    <Screen title={tr("زملاء بطريقك", "Students on your way")}>
      {top && <MatchScene matches={list}>
        <DemoTag />
        <h2 className="mt-3 text-2xl font-extrabold leading-9 lg:text-3xl lg:leading-[1.35]">{tr(`لقينا ${list.length === 1 ? "زميل واحد" : list.length === 2 ? "زميلين" : list.length <= 10 ? `${list.length} زملاء` : `${list.length} زميل`}`, `We found ${list.length} ${list.length === 1 ? "student" : "students"}`)}</h2>
        <p className="mt-1 text-white/80">{near ? tr("من منطقتك.", "From your area.") : tr("من منطقتك أو قريب منها.", "From your area or close to it.")} {tr(`الأنسب إلك ${top.student.name}.`, `${top.student.name} fits you best.`)}</p>
      </MatchScene>}

      <section aria-label={tr("الفلاتر", "Filters")} className="mt-3 grid gap-4 rounded-3xl border border-line bg-white p-4 md:grid-cols-[1.5fr_1fr] lg:gap-6 lg:p-5">
        <Pick label={tr("أي يوم؟", "Which day?")} now={day} onPick={setDay} items={[[null, tr("الكل", "All")], ...DAYS.filter((d) => s.week[d]).map((d) => [d, dayShort(d), DAY_NAMES[d]] as [Day, string, string])]} />
        <Pick label={tr("من وين؟", "From where?")} now={near} onPick={setNear} items={[[false, tr("كل المناطق", "All areas")], [true, tr("منطقتي بس", "My area")]]} />
      </section>
      <div className="mt-3 grid items-start gap-3 md:grid-cols-2 lg:gap-5">
        {list.slice(0, 10).map((m, i) => { const st = state(m.student.id); return (
          <MatchCard key={m.student.id} m={m} best={!i && list.length > 1} action={<div className="flex gap-2">{st === "accepted" ? <LinkBtn href={`/trip/${m.student.id}`} className="min-w-0">{tr("افتح المشوار", "Open trip")}</LinkBtn> : <Btn kind="send" className="min-w-0" disabled={!!st || !m.goodDays.length} onClick={() => s.ask(m.student.id, m.goodDays)}>{st ? tr("بنستنى الرد...", "Waiting for an answer...") : m.goodDays.length ? tr("اطلب تواصل", "Send request") : tr("الأوقات مش قريبة كفاية", "Times are too far apart")}</Btn>}{m.goodDays.length > 0 && <ChatBtn id={m.student.id} name={m.student.name} />}</div>} />
        ); })}
        {!list.length && <Card className="text-center md:col-span-2"><Ain pose="empty" size={170} className="mx-auto" /><b className="text-xl">{tr("لسا ما في زملاء بنفس دوامك بمنطقتك", "No students with your hours in your area yet")}</b><p className="mt-1 text-muted">{tr("بنبلّش بكم منطقة قريبة من الجامعة، وكل طالب جديد بزيد فرصتك.", "We are starting with a few areas near the university. Every new student improves your chances.")}</p>
          <div className="mx-auto mt-4 grid max-w-sm gap-2">{(day || near) && <Btn onClick={() => { setDay(null); setNear(false); }}>{tr("شيل الفلتر", "Clear filters")}</Btn>}{s.flex !== 60 && <Btn kind="soft" onClick={() => s.setFlex(60)}>{tr("وسّع الوقت لساعة", "Widen the time to 1 hour")}</Btn>}{s.profile?.role === "rider" && <LinkBtn href="/taxi" kind="soft">{tr("جرّب تكسي مشترك", "Try a shared taxi")}</LinkBtn>}{s.notify ? <p role="status" className="rounded-2xl bg-sun-soft p-3 text-sm font-bold">{tr("سجلنا طلبك على هالجهاز. الإشعار نفسه لسا مش مبني.", "We saved your request on this device. The notification itself is not built yet.")}</p> : <Btn kind="soft" onClick={s.setNotify}>{tr("بلّغني لما ينضم حدا", "Tell me when someone joins")}</Btn>}</div><Link href="/setup" className="mt-2 inline-block min-h-11 font-bold text-road underline underline-offset-4">{tr("عدّل بياناتي", "Edit my details")}</Link></Card>}
      </div>
    </Screen>
  );
}
