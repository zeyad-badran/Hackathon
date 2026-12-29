"use client";
import { tr } from "@/lib/lang";
import { CalendarDays, CarTaxiFront, ChartColumn, ChevronDown, HandCoins, IdCard, LayoutGrid, Menu, MessageCircle, QrCode, Sparkles, TableProperties, UserRound, Users, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { AinIcon } from "@/components/Ain";
import { LangButton } from "@/components/Lang";
import { useEffect, useRef, useState } from "react";

const SECTIONS = () => [["#services", tr("شو بتعمل؟", "What it does")], ["#how", tr("كيف بتزبط؟", "How it works")], ["#safe", tr("الأمان", "Safety")]];
const GROUPS = (): { t: string; links: [string, string, LucideIcon | typeof AinIcon][] }[] => [
  { t: tr("المشوار", "Trip"), links: [["/matches", tr("زملاء من منطقتك", "Students from your area"), Users], ["/trips", tr("مشاويري", "My trips"), CalendarDays], ["/chat", tr("الدردشات", "Chats"), MessageCircle], ["/assistant", tr("اسأل عين", "Ask Ain"), AinIcon], ["/cost", tr("حاسبة الأجرة", "Fare calculator"), HandCoins], ["/taxi", tr("تكسي مشترك", "Shared taxi"), CarTaxiFront]] },
  { t: tr("حسابك", "Your account"), links: [["/schedule", tr("جدولك", "Your schedule"), TableProperties], ["/verify", tr("بطاقة الجامعة", "University card"), IdCard], ["/me", tr("حسابي", "My account"), UserRound]] },
  { t: tr("جرّب", "Try it"), links: [["/demo", tr("تجربة جاهزة", "Ready-made demo"), Sparkles], ["/qr", tr("على تلفونك", "On your phone"), QrCode]] },
  { t: tr("للجامعة", "For the university"), links: [["/impact", tr("لوحة الجامعة", "University dashboard"), ChartColumn]] },
];

const Groups = ({ onPick }: { onPick: () => void }) => GROUPS().map((g) => (
  <div key={g.t} className="lg:border-s lg:border-white/10 lg:ps-8 lg:first:border-0 lg:first:ps-0">
    <p className="mb-1 font-bold text-sun">{g.t}</p>
    <ul>{g.links.map(([href, label, Icon]) => (
      <li key={href}><Link href={href} onClick={onPick} className="group flex min-h-12 items-center gap-3 font-bold text-white"><Icon size={22} strokeWidth={1.75} className="shrink-0 text-mint" /><span className="underline-offset-4 group-hover:underline">{label}</span></Link></li>
    ))}</ul>
  </div>
));

/** The bar on the start page. "الكل" opens every page of the app. */
export function SiteHeader({ start }: { start: { href: string; label: string } }) {
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const all = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const wide = matchMedia("(min-width: 1024px)");
    const swap = () => { setOpen(false); menu.current?.close(); };
    wide.addEventListener("change", swap);
    if (!open) return () => wide.removeEventListener("change", swap);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); all.current?.focus(); } };
    const out = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", out);
    return () => { wide.removeEventListener("change", swap); document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", out); };
  }, [open]);
  const link = "flex h-full items-center px-4 font-bold text-white underline-offset-8 hover:underline";
  return (
    <header ref={bar} className="sticky top-0 z-20 h-[calc(4.5rem+env(safe-area-inset-top))] border-b border-white/10 bg-ink pt-[env(safe-area-inset-top)] text-white">
      <div className="mx-auto flex h-full max-w-6xl items-center gap-3 px-5 lg:gap-6 lg:px-8">
        <Link href="/" className="shrink-0"><img src="/brand/logo-full-dark.png" alt={tr("عطريقك", "3aTareeqak")} className="h-11 w-auto" /></Link>
        <nav aria-label={tr("أقسام الصفحة", "Page sections")} className="hidden h-full lg:flex">
          {SECTIONS().map(([href, label]) => <a key={href} href={href} className={link}>{label}</a>)}
          <button ref={all} type="button" aria-expanded={open} aria-controls="all-pages" onClick={() => setOpen(!open)} className={`my-auto flex h-11 items-center gap-2 rounded-xl px-4 font-bold hover:bg-white/10 ${open ? "bg-white/10" : ""}`}><LayoutGrid size={19} />{tr("الكل", "All pages")}<ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} /></button>
        </nav>
        <LangButton className="ms-auto text-white hover:bg-white/10" />
        <Link href={start.href} className="inline-flex min-h-11 items-center rounded-full bg-sun px-5 max-[379px]:hidden font-bold text-ink">{start.label}</Link>
        <button type="button" aria-label={tr("القائمة", "Menu")} onClick={() => menu.current?.showModal()} className="-me-2 grid size-11 place-items-center lg:hidden"><Menu size={26} /></button>
      </div>
      {open && (
        <nav id="all-pages" aria-label={tr("كل الصفحات", "All pages")} className="fly absolute inset-x-0 top-full border-b border-white/10 bg-ink shadow-[0_16px_36px_rgb(11_6_24/.5)]">
          <div className="mx-auto grid max-w-6xl grid-cols-4 px-8 py-9"><Groups onPick={() => setOpen(false)} /></div>
        </nav>
      )}
      <dialog ref={menu} aria-label={tr("القائمة", "Menu")} className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-ink pt-[env(safe-area-inset-top)] text-white">
        <div className="sticky top-0 flex h-[4.5rem] items-center justify-between border-b border-white/10 bg-ink px-5"><img src="/brand/logo-full-dark.png" alt={tr("عطريقك", "3aTareeqak")} className="h-11 w-auto" /><button type="button" autoFocus aria-label={tr("إغلاق", "Close")} onClick={() => menu.current?.close()} className="-me-2 grid size-11 place-items-center"><X size={26} /></button></div>
        <div className="grid gap-7 px-5 py-7 sm:grid-cols-2"><Groups onPick={() => menu.current?.close()} /></div>
      </dialog>
    </header>
  );
}
