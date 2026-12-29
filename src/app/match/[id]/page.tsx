"use client";
import { useParams, useRouter } from "next/navigation";
import { CostCard } from "@/components/Cost";
import { Avatar, Btn, Card, DayRow, DemoTag, LinkBtn, Report, Screen } from "@/components/ui";
import { AREAS } from "@/lib/areas";
import { useFare, useStore } from "@/lib/store";
import { by } from "@/lib/types";

export default function MatchPage() {
  const { id } = useParams<{ id: string }>();
  const s = useStore();
  const router = useRouter();
  const fare = useFare(s.matches.find((x) => x.student.id === id)?.student.area);
  const m = s.matches.find((x) => x.student.id === id);
  const st = s.trips.find((t) => t.studentId === id)?.status;
  return (
    <Screen title="تفاصيل التوافق" back="/matches" nav={false} width="read">
      {!m ? <Card>ما في تطابق مع جدولك الحالي.</Card> : <div className="grid gap-4">
        <div className="flex items-center gap-4 pt-2"><Avatar name={m.student.name} size={72} /><div className="grow"><h2 className="text-2xl font-extrabold">{m.student.name}</h2><p className="text-muted">{AREAS[m.student.area].name} · {m.student.role === "driver" ? by(m.student, "معه سيارة", "معها سيارة") : by(m.student, "بده توصيلة", "بدها توصيلة")}</p></div><b className="text-4xl text-road"><bdi dir="ltr">{m.percent}%</bdi></b></div>
        <div className="flex gap-2"><DemoTag /><DemoTag text="بطاقة نموذج" /></div>
        <Card><h3 className="font-extrabold">كيف طلعت النسبة؟</h3><p className="mt-1 text-sm text-muted">{m.sameArea ? "نفس المنطقة، فبتنحسب كاملة." : "منطقة قريبة، فبتنحسب 60%."} وبنضربها بمعدل تقارب أوقاتكم بكل أيامك.</p><ul className="mt-2">{m.days.map((d) => <DayRow key={d.day} d={d} />)}</ul></Card>
        <CostCard mate={m.student} fare={fare} iDrive={s.profile?.role === "driver"} />
        {st === "accepted" ? <LinkBtn href={`/trip/${id}`}>صار في موافقة، افتح المشوار</LinkBtn> : <Btn disabled={!!st || !m.goodDays.length} onClick={() => s.ask(m.student.id, m.goodDays)}>{st ? "بنستنى الرد..." : "اطلب تواصل"}</Btn>}
        <p className="text-center text-sm text-muted">بيانات التواصل ما بتظهر إلا إذا وافق الطرفين.</p>
        <Report id={id} name={m.student.name} onDone={() => router.push("/matches")} />
      </div>}
    </Screen>
  );
}
