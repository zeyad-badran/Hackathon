"use client";
import { ArrowRight, Bot, CalendarDays, House, UserRound, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { InstallApp } from "@/components/Pwa";
import { AREAS } from "@/lib/areas";
import { useStore } from "@/lib/store";
import { DAY_NAMES, fmt, gapText } from "@/lib/time";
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

export function DayRow({ d }: { d: DayMatch }) {
  return (
    <li className="grid grid-cols-[4.5rem_1fr] items-center gap-3 border-t border-line py-3 first:border-0">
      <b>{DAY_NAMES[d.day]}</b>
      {d.theirs ? (
        <div className="flex items-center gap-3">
          <div className="grow text-sm leading-6">
            <div>الروحة {fmt(d.theirs.start)} <span className="text-muted">({gapText(d.startGap!)})</span></div>
            <div>الرجعة {fmt(d.theirs.end)} <span className="text-muted">({gapText(d.endGap!)})</span></div>
          </div>
          <Roads score={d.score} className="w-20 shrink-0" />
        </div>
      ) : <span className="text-sm text-muted">ما عنده دوام هاليوم</span>}
    </li>
  );
}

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
      {action && <div className="mt-3">{action}</div>}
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

const WIDTH = { form: "lg:max-w-xl", read: "lg:max-w-3xl", wide: "lg:max-w-6xl" };

/** The page frame. Phones get tabs at the bottom, large screens get a side menu. */
export function Screen({ title, back, nav = true, needs = "schedule", width = "wide", children }: {
  title: string; back?: string; nav?: boolean; needs?: "nothing" | "profile" | "card" | "schedule"; width?: keyof typeof WIDTH; children: React.ReactNode;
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
      <div className={`mx-auto flex min-h-dvh w-full max-w-md flex-col ${WIDTH[width]}`}>
        <header className="sticky top-0 z-10 flex h-16 items-center gap-2 bg-page/95 px-4 backdrop-blur lg:h-20 lg:px-8">
          {back ? <Link href={back} aria-label="رجوع" className="-ms-2 grid size-11 place-items-center"><ArrowRight size={22} /></Link>
            : <img src="/brand/logo-mark.svg" alt="عطريقك" width={38} height={38} className={side ? "lg:hidden" : ""} />}
          <h1 className="grow text-xl font-extrabold lg:text-2xl">{title}</h1>
        </header>
        <main className={`grow px-4 lg:px-8 lg:pb-12 ${nav ? "pb-28" : "pb-8"}`}>{show ? children : <p className="py-20 text-center text-muted">لحظة...</p>}</main>
      </div>
      {nav && (
        <nav aria-label="التنقل" className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
          <ul className="mx-auto flex max-w-md">
            {NAV.map(({ href, label, Icon }) => {
              const on = path === href;
              return <li key={href} className="grow basis-0"><Link href={href} aria-current={on ? "page" : undefined} className={`flex h-16 flex-col items-center justify-center gap-1 text-xs font-bold ${on ? "text-road" : "text-muted"}`}><Icon size={22} strokeWidth={on ? 2.6 : 2} />{label}</Link></li>;
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
