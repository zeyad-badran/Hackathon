"use client";
import { ArrowRight, ArrowUp, CheckCheck } from "lucide-react";
import Link from "next/link";
import { tr } from "@/lib/lang";
import { fmt } from "@/lib/time";

/** The top of a chat: back, picture, name and one line under it. */
export const ChatBar = ({ back, picture, title, sub, href, children }: { back: string; picture: React.ReactNode; title: string; sub: string; /** Opens when the name is pressed. */ href?: string; children?: React.ReactNode }) => {
  const who = <>{picture}<span className="min-w-0"><h1 className="truncate text-lg font-extrabold leading-6">{title}</h1><span className="block truncate text-xs leading-5 text-muted">{sub}</span></span></>;
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-1 border-b border-line bg-white px-2 lg:h-20 lg:px-6">
      <Link href={back} aria-label={tr("رجوع", "Back")} className="grid size-11 shrink-0 place-items-center"><ArrowRight size={22} className="ltr:rotate-180" /></Link>
      {href ? <Link href={href} className="flex min-w-0 grow items-center gap-3">{who}</Link> : <div className="flex min-w-0 grow items-center gap-3">{who}</div>}
      {children}
    </header>
  );
};

const clock = (at: number) => { const d = new Date(at); return fmt(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`); };

/** Mine are violet at the end side, the others are white at the start side. The first of a group has the small corner. */
export const Bubble = ({ me, first = true, who, at, seen, children }: { me: boolean; first?: boolean; who: string; at?: number; seen?: boolean; children: React.ReactNode }) => (
  <div className={`rise flow-root w-fit max-w-[80%] rounded-[1.25rem] px-3.5 py-2 leading-7 [overflow-wrap:anywhere] ${first ? "mt-3" : "mt-1"} ${me ? `ms-auto bg-road text-white ${first ? "rounded-se-md" : ""}` : `me-auto bg-white shadow-[0_1px_2px_rgb(35_25_66/0.12)] ${first ? "rounded-ss-md" : ""}`}`}>
    <span className="sr-only">{who}: </span><span dir="auto" className="whitespace-pre-wrap">{children}</span>
    {at && <span className={`float-end ms-3 mt-2 inline-flex items-center gap-1 text-[0.6875rem] leading-4 ${me ? "text-white/85" : "text-muted"}`}>{clock(at)}{me && <CheckCheck size={15} aria-hidden className={seen ? "text-sun" : ""} />}</span>}
  </div>
);

export const Typing = ({ label }: { label: string }) => (
  <p role="status" className="me-auto mt-3 flex w-fit gap-1.5 rounded-[1.25rem] rounded-ss-md bg-white px-4 py-4 shadow-[0_1px_2px_rgb(35_25_66/0.12)]"><span className="sr-only">{label}</span>{[0, 1, 2].map((i) => <i key={i} aria-hidden className="size-2 animate-bounce rounded-full bg-mint" style={{ animationDelay: `${i * 0.14}s` }} />)}</p>
);

/** The bar at the bottom. The ready messages hide while the student writes. */
export function Composer({ value, onChange, onSend, busy, label, placeholder, max, ideas, warn }: { value: string; onChange: (v: string) => void; onSend: (v: string) => void; busy: boolean; label: string; placeholder: string; max: number; ideas: string[]; warn?: string }) {
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSend(value); }} className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white px-3 pb-[calc(.625rem+env(safe-area-inset-bottom))] pt-2.5 lg:start-[17rem] lg:px-8">
      <div className="mx-auto max-w-3xl lg:max-w-[44rem]">
        {warn && <p role="alert" className="mb-2 rounded-2xl bg-ink px-4 py-2.5 text-sm font-bold text-white">{warn}</p>}
        {!value && !busy && ideas.length > 0 && <div className="-mx-3 mb-2.5 flex gap-2 overflow-x-auto px-3 [scrollbar-width:none]">{ideas.map((q) => <button key={q} type="button" onClick={() => onSend(q)} className="min-h-11 shrink-0 rounded-full bg-road-soft px-4 text-sm font-bold text-road-dark transition active:scale-95">{q}</button>)}</div>}
        <div className="flex items-center gap-2">
          <input value={value} maxLength={max} onChange={(e) => onChange(e.target.value)} aria-label={label} placeholder={placeholder} autoComplete="off" enterKeyHint="send" className="h-12 min-w-0 grow rounded-full border border-line bg-page px-5" />
          <button aria-label={tr("إرسال", "Send")} disabled={!value.trim() || busy} className="grid size-12 shrink-0 place-items-center rounded-full bg-road text-white transition active:scale-95 disabled:bg-line disabled:text-muted"><ArrowUp /></button>
        </div>
      </div>
    </form>
  );
}
