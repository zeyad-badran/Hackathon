"use client";
import { tr } from "@/lib/lang";
import { ArrowRight, CalendarDays, CarFront, ChevronDown, House, MessageCircle, Moon, UserRound, Users, Hand, MapPin } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LangButton } from "@/components/Lang";
import { AinIcon, Loading } from "@/components/Ain";
import { Portrait } from "@/components/People";
import { InstallApp } from "@/components/Pwa";
import { AREAS } from "@/lib/areas";
import { jd, studentCar } from "@/lib/fare";
import { gapScore } from "@/lib/matching";
import { useFare, useStore } from "@/lib/store";
import { DAY_NAMES, dayShort, fmt, gapText, toMin } from "@/lib/time";
import { by, type DayMatch, type Match } from "@/lib/types";

const base = "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 text-base font-bold transition active:scale-[.98] disabled:opacity-45 disabled:active:scale-100";
const kinds = {
  main: "bg-road text-white hover:bg-road-dark",
  dark: "bg-ink text-white",
  sun: "bg-sun text-ink",
  /** Everything that sends something: a message, a request, a share. */
  send: "glass-send",
  soft: "border border-line bg-white text-ink hover:border-road",
  stop: "border border-stop/30 bg-white text-stop",
};
type Kind = keyof typeof kinds;
/** A paper plane that flies in the reading direction. */
const Plane = ({ size }: { size: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden className="plane rtl:-scale-x-100"><path d="M4.6 4.2L20.2 11.3Q21.6 12 20.2 12.7L4.6 19.8Q3 20.4 3.4 18.8L4.9 13.4L12.5 12L4.9 10.6L3.4 5.2Q3 3.6 4.6 4.2Z" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" /></svg>
);

/** The round plane at the end of every button that sends. */
export const SendDot = () => <span aria-hidden className="send-dot max-[359px]:hidden -me-3 ms-1 grid size-8 shrink-0 place-items-center rounded-full"><Plane size={17} /></span>;

/** The message box: one pill with the round send button inside it. */
export const Composer = ({ disabled, ...p }: React.ComponentProps<"input">) => (
  <div className="flex min-w-0 grow items-center rounded-full border border-line bg-white p-1 shadow-[0_8px_24px_-14px_rgb(35_25_66/.5)] transition focus-within:border-road focus-within:ring-2 focus-within:ring-road/30">
    <input {...p} className="h-11 min-w-0 grow bg-transparent px-4 !outline-none" />
    <button aria-label={tr("إرسال", "Send")} disabled={disabled} className="glass-send grid size-11 shrink-0 place-items-center rounded-full transition active:scale-90 disabled:opacity-60"><Plane size={22} /></button>
  </div>
);

export const Btn = ({ kind = "main", className = "", children, ...p }: React.ComponentProps<"button"> & { kind?: Kind }) => (
  <button type="button" {...p} className={`${base} ${kinds[kind]} ${className}`}>{children}{kind === "send" && !p.disabled && <SendDot />}</button>
);
export const LinkBtn = ({ kind = "main", className = "", ...p }: React.ComponentProps<typeof Link> & { kind?: Kind }) => (
  <Link {...p} className={`${base} ${kinds[kind]} ${className}`} />
);

/** Sits next to the main action. The chat itself opens after the other student accepts. */
export const ChatBtn = ({ id, name }: { id: string; name: string }) => (
  <LinkBtn href={`/chat/${id}`} kind="soft" aria-label={tr(`دردشة مع ${name}`, `Chat with ${name}`)} className="!w-auto shrink-0 !px-4 !text-road"><MessageCircle size={20} />{tr("دردشة", "Chat")}</LinkBtn>
);

export const Chip = ({ on, className = "", ...p }: React.ComponentProps<"button"> & { on?: boolean }) => (
  <button type="button" aria-pressed={on} {...p}
    className={`min-h-11 rounded-xl border px-3 text-sm font-bold transition ${on ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-road"} ${className}`} />
);

export const Card = ({ className = "", ...p }: React.ComponentProps<"section">) => (
  <section {...p} className={`rounded-3xl border border-line bg-white p-4 ${className}`} />
);

export const DemoTag = ({ text = tr("بيانات تجريبية", "Demo data") }: { text?: string }) => (
  <span className="rounded-full bg-sun-soft px-2.5 py-1 text-xs font-bold text-[#3d4f00]">{text}</span>
);

export const Avatar = ({ name, size = 48 }: { name: string; size?: number }) => (
  <span aria-hidden className="grid shrink-0 place-items-center rounded-full bg-road-soft font-extrabold text-road-dark" style={{ width: size, height: size, fontSize: size * 0.42 }}>{name[0]}</span>
);

/** The brand's two roads. They join when the two times are close, and stay apart when they are not. */
export function Roads({ score, className = "" }: { score: number; className?: string }) {
  const gap = (1 - score) * 15;
  return (
    <svg viewBox="0 0 120 40" className={`ltr:-scale-x-100 ${className}`} aria-hidden>
      <path d={`M116 5C84 5 78 ${20 - gap} 44 ${20 - gap}H8`} fill="none" stroke="var(--color-sun)" strokeWidth="6" strokeLinecap="round" />
      <path d={`M116 35C84 35 78 ${20 + gap} 44 ${20 + gap}H8`} fill="none" stroke="var(--color-road)" strokeWidth="6" strokeLinecap="round" />
      {score >= 0.6 && <circle cx="8" cy="20" r="7" fill="var(--color-ink)" />}
    </svg>
  );
}

/** How close two times are, in words and colour. It uses the same rule as the percentage. */
function Gap({ min }: { min: number }) {
  const { flex } = useStore();
  const g = gapScore(min, flex);
  const [word, color] = g === 1 ? [tr("ممتاز", "great"), "#2f8f4e"] : g === 0.6 ? [tr("مقبول", "okay"), "#d98a00"] : g ? [tr("بعيد شوي", "a bit far"), "#c2410c"] : [tr("ما بزبط", "too far"), "#b3341f"];
  return <span className="inline-flex items-center gap-1.5 text-muted"><i aria-hidden className="size-2.5 rounded-full" style={{ background: color }} />{gapText(min)}{tr("، ", ", ")}{word}</span>;
}

export function DayRow({ d }: { d: DayMatch }) {
  return (
    <li className="grid grid-cols-[4.5rem_1fr] ltr:grid-cols-[5.5rem_1fr] items-center gap-3 border-t border-line py-3 first:border-0">
      <b>{DAY_NAMES[d.day]}</b>
      {d.theirs ? (
        <div className="flex items-center gap-3">
          <div className="grow text-sm leading-6">
            <div>{tr("الروحة ", "Going ")}{fmt(d.theirs.start)} <Gap min={d.startGap!} /></div>
            <div>{tr("الرجعة ", "Return ")}{fmt(d.theirs.end)} <Gap min={d.endGap!} /></div>
          </div>
          <Roads score={d.score} className="w-20 shrink-0" />
        </div>
      ) : <span className="text-sm text-muted">{tr("ما عنده دوام هاليوم", "No classes this day")}</span>}
    </li>
  );
}

/** Days when both go home late, which is when transport is hardest to find. */
const lateDays = (m: Match) => m.days.filter((d) => d.theirs && d.score >= 0.6 && toMin(d.mine.end) >= 960 && toMin(d.theirs.end) >= 960).length;

export function MatchCard({ m, best, action }: { m: Match; best?: boolean; action?: React.ReactNode }) {
  const fare = useFare(m.student.area);
  const { each } = studentCar(fare, 1);
  return (
    <Card className="rise">
      <Link href={`/match/${m.student.id}`} className="flex items-center gap-3">
        <Portrait student={m.student} className="size-20" />
        <div className="min-w-0 grow">
          <h3 className="flex flex-wrap items-center gap-x-2 text-xl font-extrabold leading-8">{m.student.name}{best && <span className="rounded-full bg-sun px-2.5 text-xs leading-6">{tr("الأنسب", "Best fit")}</span>}</h3>
          <p className="flex items-center gap-1.5 text-sm text-muted"><MapPin size={15} className="shrink-0 text-road" aria-hidden /><span>{AREAS[m.student.area].name}{m.sameArea ? tr("، منطقتك", ", your area") : tr("، قريبة منك", ", close to you")}</span></p>
          <p className="flex items-center gap-1.5 text-sm text-muted">{m.student.role === "driver" ? <CarFront size={15} className="shrink-0 text-road" aria-hidden /> : <Hand size={15} className="shrink-0 text-road" aria-hidden />}{m.student.role === "driver" ? by(m.student, tr("معه سيارة", "Has a car"), tr("معها سيارة", "Has a car")) : by(m.student, tr("بده توصيلة", "Needs a ride"), tr("بدها توصيلة", "Needs a ride"))}</p>
        </div>
        <span className="shrink-0 text-center"><bdi dir="ltr" className="block text-3xl font-extrabold leading-9 text-road">{m.percent}%</bdi><span className="text-xs text-muted">{tr("توافق", "match")}</span></span>
      </Link>
      <ul className="mt-3 flex gap-1.5" aria-label={tr("الأيام", "Days")}>
        {m.days.map((d) => (
          <li key={d.day} className={`grow rounded-lg py-1.5 text-center text-xs font-bold ${d.score >= 0.6 ? "bg-road-soft text-road-dark" : "bg-page text-muted"}`}>
            {dayShort(d.day)}{d.score >= 0.6 ? " ✓" : ""}
          </li>
        ))}
      </ul>
      <p className="mt-3 flex items-baseline justify-between gap-2 rounded-xl bg-sun-soft px-3 py-2">{m.student.role === "driver" ? <><span>{tr("بتدفع حوالي ", "You pay about ")}<b>{jd(each)}</b></span><span className="text-sm">{tr("بدل ", "instead of ")}{jd(fare)}</span></> : <span>{tr(`${by(m.student, "بساعدك", "بتساعدك")} بالبنزين بـ `, "Helps with fuel: ")}<b>{jd(each)}</b></span>}</p>
      {lateDays(m) > 0 && <p className="mt-3 flex items-center gap-2 text-sm font-bold text-road-dark"><Moon size={16} />{tr("بترجعوا سوا بعد الأربعة", "You both go home after 4 PM")}</p>}
      <details className="group mt-2">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1 text-sm font-bold text-road [&::-webkit-details-marker]:hidden">{tr("ليش ", "Why ")}{m.student.name}{tr("؟", "?")}<ChevronDown size={16} className="transition group-open:rotate-180" /></summary>
        <p className="text-sm text-muted">{m.sameArea ? tr("نفس منطقتك.", "Your area.") : tr("منطقة قريبة، فبننزّل النسبة لـ 60%.", "A nearby area, so we lower the match to 60%.")}{tr(" وهاد الفرق بينكم كل يوم:", " This is the difference between you each day:")}</p>
        <ul>{m.days.map((d) => <DayRow key={d.day} d={d} />)}</ul>
      </details>
      {action && <div className="mt-2">{action}</div>}
    </Card>
  );
}

/** A panel from the bottom on phones, and in the middle on large screens. */
export const Sheet = ({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) => (
  <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-30 grid items-end bg-ink/60 lg:place-items-center" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }}>
    <div className="rise max-h-dvh w-full overflow-y-auto rounded-t-3xl bg-white p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] lg:max-w-md lg:rounded-3xl"><h2 className="text-2xl font-extrabold">{title}</h2>{children}</div>
  </div>
);

const NAV = () => [
  { href: "/home", label: tr("الرئيسية", "Home"), Icon: House },
  { href: "/matches", label: tr("زملاء", "Students"), Icon: Users },
  { href: "/chat", label: tr("دردشة", "Chat"), Icon: MessageCircle },
  { href: "/assistant", label: tr("اسأل عين", "Ask Ain"), Icon: AinIcon },
  { href: "/trips", label: tr("مشاويري", "My trips"), Icon: CalendarDays },
  { href: "/me", label: tr("حسابي", "Me"), Icon: UserRound },
];

/** Students who accepted and have no messages yet. */
const useNewChats = () => { const s = useStore(); return s.trips.filter((t) => t.status === "accepted" && !s.chats[t.studentId]?.length).length; };
const newText = (n: number) => tr(n === 1 ? "، دردشة جديدة" : `، ${n} دردشات جديدة`, n === 1 ? ", 1 new chat" : `, ${n} new chats`);

/** The tab that was open before, so the highlight slides from it to the new one. */
let lastTab = -1;

/** The floating glass bar on phones and tablets. */
function TabBar({ path }: { path: string }) {
  const now = NAV().findIndex((n) => n.href === path);
  const fresh = useNewChats();
  const [at, setAt] = useState(lastTab < 0 ? now : lastTab);
  useEffect(() => {
    lastTab = now;
    const id = requestAnimationFrame(() => setAt(now));
    return () => cancelAnimationFrame(id);
  }, [now]);
  return (
    <nav aria-label={tr("التنقل", "Navigation")} className="pointer-events-none fixed inset-x-0 bottom-0 z-10 px-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] lg:hidden">
      <ul className="glass pointer-events-auto relative mx-auto flex max-w-md rounded-[1.75rem] p-1.5">
        {at >= 0 && <li aria-hidden role="presentation" className="glass-tab absolute inset-y-1.5 start-1.5 rounded-[1.375rem] bg-sun" style={{ width: "calc((100% - .75rem) / 6)", transform: `translateX(${at * tr(-100, 100)}%)` }} />}
        {NAV().map(({ href, label, Icon }) => {
          const on = path === href;
          return <li key={href} className="relative grow basis-0"><Link href={href} aria-current={on ? "page" : undefined} className={`flex h-14 flex-col items-center justify-center gap-1 whitespace-nowrap rounded-[1.375rem] text-[.6875rem] font-bold max-[359px]:tracking-tight text-ink transition min-[400px]:text-xs active:scale-95 ${on ? "" : "hover:bg-white/40"}`}><span className="relative"><Icon size={22} strokeWidth={on ? 2.5 : 2} />{href === "/chat" && fresh > 0 && <span aria-hidden data-testid="new-chat" className="absolute -end-1 -top-0.5 size-3 rounded-full border-2 border-white bg-road" />}</span><span>{label}{href === "/chat" && fresh > 0 && <span className="sr-only">{newText(fresh)}</span>}</span></Link></li>;
        })}
      </ul>
    </nav>
  );
}

const PATIENCE = [5, 10, 15];
/** Asked once, before the first request. Keeping to the time was the top worry in our survey. */
function PromiseSheet() {
  const s = useStore();
  const [on, setOn] = useState(false);
  const [min, setMin] = useState(5);
  if (!s.queue.length) return null;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="promise" className="fixed inset-0 z-30 grid items-end bg-ink/60 lg:place-items-center" onKeyDown={(e) => { if (e.key === "Escape") s.promise(null); }}>
      <div className="rise w-full rounded-t-3xl bg-white p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] lg:max-w-md lg:rounded-3xl">
        <h2 id="promise" className="text-2xl font-extrabold">{tr("قبل ما تبعت الطلب", "Before you send the request")}</h2>
        <p className="mt-1 text-muted">{tr("أكتر إشي بخوّف الطلاب إنه الثاني يتأخر. زميلك رح يشوف وعدك.", "What worries students most is that the other person is late. Your classmate will see your promise.")}</p>
        <label className="mt-4 flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border border-line px-4 font-bold"><input autoFocus type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} className="size-6 accent-(--color-road)" />{tr("بوعد ألتزم بالوقت", "I promise to be on time")}</label>
        <p className="mb-2 mt-4 font-bold">{tr("إذا تأخر زميلي، بستنى لحد:", "If my classmate is late, I will wait up to:")}</p>
        <div className="grid grid-cols-3 gap-2">{PATIENCE.map((x) => <Chip key={x} on={min === x} onClick={() => setMin(x)}>{x === 15 ? tr("15 دقيقة", "15 min") : tr(`${x} دقايق`, `${x} min`)}</Chip>)}</div>
        <Btn kind="send" className="mt-5" disabled={!on} onClick={() => s.promise(min)}>{tr("ابعت الطلب", "Send request")}</Btn>
        <Btn kind="soft" className="mt-2" onClick={() => s.promise(null)}>{tr("إلغاء", "Cancel")}</Btn>
      </div>
    </div>
  );
}

