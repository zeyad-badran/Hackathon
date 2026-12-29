"use client";
import { tr } from "@/lib/lang";
import { SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Ain } from "@/components/Ain";
import { about, Avatar, Btn, Card, ChatBtn, Chip, DemoTag, LinkBtn, MatchRow, Screen, Sheet } from "@/components/ui";
import { jd, studentCar } from "@/lib/fare";
import { useFare, useStore } from "@/lib/store";
import { DAY_NAMES, dayShort } from "@/lib/time";
import { by, DAYS, type Day, type Match } from "@/lib/types";

const Percent = ({ value }: { value: number }) => (
  <span className="relative grid size-20 shrink-0 place-items-center" role="img" aria-label={tr(`نسبة التوافق ${value} بالمئة`, `${value} percent match`)}>
    <svg viewBox="0 0 80 80" className="absolute inset-0 -rotate-90" aria-hidden><circle cx="40" cy="40" r="35" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="7" /><circle cx="40" cy="40" r="35" fill="none" stroke="var(--color-sun)" strokeWidth="7" strokeLinecap="round" pathLength={100} strokeDasharray={`${value} 100`} /></svg>
    <b className="text-xl" aria-hidden><bdi dir="ltr">{value}%</bdi></b>
  </span>
);

/** The best match is the only one with a button here. The others open their details. */
function Best({ m }: { m: Match }) {
  const s = useStore();
  const { each } = studentCar(useFare(m.student.area), 1);
  const st = s.trips.find((t) => t.studentId === m.student.id)?.status;
  const { id, name } = m.student;
  return (
    <section className="rise rounded-3xl bg-ink p-5 text-white lg:sticky lg:top-24">
      <Link href={`/match/${id}`} className="block">
        <span className="rounded-full bg-sun px-3 py-1 text-sm font-extrabold text-ink">{tr("الأنسب إلك", "Your best match")}</span>
        <span className="mt-4 flex items-center gap-3">
          <Avatar name={name} size={56} />
          <span className="min-w-0 grow"><b className="block text-2xl font-extrabold">{name}</b><span className="block text-white/80">{about(m.student)}</span></span>
          <Percent value={m.percent} />
        </span>
        <span className="mt-4 flex gap-1.5" role="img" aria-label={tr("بناسبك: ", "Good days: ") + m.goodDays.map((d) => DAY_NAMES[d]).join(tr("، ", ", "))}>
          {m.days.map((d) => <span key={d.day} className={`grow rounded-lg py-1.5 text-center text-xs font-bold ${m.goodDays.includes(d.day) ? "bg-mint text-ink" : "bg-white/10 text-white/70"}`}>{dayShort(d.day)}</span>)}
        </span>
        <span className="mt-3 block text-white/85">{m.student.role === "driver" ? tr("بتدفع حوالي ", "You pay about ") : by(m.student, tr("بساعدك بالبنزين بـ ", "Helps with fuel: "), tr("بتساعدك بالبنزين بـ ", "Helps with fuel: "))}<b className="text-white">{jd(each)}</b>{tr(" بالمشوار", " a trip")}</span>
      </Link>
      <div className="mt-4 flex gap-2">
        {st === "accepted" ? <><LinkBtn href={`/trip/${id}`} kind="sun" className="min-w-0">{tr("افتح المشوار", "Open trip")}</LinkBtn><ChatBtn id={id} name={name} /></>
          : <Btn kind="sun" disabled={!!st || !m.goodDays.length} onClick={() => s.ask(id, m.goodDays)}>{st ? tr("بنستنى الرد...", "Waiting for an answer...") : m.goodDays.length ? tr("اطلب تواصل", "Send request") : tr("الأوقات مش قريبة كفاية", "Times are too far apart")}</Btn>}
      </div>
    </section>
  );
}

