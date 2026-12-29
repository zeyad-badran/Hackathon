"use client";
import { ArrowRight, Bot, CalendarDays, ChevronDown, House, MessageCircle, Moon, UserRound, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { InstallApp } from "@/components/Pwa";
import { AREAS } from "@/lib/areas";
import { gapScore } from "@/lib/matching";
import { useStore } from "@/lib/store";
import { DAY_NAMES, fmt, gapText, toMin } from "@/lib/time";
import { by, type DayMatch, type Match } from "@/lib/types";

const base = "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-5 text-base font-bold transition active:scale-[.98] disabled:opacity-45 disabled:active:scale-100";
const kinds = {
  main: "bg-road text-white hover:bg-road-dark",
  dark: "bg-ink text-white",
  sun: "bg-sun text-ink",
  soft: "border border-line bg-white text-ink hover:border-road",
  stop: "border border-stop/30 bg-white text-stop",
};
type Kind = keyof typeof kinds;
export const Btn = ({ kind = "main", className = "", ...p }: React.ComponentProps<"button"> & { kind?: Kind }) => (
  <button type="button" {...p} className={`${base} ${kinds[kind]} ${className}`} />
);
export const LinkBtn = ({ kind = "main", className = "", ...p }: React.ComponentProps<typeof Link> & { kind?: Kind }) => (
  <Link {...p} className={`${base} ${kinds[kind]} ${className}`} />
);

/** Sits next to the main action. The chat itself opens after the other student accepts. */
export const ChatBtn = ({ id, name }: { id: string; name: string }) => (
  <LinkBtn href={`/chat/${id}`} kind="soft" aria-label={`دردشة مع ${name}`} className="!w-auto shrink-0 !px-4 !text-road"><MessageCircle size={20} />دردشة</LinkBtn>
);

export const Chip = ({ on, className = "", ...p }: React.ComponentProps<"button"> & { on?: boolean }) => (
  <button type="button" aria-pressed={on} {...p}
    className={`min-h-11 rounded-xl border px-3 text-sm font-bold transition ${on ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-road"} ${className}`} />
);

export const Card = ({ className = "", ...p }: React.ComponentProps<"section">) => (
  <section {...p} className={`rounded-3xl border border-line bg-white p-4 ${className}`} />
);

export const DemoTag = ({ text = "بيانات تجريبية" }: { text?: string }) => (
  <span className="rounded-full bg-sun-soft px-2.5 py-1 text-xs font-bold text-[#3d4f00]">{text}</span>
);

export const Avatar = ({ name, size = 48 }: { name: string; size?: number }) => (
  <span aria-hidden className="grid shrink-0 place-items-center rounded-full bg-road-soft font-extrabold text-road-dark" style={{ width: size, height: size, fontSize: size * 0.42 }}>{name[0]}</span>
);

/** The brand's two roads. They join when the two times are close, and stay apart when they are not. */
export function Roads({ score, className = "" }: { score: number; className?: string }) {
  const gap = (1 - score) * 15;
  return (
    <svg viewBox="0 0 120 40" className={className} aria-hidden>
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
  const [word, color] = g === 1 ? ["ممتاز", "#2f8f4e"] : g === 0.6 ? ["مقبول", "#d98a00"] : g ? ["بعيد شوي", "#c2410c"] : ["ما بزبط", "#b3341f"];
  return <span className="inline-flex items-center gap-1.5 text-muted"><i aria-hidden className="size-2.5 rounded-full" style={{ background: color }} />{gapText(min)}، {word}</span>;
}

export function DayRow({ d }: { d: DayMatch }) {
  return (
    <li className="grid grid-cols-[4.5rem_1fr] items-center gap-3 border-t border-line py-3 first:border-0">
      <b>{DAY_NAMES[d.day]}</b>
      {d.theirs ? (
        <div className="flex items-center gap-3">
          <div className="grow text-sm leading-6">
            <div>الروحة {fmt(d.theirs.start)} <Gap min={d.startGap!} /></div>
            <div>الرجعة {fmt(d.theirs.end)} <Gap min={d.endGap!} /></div>
          </div>
          <Roads score={d.score} className="w-20 shrink-0" />
        </div>
      ) : <span className="text-sm text-muted">ما عنده دوام هاليوم</span>}
    </li>
  );
}

/** Days when both go home late, which is when transport is hardest to find. */
const lateDays = (m: Match) => m.days.filter((d) => d.theirs && d.score >= 0.6 && toMin(d.mine.end) >= 960 && toMin(d.theirs.end) >= 960).length;

export function MatchCard({ m, action }: { m: Match; action?: React.ReactNode }) {
  return (
    <Card className="rise">
      <Link href={`/match/${m.student.id}`} className="flex items-center gap-3">
        <Avatar name={m.student.name} />
        <div className="min-w-0 grow">
          <h3 className="text-lg font-extrabold leading-7">{m.student.name}</h3>
          <p className="text-sm text-muted">{AREAS[m.student.area].name}{m.sameArea ? "، منطقتك" : "، قريبة منك"} · {m.student.role === "driver" ? by(m.student, "معه سيارة", "معها سيارة") : by(m.student, "بده توصيلة", "بدها توصيلة")}</p>
        </div>
        <span className="text-3xl font-extrabold text-road" aria-label={`نسبة التوافق ${m.percent} بالمئة`}><bdi dir="ltr">{m.percent}%</bdi></span>
      </Link>
      <ul className="mt-3 flex gap-1.5" aria-label="الأيام">
        {m.days.map((d) => (
          <li key={d.day} className={`grow rounded-lg py-1.5 text-center text-xs font-bold ${d.score >= 0.6 ? "bg-road-soft text-road-dark" : "bg-page text-muted"}`}>
            {DAY_NAMES[d.day].replace("ال", "")}{d.score >= 0.6 ? " ✓" : ""}
          </li>
        ))}
      </ul>
      {lateDays(m) > 0 && <p className="mt-3 flex items-center gap-2 text-sm font-bold text-road-dark"><Moon size={16} />بترجعوا سوا بعد الأربعة</p>}
      <details className="group mt-2">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1 text-sm font-bold text-road [&::-webkit-details-marker]:hidden">ليش {m.student.name}؟<ChevronDown size={16} className="transition group-open:rotate-180" /></summary>
        <p className="text-sm text-muted">{m.sameArea ? "نفس منطقتك." : "منطقة قريبة، فبننزّل النسبة لـ 60%."} وهاد الفرق بينكم كل يوم:</p>
        <ul>{m.days.map((d) => <DayRow key={d.day} d={d} />)}</ul>
      </details>
      {action && <div className="mt-2">{action}</div>}
    </Card>
  );
}

const NAV = [
  { href: "/home", label: "الرئيسية", Icon: House },
  { href: "/matches", label: "زملاء", Icon: Users },
  { href: "/assistant", label: "المساعد", Icon: Bot },
  { href: "/trips", label: "مشاويري", Icon: CalendarDays },
  { href: "/me", label: "حسابي", Icon: UserRound },
];

/** The tab that was open before, so the highlight slides from it to the new one. */
let lastTab = -1;

/** The floating glass bar on phones and tablets. */
function TabBar({ path }: { path: string }) {
  const now = NAV.findIndex((n) => n.href === path);
  const [at, setAt] = useState(lastTab < 0 ? now : lastTab);
  useEffect(() => {
    lastTab = now;
    const id = requestAnimationFrame(() => setAt(now));
    return () => cancelAnimationFrame(id);
  }, [now]);
  return (
    <nav aria-label="التنقل" className="pointer-events-none fixed inset-x-0 bottom-0 z-10 px-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] lg:hidden">
      <ul className="glass pointer-events-auto relative mx-auto flex max-w-md rounded-[1.75rem] p-1.5">
        {at >= 0 && <li aria-hidden role="presentation" className="glass-tab absolute inset-y-1.5 start-1.5 rounded-[1.375rem] bg-sun" style={{ width: "calc((100% - .75rem) / 5)", transform: `translateX(${at * -100}%)` }} />}
        {NAV.map(({ href, label, Icon }) => {
          const on = path === href;
          return <li key={href} className="relative grow basis-0"><Link href={href} aria-current={on ? "page" : undefined} className={`flex h-14 flex-col items-center justify-center gap-1 rounded-[1.375rem] text-xs font-bold text-ink transition active:scale-95 ${on ? "" : "hover:bg-white/40"}`}><Icon size={22} strokeWidth={on ? 2.5 : 2} />{label}</Link></li>;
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
        <h2 id="promise" className="text-2xl font-extrabold">قبل ما تبعت الطلب</h2>
        <p className="mt-1 text-muted">أكتر إشي بخوّف الطلاب إنه الثاني يتأخر. زميلك رح يشوف وعدك.</p>
        <label className="mt-4 flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border border-line px-4 font-bold"><input autoFocus type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} className="size-6 accent-(--color-road)" />بوعد ألتزم بالوقت</label>
        <p className="mb-2 mt-4 font-bold">إذا تأخر زميلي، بستنى لحد:</p>
        <div className="grid grid-cols-3 gap-2">{PATIENCE.map((x) => <Chip key={x} on={min === x} onClick={() => setMin(x)}>{x === 15 ? "15 دقيقة" : `${x} دقايق`}</Chip>)}</div>
        <Btn className="mt-5" disabled={!on} onClick={() => s.promise(min)}>ابعت الطلب</Btn>
        <Btn kind="soft" className="mt-2" onClick={() => s.promise(null)}>إلغاء</Btn>
      </div>
    </div>
  );
}

const REASONS = ["ما بلتزم بالوقت", "سلوك مش مريح", "شكله مش طالب", "إشي ثاني"];
export function Report({ id, name, onDone }: { id: string; name: string; onDone: () => void }) {
  const s = useStore();
  const [open, setOpen] = useState(false);
  if (!open) return <button className="min-h-11 text-sm text-muted underline underline-offset-4" onClick={() => setOpen(true)}>إبلاغ أو حظر</button>;
  return (
    <Card className="rise"><b>شو المشكلة مع {name}؟</b>
      <div className="mt-3 grid grid-cols-2 gap-2">{REASONS.map((r) => <Chip key={r} onClick={() => { s.block(id); onDone(); }}>{r}</Chip>)}</div>
      <p className="mt-3 text-sm text-muted">بنخفيه عنك فوراً وبنلغي المشاوير معه. بالنسخة الحقيقية بيوصل البلاغ لفريق المتابعة.</p>
      <button className="min-h-11 font-bold underline underline-offset-4" onClick={() => setOpen(false)}>رجوع</button>
    </Card>
  );
}

const WIDTH = { form: "lg:max-w-xl", read: "lg:max-w-3xl", wide: "lg:max-w-6xl" };

/** The page frame. Phones get tabs at the bottom, large screens get a side menu. */
export function Screen({ title, back, nav = true, needs = "schedule", width = "wide", foot, children }: {
  title: string; back?: string; nav?: boolean; needs?: "nothing" | "profile" | "card" | "schedule"; width?: keyof typeof WIDTH; /** Fills the full width under the page content. */ foot?: React.ReactNode; children: React.ReactNode;
}) {
  const s = useStore();
  const router = useRouter();
  const path = usePathname();
  const planned = s.confirmed && s.classes.length > 0;
  const missing = !s.ready || needs === "nothing" ? null : !s.profile ? "/setup" : needs !== "profile" && !s.card ? "/verify" : needs === "schedule" && !planned ? "/schedule" : null;
  useEffect(() => { if (missing) router.replace(missing); }, [missing, router]);
  const show = s.ready && !missing;
  const side = s.ready && !!s.profile && !!s.card && planned;
  const here = (href: string) => path === href || (href === "/matches" && path.startsWith("/match/")) || (href === "/trips" && path.startsWith("/trip/"));
  return (
    <div className={side ? "lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]" : ""}>
      {side && (
        <aside className="sticky top-0 hidden h-dvh flex-col bg-ink p-5 text-white lg:flex">
          <Link href="/" className="px-2 py-3"><img src="/brand/logo-full-dark.png" alt="عطريقك" className="w-40" /></Link>
          <nav aria-label="القائمة" className="mt-6"><ul className="grid gap-1.5">
            {NAV.map(({ href, label, Icon }) => <li key={href}><Link href={href} aria-current={here(href) ? "page" : undefined} className={`flex min-h-12 items-center gap-3 rounded-2xl px-4 font-bold ${here(href) ? "bg-sun text-ink" : "text-white/80 hover:bg-white/10 hover:text-white"}`}><Icon size={21} />{label}</Link></li>)}
          </ul></nav>
          <div className="mt-auto grid gap-3"><InstallApp className="bg-white/10 text-white" /><p className="px-2 text-sm text-white/65">نسخة تجريبية. الزملاء والمشاوير محاكاة.</p></div>
        </aside>
      )}
      <div className="min-w-0">
      <div className={`mx-auto flex w-full max-w-md flex-col ${foot ? "" : "min-h-dvh"} ${WIDTH[width]}`}>
        <header className="sticky top-0 z-10 flex h-16 items-center gap-2 bg-page/95 px-4 backdrop-blur lg:h-20 lg:px-8">
          {back ? <Link href={back} aria-label="رجوع" className="-ms-2 grid size-11 place-items-center"><ArrowRight size={22} /></Link>
            : <img src="/brand/logo-mark.svg" alt="عطريقك" width={38} height={38} className={side ? "lg:hidden" : ""} />}
          <h1 className="grow text-xl font-extrabold lg:text-2xl">{title}</h1>
        </header>
        <main className={`grow px-4 lg:px-8 lg:pb-12 ${nav && !foot ? "pb-28" : "pb-8"}`}>{show ? children : <p className="py-20 text-center text-muted">لحظة...</p>}</main>
      </div>
      {show && foot}
      </div>
      <PromiseSheet />
      {nav && <TabBar path={path} />}
    </div>
  );
}