const REASONS = () => [tr("ما بلتزم بالوقت", "Is not on time"), tr("سلوك مش مريح", "Uncomfortable behaviour"), tr("شكله مش طالب", "Doesn't seem to be a student"), tr("إشي ثاني", "Something else")];
export function Report({ id, name, onDone }: { id: string; name: string; onDone: () => void }) {
  const s = useStore();
  const [open, setOpen] = useState(false);
  if (!open) return <button className="min-h-11 text-sm text-muted underline underline-offset-4" onClick={() => setOpen(true)}>{tr("إبلاغ أو حظر", "Report or block")}</button>;
  return (
    <Card className="rise"><b>{tr("شو المشكلة مع ", "What is the problem with ")}{name}{tr("؟", "?")}</b>
      <div className="mt-3 grid grid-cols-2 gap-2">{REASONS().map((r) => <Chip key={r} onClick={() => { s.block(id); onDone(); }}>{r}</Chip>)}</div>
      <p className="mt-3 text-sm text-muted">{tr("بنخفيه عنك فوراً وبنلغي المشاوير معه. بالنسخة الحقيقية بيوصل البلاغ لفريق المتابعة.", "We hide them from you right away and cancel your trips together. In the real version, the report goes to a review team.")}</p>
      <button className="min-h-11 font-bold underline underline-offset-4" onClick={() => setOpen(false)}>{tr("رجوع", "Back")}</button>
    </Card>
  );
}