export default function Matches() {
  const s = useStore();
  const [day, setDay] = useState<Day | null>(null);
  const [near, setNear] = useState(false);
  const [filters, setFilters] = useState(false);
  const list = s.matches.filter((m) => (!day || m.goodDays.includes(day)) && (!near || m.sameArea)).slice(0, 10);
  const [best, ...rest] = list;
  const used = (day ? 1 : 0) + (near ? 1 : 0);
  const found = (n: number) => n === 1 ? tr("زميل واحد", "1 student") : n === 2 ? tr("زميلين", "2 students") : tr(`${n} زملاء`, `${n} students`);
  const note = (id: string) => { const st = s.trips.find((t) => t.studentId === id)?.status; return st === "accepted" ? tr("في موافقة ✓", "Accepted ✓") : st ? tr("بنستنى الرد", "Waiting") : undefined; };
  return (
    <Screen title={tr("زملاء بطريقك", "Students on your way")}>
      <div className="flex items-center gap-2">
        <p className="font-bold">{list.length ? found(list.length) : tr("ما في نتائج", "No results")}</p><DemoTag />
        <button type="button" onClick={() => setFilters(true)} className="ms-auto inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 font-bold transition hover:border-road active:scale-95"><SlidersHorizontal size={18} aria-hidden />{tr("فلترة", "Filter")}{used > 0 && <span className="grid size-6 place-items-center rounded-full bg-road text-xs text-white">{used}</span>}</button>
      </div>
      {best ? <div className="mt-3 grid gap-6 lg:grid-cols-[24rem_minmax(0,1fr)] lg:items-start">
        <Best m={best} />
        {rest.length > 0 && <section><h2 className="mb-2 text-lg font-extrabold">{tr("كمان بناسبوك", "Also a good fit")}</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">{rest.map((m) => <li key={m.student.id}><MatchRow m={m} note={note(m.student.id)} /></li>)}</ul></section>}
      </div> : (
        <Card className="text-center mt-4"><Ain pose="empty" size={170} className="mx-auto" /><b className="text-xl">{tr("لسا ما في زملاء بنفس دوامك بمنطقتك", "No students with your hours in your area yet")}</b><p className="mt-1 text-muted">{tr("بنبلّش بكم منطقة قريبة من الجامعة، وكل طالب جديد بزيد فرصتك.", "We are starting with a few areas near the university. Every new student improves your chances.")}</p>
          <div className="mx-auto mt-4 grid max-w-sm gap-2">{(day || near) && <Btn onClick={() => { setDay(null); setNear(false); }}>{tr("شيل الفلتر", "Clear filters")}</Btn>}{s.flex !== 60 && <Btn kind="soft" onClick={() => s.setFlex(60)}>{tr("وسّع الوقت لساعة", "Widen the time to 1 hour")}</Btn>}{s.profile?.role === "rider" && <LinkBtn href="/taxi" kind="soft">{tr("جرّب تكسي مشترك", "Try a shared taxi")}</LinkBtn>}{s.notify ? <p role="status" className="rounded-2xl bg-sun-soft p-3 text-sm font-bold">{tr("سجلنا طلبك على هالجهاز. الإشعار نفسه لسا مش مبني.", "We saved your request on this device. The notification itself is not built yet.")}</p> : <Btn kind="soft" onClick={s.setNotify}>{tr("بلّغني لما ينضم حدا", "Tell me when someone joins")}</Btn>}</div><Link href="/setup" className="mt-2 inline-block min-h-11 font-bold text-road underline underline-offset-4">{tr("عدّل بياناتي", "Edit my details")}</Link></Card>
      )}
      {filters && <Sheet title={tr("فلترة الزملاء", "Filter students")} onClose={() => setFilters(false)}>
        <h3 className="mb-2 mt-5 font-bold">{tr("أي يوم؟", "Which day?")}</h3>
        <div className="flex flex-wrap gap-2"><Chip autoFocus on={!day} onClick={() => setDay(null)}>{tr("كل الأيام", "All days")}</Chip>{DAYS.filter((d) => s.week[d]).map((d) => <Chip key={d} on={day === d} onClick={() => setDay(d)}>{DAY_NAMES[d]}</Chip>)}</div>
        <h3 className="mb-2 mt-5 font-bold">{tr("قديش بتقدر تتأخر أو تبكّر؟", "How early or late can you go?")}</h3>
        <div className="grid grid-cols-3 gap-2">{([[15, tr("ربع ساعة", "15 min")], [30, tr("نص ساعة", "30 min")], [60, tr("ساعة", "1 hour")]] as const).map(([x, t]) => <Chip key={x} on={s.flex === x} onClick={() => s.setFlex(x)}>{t}</Chip>)}</div>
        <label className="mt-5 flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-2xl bg-page px-4 font-bold">{tr("من منطقتي بس", "My area only")}<input type="checkbox" role="switch" checked={near} onChange={(e) => setNear(e.target.checked)} className="toggle" /></label>
        <Btn className="mt-5" onClick={() => setFilters(false)}>{list.length ? tr(`اعرض ${found(list.length)}`, `Show ${found(list.length)}`) : tr("ما في نتائج", "No results")}</Btn>
      </Sheet>}
    </Screen>
  );
}
