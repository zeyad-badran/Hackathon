"use client";
import Link from "next/link";
import { useState } from "react";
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
      <div className="mt-2 grid gap-3 lg:grid-cols-2 lg:gap-5">
        {list.slice(0, 10).map((m) => { const st = state(m.student.id); return (
          <MatchCard key={m.student.id} m={m} action={st === "accepted" ? <LinkBtn href={`/trip/${m.student.id}`} kind="soft">صار في موافقة، افتح المشوار</LinkBtn> : <Btn disabled={!!st || !m.goodDays.length} onClick={() => s.ask(m.student.id, m.goodDays)}>{st ? "بنستنى الرد..." : m.goodDays.length ? "اطلب تواصل" : "الأوقات مش قريبة كفاية"}</Btn>} />
        ); })}
        {!list.length && <Card className="text-center lg:col-span-2"><p>جرّب تشيل الفلتر، أو غيّر منطقتك أو جدولك.</p><Link href="/setup" className="mt-2 inline-block min-h-11 font-bold text-road underline underline-offset-4">عدّل بياناتي</Link></Card>}
      </div>
    </Screen>
  );
}
