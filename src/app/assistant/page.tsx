"use client";
import { lang, tr } from "@/lib/lang";
import { useEffect, useRef, useState } from "react";
import { Ain, AinFace } from "@/components/Ain";
import { Bubble, ChatBar, Composer, Typing } from "@/components/ChatUi";
import { LangButton } from "@/components/Lang";
import { Btn, Card, DemoTag, LinkBtn, MatchRow, Screen } from "@/components/ui";
import { localReply, type AgentReply } from "@/lib/localAgent";
import { student, useStore } from "@/lib/store";

type Msg = { from: "me" | "bot"; text: string; at: number; reply?: AgentReply };
const IDEAS = () => [tr("بدي حدا من الجبيهة يوم الأحد الساعة 8", "I need someone from Jubeiha on Sunday at 8"), tr("مين أنسب حدا إلي؟", "Who is my best match?"), tr("اكتبلي رسالة لأحسن زميل", "Write a message to my best match")];

export default function Assistant() {
  const s = useStore();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const asked = useRef<HTMLDivElement>(null);
  // Keeps the question at the top, so the answer is read from its first line.
  useEffect(() => { if (msgs.length) asked.current?.scrollIntoView({ block: "start" }); }, [msgs, busy]);

  async function send(raw: string) {
    const message = raw.trim();
    if (!message || busy || !s.query || !s.profile) return;
    const history = msgs.slice(-8).map(({ from, text }) => ({ from, text }));
    setMsgs((m) => [...m, { from: "me", text: message, at: Date.now() }]); setText(""); setBusy(true);
    let reply: AgentReply;
    try {
      const { area, role, gender, sameGenderOnly, week, flex, blocked, fare } = s.query;
      const r = await fetch("/api/agent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ history, message, name: s.profile.name, lang: lang(), query: { area, role, gender, sameGenderOnly, week, flex, blocked, fare } }) });
      if (!r.ok) throw new Error();
      reply = await r.json();
    } catch { reply = localReply(message, s.query, s.profile.name); }
    setMsgs((m) => [...m, { from: "bot", text: reply.text, at: Date.now(), reply }]); setBusy(false);
  }

  return (
    <Screen title={tr("اسأل عين", "Ask Ain")} nav={false} width="read" top={
      <ChatBar back="/home" picture={<AinFace size={44} />} title={tr("عين", "Ain")} sub={busy ? tr("عم يكتب...", "is typing...") : tr("مساعدك بالمواصلات", "Your ride assistant")}><LangButton className="text-road hover:bg-road-soft" /></ChatBar>
    }>
      <div className="pb-36 pt-6" aria-live="polite">
        <div className="grid justify-items-center text-center"><span className="grid size-36 place-items-center rounded-full bg-sun"><Ain pose="assistant" size={116} /></span><h2 className="mt-3 text-2xl font-extrabold">{tr("أنا عين. احكيلي شو بدك", "I'm Ain. What do you need?")}</h2><p className="mt-1 max-w-xs text-balance text-muted">{tr("بدوّر بالزملاء وبجهزلك الرسالة. إنت اللي بتكبس إرسال.", "I look through the students and prepare the message. You are the one who sends it.")}</p></div>
        {msgs.map((m, i) => m.from === "me" ? <div key={i} ref={asked} className="scroll-mt-20"><Bubble me who={tr("إنت", "You")} at={m.at} seen={i < msgs.length - 1}>{m.text}</Bubble></div> : (
          <div key={i} className="grid grid-cols-1 gap-2">
            <Bubble me={false} who={tr("عين", "Ain")} at={m.at}>{m.text}{m.reply?.mode === "local" && <span className="block text-xs text-muted">{tr("رد سريع بدون ذكاء اصطناعي", "Quick answer, without AI")}</span>}</Bubble>
            {!!m.reply?.matches.length && <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">{m.reply.matches.map((x) => <li key={x.student.id}><MatchRow m={x} /></li>)}</ul>}
            {m.reply?.draft && (() => {
              const d = m.reply.draft; const st = s.trips.find((t) => t.studentId === d.studentId)?.status;
              const good = s.matches.find((x) => x.student.id === d.studentId)?.goodDays ?? m.reply.matches.find((x) => x.student.id === d.studentId)?.goodDays ?? [];
              return <Card className="border-2 !border-road"><b>{tr("رسالة لـ ", "Message to ")}{student(d.studentId)?.name}</b><p className="my-3 rounded-2xl bg-page p-3">{d.text}</p>{st === "accepted" ? <LinkBtn href={`/trip/${d.studentId}`}>{tr("صار في موافقة، افتح المشوار", "They accepted. Open the trip")}</LinkBtn> : <Btn disabled={!!st || !good.length} onClick={() => s.ask(d.studentId, good)}>{st ? tr("بنستنى الرد...", "Waiting for an answer...") : tr("ابعت الطلب", "Send request")}</Btn>}</Card>;
            })()}
            {!!m.reply?.matches.length && <div><DemoTag /></div>}
          </div>
        ))}
        {busy && <Typing label={tr("عين عم بفكّر...", "Ain is thinking...")} />}
      </div>
      <Composer value={text} onChange={setText} onSend={send} busy={busy} max={500} ideas={msgs.length ? [] : IDEAS()} label={tr("اكتب لعين", "Write to Ain")} placeholder={tr("اكتب لعين...", "Message Ain...")} />
    </Screen>
  );
}