const WIDTH = { form: "lg:max-w-xl", read: "lg:max-w-3xl", wide: "md:max-w-3xl lg:max-w-6xl" };

/** The page frame. Phones get tabs at the bottom, large screens get a side menu. */
export function Screen({ title, back, nav = true, needs = "schedule", width = "wide", head, foot, children }: {
  title: string; back?: string; nav?: boolean; needs?: "nothing" | "profile" | "card" | "schedule"; width?: keyof typeof WIDTH; /** Fills the full width between the header and the page content. */ head?: React.ReactNode; /** Fills the full width under the page content. */ foot?: React.ReactNode; children: React.ReactNode;
}) {
  const s = useStore();
  const router = useRouter();
  const path = usePathname();
  const planned = s.confirmed && s.classes.length > 0;
  const missing = !s.ready || needs === "nothing" ? null : !s.profile ? "/setup" : needs !== "profile" && !s.card ? "/verify" : needs === "schedule" && !planned ? "/schedule" : null;
  useEffect(() => { if (missing) router.replace(missing); }, [missing, router]);
  const show = s.ready && !missing;
  const side = s.ready && !!s.profile && !!s.card && planned;
  const here = (href: string) => path === href || (href === "/matches" && path.startsWith("/match/")) || (href === "/trips" && path.startsWith("/trip/")) || (href === "/chat" && path.startsWith("/chat/"));
  const fresh = useNewChats();
  const full = head !== undefined;
  const bar = (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-2 bg-page/95 px-4 backdrop-blur lg:h-20 lg:px-8">
      {back ? <Link href={back} aria-label={tr("رجوع", "Back")} className="-ms-2 grid size-11 place-items-center"><ArrowRight size={22} className="ltr:rotate-180" /></Link>
        : <img src="/brand/logo-mark.svg" alt={tr("عطريقك", "3aTareeqak")} width={38} height={38} className={side ? "lg:hidden" : ""} />}
      <h1 className="min-w-0 grow text-xl font-extrabold leading-7 lg:text-2xl">{title}</h1>
      <LangButton className="text-road hover:bg-road-soft" />
    </header>
  );
  return (
    <div className={side ? "lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]" : ""}>
      {side && (
        <aside className="sticky top-0 hidden h-dvh flex-col bg-ink p-5 text-white lg:flex">
          <Link href="/" className="px-2 py-3"><img src="/brand/logo-full-dark.png" alt={tr("عطريقك", "3aTareeqak")} className="w-40" /></Link>
          <nav aria-label={tr("القائمة", "Menu")} className="mt-6"><ul className="grid gap-1.5">
            {NAV().map(({ href, label, Icon }) => <li key={href}><Link href={href} aria-current={here(href) ? "page" : undefined} className={`flex min-h-12 items-center gap-3 rounded-2xl px-4 font-bold ${here(href) ? "bg-sun text-ink" : "text-white/80 hover:bg-white/10 hover:text-white"}`}><Icon size={21} />{label}{href === "/chat" && fresh > 0 && <><span aria-hidden className={`ms-auto size-3 rounded-full ${here(href) ? "bg-road" : "bg-mint"}`} /><span className="sr-only">{newText(fresh)}</span></>}</Link></li>)}
          </ul></nav>
          <div className="mt-auto grid gap-3"><InstallApp className="bg-white/10 text-white" /><p className="px-2 text-sm text-white/65">{tr("نسخة تجريبية. الزملاء والمشاوير محاكاة.", "Demo version. Students and trips are simulated.")}</p></div>
        </aside>
      )}
      <div className="min-w-0">
      {full && bar}
      {show && head}
      <div className={`mx-auto flex w-full max-w-md flex-col ${full ? "md:max-w-3xl" : ""} ${foot ? "" : "min-h-dvh"} ${WIDTH[width]}`}>
        {!full && bar}
        <main className={`grow px-4 lg:px-8 lg:pb-12 ${nav && !foot ? "pb-28" : "pb-8"}`}>{show ? children : <Loading text={tr("لحظة...", "One moment...")} />}</main>
      </div>
      {show && foot}
      </div>
      <PromiseSheet />
      {nav && <TabBar path={path} />}
    </div>
  );
}
