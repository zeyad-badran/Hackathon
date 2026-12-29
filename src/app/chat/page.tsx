"use client";
import { tr } from "@/lib/lang";
import { ChevronLeft, Lock } from "lucide-react";
import Link from "next/link";
import { Ain } from "@/components/Ain";
import { Portrait } from "@/components/People";
import { Card, DemoTag, LinkBtn, Screen } from "@/components/ui";
import { student, useStore } from "@/lib/store";
import { by } from "@/lib/types";

/** Every chat in one place. A chat opens only after the other student accepts. */
export default function Chats() {
  const s = useStore();
  const rows = s.trips.flatMap((t) => { const mate = student(t.studentId); return mate ? [{ t, mate, last: s.chats[t.studentId]?.at(-1) }] : []; });
  const open = rows.filter((r) => r.t.status === "accepted");
  const pending = rows.filter((r) => r.t.status !== "accepted");
  return (
    <Screen title={tr("الدردشات", "Chats")} width="read">
      {!rows.length ? (
        <Card className="mt-2 px-6 py-8 text-center"><Ain pose="empty" size={170} className="mx-auto" /><h2 className="mt-2 text-xl font-extrabold">{tr("لسا ما عندك دردشات", "No chats yet")}</h2><p className="mx-auto mt-1 max-w-sm text-muted">{tr("ابعت طلب لزميل. أول ما يوافق، بتفتح الدردشة هون.", "Send a request to a student. When they accept, the chat opens here.")}</p><LinkBtn href="/matches" className="mx-auto mt-5 max-w-xs">{tr("شوف الزملاء", "See students")}</LinkBtn></Card>
      ) : <>
        <div className="flex items-center justify-between gap-3"><p className="text-muted">{tr("بتضل على جهازك بس.", "They stay on this device only.")}</p><DemoTag text={tr("محاكاة", "Simulation")} /></div>
        {open.length > 0 && <ul className="mt-3 grid grid-cols-1 gap-3">{open.map(({ mate, last }) => (
          <li key={mate.id} className="rise"><Link href={`/chat/${mate.id}`} className="flex items-center gap-3 rounded-3xl border border-line bg-white p-3 pe-4 transition hover:border-road active:scale-[.99]">
            <Portrait student={mate} className="size-16" />
            <span className="min-w-0 grow"><b className="block text-lg leading-7">{mate.name}</b><span className={`block truncate text-sm ${last ? "text-muted" : "font-bold text-road"}`}>{last ? `${last.me ? tr("إنت: ", "You: ") : ""}${last.text}` : tr(`${by(mate, "وافق", "وافقت")}. ابعت أول رسالة`, "Accepted. Send the first message")}</span></span>
            {!last && <span className="size-3 shrink-0 rounded-full border border-ink/20 bg-sun" aria-hidden />}<ChevronLeft size={20} aria-hidden className="shrink-0 text-muted ltr:rotate-180" />
          </Link></li>))}</ul>}
        {pending.length > 0 && <><h2 className="mb-2 mt-6 font-extrabold">{tr("بنستنى الموافقة", "Waiting for them to accept")}</h2><ul className="grid grid-cols-1 gap-3">{pending.map(({ mate }) => (
          <li key={mate.id} className="flex items-center gap-3 rounded-3xl border border-dashed border-line p-3 pe-4"><Portrait student={mate} className="size-14 opacity-60" /><span className="grow"><b className="block">{mate.name}</b><span className="text-sm text-muted">{tr(`بتفتح الدردشة لما ${by(mate, "يوافق", "توافق")}`, "The chat opens after they accept")}</span></span><Lock size={18} aria-hidden className="text-muted" /></li>))}</ul></>}
      </>}
    </Screen>
  );
}
