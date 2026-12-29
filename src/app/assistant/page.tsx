"use client";
import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Ain, AinFace } from "@/components/Ain";
import { Btn, Card, DemoTag, LinkBtn, MatchCard, Screen } from "@/components/ui";
import { localReply, type AgentReply } from "@/lib/localAgent";
import { student, useStore } from "@/lib/store";

type Msg = { from: "me" | "bot"; text: string; reply?: AgentReply };
const IDEAS = ["بدي حدا من الجبيهة يوم الأحد الساعة 8", "مين أنسب حدا إلي؟", "اكتبلي رسالة لأحسن زميل"];

export default function Assistant() {
  const s = useStore();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const asked = useRef<HTMLParagraphElement>(null);
  // Keeps the question at the top, so the answer is read from its first line.
  useEffect(() => { if (msgs.length) asked.current?.scrollIntoView({ block: "start" }); }, [msgs, busy]);

  async function send(raw: string) {
    const message = raw.trim();
    if (!message || busy || !s.query || !s.profile) return;
    const history = msgs.slice(-8).map(({ from, text }) => ({ from, text }));
    setMsgs((m) => [...m, { from: "me", text: message }]); setText(""); setBusy(true);
    let reply: AgentReply;
    try {
      const { area, role, gender, sameGenderOnly, week, flex, blocked, fare } = s.query;
      const r = await fetch("/api/agent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ history, message, name: s.profile.name, query: { area, role, gender, sameGenderOnly, week, flex, blocked, fare } }) });
      if (!r.ok) throw new Error();
      reply = await r.json();
    } catch { reply = localReply(message, s.query, s.profile.name); }
    setMsgs((m) => [...m, { from: "bot", text: reply.text, reply }]); setBusy(false);
  }

  return (
    <Screen title="اسأل عين" width="read">
      <div className="grid gap-3 pb-20" aria-live="polite">
        {!msgs.length && <div><div className="flex items-center gap-2 overflow-hidden rounded-3xl bg-sun py-4 pe-2 ps-5"><div className="grow"><h2 className="text-2xl font-extrabold">أنا عين. احكيلي شو بدك</h2><p className="mt-1">بدوّر بالزملاء وبجهزلك الرسالة. إنت اللي بتكبس إرسال.</p></div><Ain pose="assistant" size={136} /></div><div className="mt-4 grid gap-2">{IDEAS.map((i) => <button key={i} onClick={() => send(i)} className="min-h-12 rounded-2xl border border-line bg-white px-4 text-start font-bold hover:border-road">{i}</button>)}</div></div>}
        {msgs.map((m, i) => m.from === "me" ? <p key={i} ref={asked} className="ms-10 scroll-mt-20 justify-self-start rounded-3xl rounded-ss-md bg-ink px-4 py-2.5 text-white">{m.text}</p> : (
          <div key={i} className="grid gap-3">
            <div className="flex flex-row-reverse items-end gap-2 justify-self-end"><AinFace /><div className="rounded-3xl rounded-se-md border border-line bg-white px-4 py-2.5"><p>{m.text}</p>{m.reply?.mode === "local" && <p className="mt-1 text-xs text-muted">رد سريع بدون ذكاء اصطناعي</p>}</div></div>
            {m.reply?.matches.map((x) => <MatchCard key={x.student.id} m={x} />)}
            {m.reply?.draft && (() => {
              const d = m.reply.draft; const st = s.trips.find((t) => t.studentId === d.studentId)?.status;
              const good = s.matches.find((x) => x.student.id === d.studentId)?.goodDays ?? m.reply.matches.find((x) => x.student.id === d.studentId)?.goodDays ?? [];
              return <Card className="border-2 !border-road"><b>رسالة لـ {student(d.studentId)?.name}</b><p className="my-3 rounded-2xl bg-page p-3">{d.text}</p>{st === "accepted" ? <LinkBtn href={`/trip/${d.studentId}`}>صار في موافقة، افتح المشوار</LinkBtn> : <Btn disabled={!!st || !good.length} onClick={() => s.ask(d.studentId, good)}>{st ? "بنستنى الرد..." : "ابعت الطلب"}</Btn>}</Card>;
            })()}
            {!!m.reply?.matches.length && <div><DemoTag /></div>}
          </div>
        ))}
        {busy && <div role="status" className="flex items-center gap-2 justify-self-end rounded-3xl bg-sun py-1 pe-1 ps-4 font-bold"><span>عين عم بفكّر...</span><Ain pose="thinking" size={84} /></div>}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] bg-page px-4 py-3 lg:bottom-0 lg:start-[17rem] lg:pb-6">
        <div className="mx-auto flex max-w-[calc(28rem-2rem)] gap-2 lg:max-w-[44rem]"><input value={text} maxLength={500} onChange={(e) => setText(e.target.value)} aria-label="اكتب لعين" placeholder="اكتب هون..." className="h-12 min-w-0 grow rounded-2xl border border-line bg-white px-4" /><button aria-label="إرسال" disabled={!text.trim() || busy} className="grid size-12 shrink-0 place-items-center rounded-2xl bg-road text-white disabled:opacity-45"><ArrowUp /></button></div>
      </form>
    </Screen>
  );
}
