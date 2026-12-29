"use client";
import { ArrowRight, Bot, CalendarDays, House, UserRound, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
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
  <span className="rounded-full bg-sun-soft px-2.5 py-1 text-xs font-bold text-[#6b4a00]">{text}</span>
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

export function Screen({ title, back, nav = true, needs = "schedule", children }: {
  title: string; back?: string; nav?: boolean; needs?: "nothing" | "profile" | "schedule"; children: React.ReactNode;
}) {
  const s = useStore();
  const router = useRouter();
  const path = usePathname();
  const missing = !s.ready ? null : needs !== "nothing" && !s.profile ? "/setup" : needs === "schedule" && !(s.confirmed && s.classes.length) ? "/schedule" : null;
  useEffect(() => { if (missing) router.replace(missing); }, [missing, router]);
  const show = s.ready && !missing;
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-2 bg-page/95 px-4 backdrop-blur">
        {back ? <Link href={back} aria-label="رجوع" className="-ms-2 grid size-11 place-items-center"><ArrowRight size={22} /></Link>
          : <img src="/brand/logo-mark.svg" alt="عطريقك" width={38} height={38} />}
        <h1 className="grow text-xl font-extrabold">{title}</h1>
      </header>
      <main className={`grow px-4 ${nav ? "pb-28" : "pb-8"}`}>{show ? children : <p className="py-20 text-center text-muted">لحظة...</p>}</main>
      {nav && (
        <nav aria-label="التنقل" className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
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
