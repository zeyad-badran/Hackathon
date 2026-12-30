"use client";
import { tr } from "@/lib/lang";
import { useParams, useRouter } from "next/navigation";
import { CostCard } from "@/components/Cost";
import { Avatar, Btn, Card, ChatBtn, DayRow, DemoTag, LinkBtn, Report, Screen } from "@/components/ui";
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
    <Screen title={tr("تفاصيل التوافق", "Match details")} back="/matches" nav={false} width="read">
      {!m ? <Card>{tr("ما في تطابق مع جدولك الحالي.", "No match with your current schedule.")}</Card> : <div className="grid gap-4">
        <div className="flex items-center gap-4 pt-2"><Avatar name={m.student.name} size={72} /><div className="grow"><h2 className="text-2xl font-extrabold">{m.student.name}</h2><p className="text-muted">{AREAS[m.student.area].name} · {m.student.role === "driver" ? by(m.student, tr("معه سيارة", "Has a car"), tr("معها سيارة", "Has a car")) : by(m.student, tr("بده توصيلة", "Needs a ride"), tr("بدها توصيلة", "Needs a ride"))}</p></div><b className="text-4xl text-road"><bdi dir="ltr">{m.percent}%</bdi></b></div>
        <div className="flex gap-2"><DemoTag /><DemoTag text={tr("بطاقة نموذج", "Sample card")} /></div>
        <Card><h3 className="font-extrabold">{tr("كيف طلعت النسبة؟", "Where does the number come from?")}</h3><p className="mt-1 text-sm text-muted">{m.sameArea ? tr("نفس المنطقة، فبتنحسب كاملة.", "Same area, so it counts in full.") : tr("منطقة قريبة، فبتنحسب 60%.", "A nearby area, so it counts for 60%.")}{tr(" وبنضربها بمعدل تقارب أوقاتكم بكل أيامك.", " We multiply that by how close your times are, on average, over all your days.")}</p><ul className="mt-2">{m.days.map((d) => <DayRow key={d.day} d={d} />)}</ul></Card>
        <CostCard mate={m.student} fare={fare} iDrive={s.profile?.role === "driver"} />
        <div className="flex gap-2">{st === "accepted" ? <LinkBtn href={`/trip/${id}`} className="min-w-0">{tr("افتح المشوار", "Open trip")}</LinkBtn> : <Btn kind="send" disabled={!!st || !m.goodDays.length} onClick={() => s.ask(m.student.id, m.goodDays)}>{st ? tr("بنستنى الرد...", "Waiting for an answer...") : tr("اطلب تواصل", "Send request")}</Btn>}{m.goodDays.length > 0 && <ChatBtn id={id} name={m.student.name} />}</div>
        <p className="text-center text-sm text-muted">{tr("الدردشة وبيانات التواصل ما بتفتح إلا إذا وافق الطرفين.", "The chat and contact details open only when you both agree.")}</p>
        <Report id={id} name={m.student.name} onDone={() => router.push("/matches")} />
      </div>}
    </Screen>
  );
}
