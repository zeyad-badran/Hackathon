"use client";
import { ArrowUp, Lock } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Avatar, Btn, Card, DemoTag, LinkBtn, Report, Screen } from "@/components/ui";
import { chatReply, hasLongNumber } from "@/lib/chat";
import { pickupTime } from "@/lib/pickup";
import { student, useStore } from "@/lib/store";
import { DAY_NAMES, fmt, nextDay } from "@/lib/time";
import { by } from "@/lib/types";

const QUICK = ["وين نلتقي؟", "أي ساعة الطلعة؟", "رح أتأخر 5 دقايق", "وصلت"];
const REPLY_MS = 1400;

/** Opens only after the other student accepts. Messages stay on this device, and the demo student's answers are simulated. */
export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const s = useStore();
  const router = useRouter();
  const [text, setText] = useState("");
  const [warn, setWarn] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const mate = student(id);
  const trip = s.trips.find((t) => t.studentId === id);
  const open = trip?.status === "accepted";
  const good = s.matches.find((m) => m.student.id === id)?.goodDays ?? [];
  const msgs = s.chats[id] ?? [];
  const waiting = open && !!msgs.at(-1)?.me;

  useEffect(() => { if (msgs.length) end.current?.scrollIntoView({ block: "end" }); }, [msgs.length]);
  useEffect(() => {
    if (!waiting || !mate || !trip || !s.profile) return;
    const t = setTimeout(() => {
      const day = nextDay(trip.days.filter((d) => !trip.off.includes(d))) ?? trip.days[0];
      const start = s.week[day]?.start ?? mate.week[day]?.start ?? "08:00";
      s.say(id, { me: false, text: chatReply(msgs.at(-1)!.text, { gender: mate.gender, meeting: trip.meeting, day: DAY_NAMES[day], pickup: fmt(pickupTime(start, mate.week[day]?.start, s.profile!.area)) }) });
    }, REPLY_MS);
    return () => clearTimeout(t);
    // One answer for each new message.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting, msgs.length]);

  const send = (raw: string) => {
    const t = raw.trim();
    if (!t) return;
    if (hasLongNumber(t)) return setWarn(true);
    setWarn(false); setText("");
    s.say(id, { me: true, text: t });
  };

  if (!mate) return <Screen title="الدردشة" back="/matches" nav={false} width="read"><Card>ما لقينا هالزميل.</Card></Screen>;
  if (!open) return (
    <Screen title={`الدردشة مع ${mate.name}`} back="/matches" nav={false} width="read">
      <div className="mx-auto grid max-w-sm justify-items-center gap-3 pt-[12dvh] text-center">
        <span className="relative"><Avatar name={mate.name} size={96} /><span className="absolute -bottom-1 -end-1 grid size-10 place-items-center rounded-full border-4 border-page bg-ink text-white"><Lock size={16} /></span></span>
        <h2 className="mt-2 text-2xl font-extrabold">بتفتح الدردشة لما {by(mate, "يوافق", "توافق")} {mate.name}</h2>
        <p className="text-muted">ما حدا بقدر يراسلك أو تراسله قبل ما توافقوا إنتو الاثنين.</p>
        {good.length > 0 ? <Btn className="mt-2" disabled={!!trip} onClick={() => s.ask(id, good)}>{trip ? "بنستنى الرد..." : "اطلب تواصل"}</Btn> : <LinkBtn href="/matches" kind="soft" className="mt-2">أوقاتكم مش قريبة، شوف زملاء ثانيين</LinkBtn>}
      </div>
    </Screen>
  );
  return (
    <Screen title={mate.name} back="/matches" nav={false} width="read">
      <div className="flex flex-wrap items-center justify-between gap-2"><DemoTag text="محاكاة، الردود تلقائية" /><LinkBtn href={`/trip/${id}`} kind="soft" className="!min-h-11 !w-auto !px-4 !text-sm">افتح المشوار</LinkBtn></div>
      <div className="grid gap-2 pb-44 pt-4" role="log" aria-label={`الدردشة مع ${mate.name}`}>
        {!msgs.length && <div className="grid justify-items-center gap-2 py-8 text-center"><Avatar name={mate.name} size={72} /><b className="text-xl">{by(mate, "وافق", "وافقت")} {mate.name}. اتفقوا على التفاصيل</b><p className="text-sm text-muted">لا تبعت رقمك أو عنوان بيتك.</p></div>}
        {msgs.map((m, i) => <p key={i} className={`rise w-fit max-w-[82%] whitespace-pre-wrap rounded-3xl px-4 py-2.5 [overflow-wrap:anywhere] ${m.me ? "justify-self-start rounded-ss-md bg-road text-white" : "justify-self-end rounded-se-md border border-line bg-white"}`}><span className="sr-only">{m.me ? "إنت: " : `${mate.name}: `}</span>{m.text}</p>)}
        {waiting && <p className="flex w-fit gap-1.5 justify-self-end rounded-3xl rounded-se-md border border-line bg-white px-4 py-4"><span className="sr-only">{mate.name} {by(mate, "عم يكتب", "عم تكتب")}</span>{[0, 1, 2].map((i) => <i key={i} aria-hidden className="size-2 animate-bounce rounded-full bg-road" style={{ animationDelay: `${i * 0.14}s` }} />)}</p>}
        {msgs.length > 0 && <div className="mt-4"><Report id={id} name={mate.name} onDone={() => router.push("/matches")} /></div>}
        <div ref={end} className="scroll-mb-44" />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-page from-80% to-transparent px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-6 lg:start-[17rem] lg:px-8 lg:pb-6">
        <div className="mx-auto max-w-[26rem] lg:max-w-[44rem]">
          {warn && <p role="alert" className="mb-2 rounded-2xl bg-ink px-4 py-2.5 text-sm font-bold text-white">ما بعتناها، فيها رقم طويل. لسلامتك لا تشارك رقمك هون.</p>}
          <div className="-mx-4 mb-2 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">{QUICK.map((q) => <button key={q} type="button" disabled={waiting} onClick={() => send(q)} className="min-h-11 shrink-0 rounded-full border border-line bg-white px-4 text-sm font-bold transition hover:border-road active:scale-95 disabled:opacity-45">{q}</button>)}</div>
          <div className="flex gap-2"><input value={text} maxLength={300} onChange={(e) => { setText(e.target.value); setWarn(false); }} aria-label={`اكتب لـ ${mate.name}`} placeholder={`اكتب لـ ${mate.name}...`} autoComplete="off" enterKeyHint="send" className="h-12 min-w-0 grow rounded-2xl border border-line bg-white px-4" /><button aria-label="إرسال" disabled={!text.trim() || waiting} className="grid size-12 shrink-0 place-items-center rounded-2xl bg-road text-white transition active:scale-95 disabled:opacity-45"><ArrowUp /></button></div>
        </div>
      </form>
    </Screen>
  );
}
