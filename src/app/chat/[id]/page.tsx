"use client";
import { tr } from "@/lib/lang";
import { CarFront, EllipsisVertical, Lock } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bubble, ChatBar, Composer, Typing } from "@/components/ChatUi";
import { LangButton } from "@/components/Lang";
import { about, Avatar, Btn, Card, LinkBtn, Report, Screen } from "@/components/ui";
import { placeName } from "@/lib/areas";
import { chatReply, hasLongNumber } from "@/lib/chat";
import { pickupTime } from "@/lib/pickup";
import { student, useStore } from "@/lib/store";
import { DAY_NAMES, fmt, nextDay } from "@/lib/time";
import { by } from "@/lib/types";

const QUICK = () => [tr("وين نلتقي؟", "Where do we meet?"), tr("أي ساعة الطلعة؟", "What time do we leave?"), tr("رح أتأخر 5 دقايق", "I'm 5 minutes late"), tr("وصلت", "I'm here")];
const REPLY_MS = 1400;

/** Opens only after the other student accepts. Messages stay on this device, and the demo student's answers are simulated. */
export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const s = useStore();
  const router = useRouter();
  const [text, setText] = useState("");
  const [warn, setWarn] = useState(false);
  const [menu, setMenu] = useState(false);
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
      s.say(id, { me: false, text: chatReply(msgs.at(-1)!.text, { gender: mate.gender, meeting: placeName(trip.meeting), day: DAY_NAMES[day], pickup: fmt(pickupTime(start, mate.week[day]?.start, s.profile!.area)) }) });
    }, REPLY_MS);
    return () => clearTimeout(t);
    // One answer for each new message.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting, msgs.length]);

  const send = (raw: string) => {
    const t = raw.trim();
    if (!t || waiting) return;
    if (hasLongNumber(t)) return setWarn(true);
    setWarn(false); setText("");
    s.say(id, { me: true, text: t });
  };

  if (!mate) return <Screen title={tr("الدردشة", "Chat")} back="/matches" nav={false} width="read"><Card>{tr("ما لقينا هالزميل.", "We couldn't find this student.")}</Card></Screen>;
  if (!open) return (
    <Screen title={tr(`الدردشة مع ${mate.name}`, `Chat with ${mate.name}`)} back="/matches" nav={false} width="read">
      <div className="mx-auto grid max-w-sm justify-items-center gap-3 pt-[12dvh] text-center">
        <span className="relative"><Avatar name={mate.name} size={96} /><span className="absolute -bottom-1 -end-1 grid size-10 place-items-center rounded-full border-4 border-page bg-ink text-white"><Lock size={16} /></span></span>
        <h2 className="mt-2 text-2xl font-extrabold">{tr(`بتفتح الدردشة لما ${by(mate, "يوافق", "توافق")} ${mate.name}`, `The chat opens when ${mate.name} accepts`)}</h2>
        <p className="text-muted">{tr("ما حدا بقدر يراسلك أو تراسله قبل ما توافقوا إنتو الاثنين.", "Nobody can message you, and you can't message them, until you both agree.")}</p>
        {good.length > 0 ? <Btn className="mt-2" disabled={!!trip} onClick={() => s.ask(id, good)}>{trip ? tr("بنستنى الرد...", "Waiting for an answer...") : tr("اطلب تواصل", "Send request")}</Btn> : <LinkBtn href="/matches" kind="soft" className="mt-2">{tr("أوقاتكم مش قريبة، شوف زملاء ثانيين", "Times too far apart. See others")}</LinkBtn>}
      </div>
    </Screen>
  );
  const lastReply = msgs.findLastIndex((m) => !m.me);
  return (
    <Screen title={mate.name} nav={false} width="read" top={
      <ChatBar back="/matches" href={`/match/${id}`} picture={<Avatar name={mate.name} size={44} />} title={mate.name} sub={tr("محاكاة، الردود تلقائية", "Simulation, automatic replies")}>
        <Link href={`/trip/${id}`} aria-label={tr("افتح المشوار", "Open trip")} title={tr("افتح المشوار", "Open trip")} className="grid size-11 shrink-0 place-items-center rounded-full text-road hover:bg-road-soft"><CarFront size={23} /></Link>
        <div className="relative" onKeyDown={(e) => { if (e.key === "Escape") setMenu(false); }}>
          <button type="button" aria-label={tr("خيارات", "Options")} aria-expanded={menu} onClick={() => setMenu(!menu)} className="grid size-11 place-items-center rounded-full hover:bg-road-soft"><EllipsisVertical size={22} /></button>
          {menu && <><button type="button" tabIndex={-1} aria-hidden onClick={() => setMenu(false)} className="fixed inset-0 cursor-default" />
            <div className="rise absolute end-0 top-full grid w-72 justify-items-start rounded-2xl border border-line bg-white p-2 shadow-xl"><LangButton className="text-ink" /><div className="w-full px-2.5"><Report id={id} name={mate.name} onDone={() => router.push("/matches")} /></div></div></>}
        </div>
      </ChatBar>
    }>
      <div className="pb-32 pt-6">
        <div className="grid justify-items-center text-center"><Avatar name={mate.name} size={88} /><b className="mt-2 text-xl">{mate.name}</b><span className="text-sm text-muted">{about(mate)}</span>
          <p className="mt-4 rounded-xl bg-sun-soft px-4 py-2 text-sm">{tr(`${by(mate, "وافق", "وافقت")} ${mate.name} على طلبك. لا تبعت رقمك أو عنوان بيتك.`, `${mate.name} accepted your request. Don't send your number or home address.`)}</p></div>
        <div role="log" aria-label={tr(`الدردشة مع ${mate.name}`, `Chat with ${mate.name}`)} className="mt-3">
          {msgs.map((m, i) => <Bubble key={i} me={m.me} first={msgs[i - 1]?.me !== m.me} who={m.me ? tr("إنت", "You") : mate.name} at={m.at} seen={i < lastReply}>{m.text}</Bubble>)}
          {waiting && <Typing label={`${mate.name} ${by(mate, tr("عم يكتب", "is typing"), tr("عم تكتب", "is typing"))}`} />}
        </div>
        <div ref={end} className="scroll-mb-36" />
      </div>
      <Composer value={text} onChange={(v) => { setText(v); setWarn(false); }} onSend={send} busy={waiting} max={300} ideas={QUICK()} label={tr(`اكتب لـ ${mate.name}`, `Write to ${mate.name}`)} placeholder={tr("اكتب رسالة...", "Message...")}
        warn={warn ? tr("ما بعتناها، فيها رقم طويل. لسلامتك لا تشارك رقمك هون.", "Not sent. It has a long number. For your safety, don't share your number here.") : undefined} />
    </Screen>
  );
}
