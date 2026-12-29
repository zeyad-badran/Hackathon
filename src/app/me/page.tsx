"use client";
import { tr } from "@/lib/lang";
import { BadgeCheck, Ban, CalendarDays, ChartColumn, ChevronDown, ChevronLeft, FlaskConical, IdCard, ShieldCheck, Trash2, UserRoundPen, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Ain } from "@/components/Ain";
import { InstallApp } from "@/components/Pwa";
import { Btn, Screen, Sheet } from "@/components/ui";
import { AREAS } from "@/lib/areas";
import { student, useStore } from "@/lib/store";

const Icon = ({ I, stop }: { I: LucideIcon; stop?: boolean }) => <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-xl ${stop ? "bg-stop/10 text-stop" : "bg-road-soft text-road"}`}><I size={20} /></span>;
const row = "flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-start font-bold transition hover:bg-page";

/** A line that opens its text in place. */
const Fold = ({ I, title, children }: { I: LucideIcon; title: string; children: React.ReactNode }) => (
  <li><details className="group"><summary className={`${row} list-none [&::-webkit-details-marker]:hidden`}><Icon I={I} /><span className="grow">{title}</span><ChevronDown size={18} aria-hidden className="text-muted transition group-open:rotate-180" /></summary><div className="px-4 pb-4">{children}</div></details></li>
);
const Group = ({ title, children }: { title: string; children: React.ReactNode }) => <section><h2 className="mb-2 text-lg font-extrabold">{title}</h2><ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">{children}</ul></section>;

/** Like a government app account: a cover, the person on top of it, their card, quick access, then the settings. */
export default function Me() {
  const s = useStore();
  const router = useRouter();
  const [sure, setSure] = useState(false);
  const p = s.profile;
  const facts = p ? [
    [tr("المنطقة", "Area"), AREAS[p.area].name],
    [tr("المواصلات", "Transport"), p.role === "driver" ? tr("معي سيارة", "I have a car") : tr("بدي توصيلة", "I need a ride")],
    [tr("زملاء وافقوا", "Accepted"), s.trips.filter((t) => t.status === "accepted").length],
    [tr("مشاوير تجريبية خلصت", "Demo trips done"), s.trips.reduce((t, x) => t + x.done, 0)],
  ] : [];
  const quick: [string, string, LucideIcon][] = [["/setup", tr("بياناتي", "My details"), UserRoundPen], ["/schedule", tr("جدولي", "My schedule"), CalendarDays], ["/verify", tr("فحص البطاقة", "Card check"), IdCard]];
  return (
    <Screen title={tr("حسابي", "My account")} needs="card" head={<div aria-hidden className="h-40 bg-ink bg-cover bg-[center_60%] lg:h-52" style={{ backgroundImage: "linear-gradient(rgb(35 25 66 / .1), rgb(35 25 66 / .55)), url(/brand/hero-map.webp)" }} />}>
      {p && <div className="relative -mt-12 grid gap-7">
        <section className="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-[0_10px_30px_rgb(35_25_66/0.14)]">
          <span className="grid size-[4.5rem] shrink-0 place-items-center overflow-hidden rounded-full bg-road-soft"><Ain pose={p.gender === "f" ? "girl" : "boy"} size={62} /></span>
          <div className="min-w-0"><h2 className="truncate text-2xl font-extrabold leading-9">{tr("أهلاً، ", "Hi, ")}{p.name}</h2><p className="flex items-center gap-1.5 text-sm text-muted">{s.card === "read" ? <><BadgeCheck size={17} aria-hidden className="text-road" />{tr("تم فحص البطاقة", "Card checked")}</> : <><IdCard size={17} aria-hidden />{tr("بطاقة نموذج", "Sample card")}</>}</p></div>
        </section>

        <section><h2 className="mb-2 text-lg font-extrabold">{tr("بطاقتي بالتطبيق", "My app card")}</h2>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-road to-ink p-5 text-white rtl:bg-gradient-to-br">
            <div className="flex items-start justify-between gap-3"><b className="truncate text-2xl font-extrabold">{p.name}</b><img src="/brand/logo-mark-dark.svg" alt={tr("عطريقك", "3aTareeqak")} width={44} height={44} /></div>
            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4">{facts.map(([k, v]) => <div key={k}><dt className="text-sm text-white/80">{k}</dt><dd className="text-lg font-extrabold">{v}</dd></div>)}</dl>
            {p.sameGenderOnly && <p className="mt-4 w-fit rounded-full bg-white/15 px-3 py-1 text-sm font-bold">{tr("نفس الجنس فقط", "Same gender only")}</p>}
          </div></section>

        <section><h2 className="mb-2 text-lg font-extrabold">{tr("الوصول السريع", "Quick access")}</h2>
          <ul className="grid grid-cols-3 gap-3">{quick.map(([href, label, I]) => <li key={href}><Link href={href} className="grid min-h-28 content-center justify-items-center gap-2 rounded-3xl border border-line bg-white p-2 text-center text-sm font-bold transition hover:border-road active:scale-95"><Icon I={I} />{label}</Link></li>)}</ul></section>

        <Group title={tr("عن التطبيق", "About the app")}>
          <Fold I={ShieldCheck} title={tr("خصوصيتك", "Your privacy")}><ul className="grid list-disc gap-1 ps-5 text-sm text-muted"><li>{tr("بياناتك محفوظة على هالجهاز بس.", "Your data stays on this device only.")}</li><li>{tr("بطاقتك بتنقرأ على جهازك، وصورتها ورقمك الجامعي ما بنحفظهم.", "Your card is read on your device. We don't keep the photo or your university number.")}</li><li>{tr("بنعرض اسمك الأول ومنطقتك العامة، بدون عنوان.", "We show your first name and general area, never an address.")}</li><li>{tr("صورة الجدول ما بنخزنها عنا. بتروح لخدمة الذكاء الاصطناعي عشان تنقرأ.", "We don't store your schedule photo. It goes to an AI service to be read.")}</li><li>{tr("الخريطة بتجيب الشوارع من خدمة OpenFreeMap. ما بنستخدم موقعك.", "The map gets its streets from OpenFreeMap. We don't use your location.")}</li><li>{tr("رسائلك للمساعد ممكن تروح لنفس الخدمة.", "Your messages to the assistant may go to the same AI service.")}</li></ul></Fold>
          <Fold I={FlaskConical} title={tr("نسخة تجريبية", "Demo version")}><p className="text-sm text-muted">{tr("الزملاء والموافقات والمشاوير محاكاة. فحص البطاقة أولي، والتأكيد مع الجامعة لسا مش مبني.", "Students, answers and trips are simulated. The card check is a first check. Confirming with the university is not built yet.")}</p></Fold>
          {s.blocked.length > 0 && <Fold I={Ban} title={tr(`المحظورين (${s.blocked.length})`, `Blocked (${s.blocked.length})`)}><ul>{s.blocked.map((id) => <li key={id} className="flex items-center justify-between border-t border-line py-2 first:border-0">{student(id)?.name}<button className="min-h-11 px-2 font-bold text-road underline underline-offset-4" onClick={() => s.unblock(id)}>{tr("شيل الحظر", "Unblock")}</button></li>)}</ul></Fold>}
          <li><Link href="/impact" className={row}><Icon I={ChartColumn} /><span className="grow">{tr("لوحة الجامعة", "University dashboard")}</span><ChevronLeft size={18} aria-hidden className="text-muted ltr:rotate-180" /></Link></li>
          <li><button type="button" onClick={() => setSure(true)} className={`${row} text-stop`}><Icon I={Trash2} stop />{tr("امسح بياناتي", "Delete my data")}</button></li>
        </Group>
        <InstallApp className="border border-line bg-white lg:hidden" />
      </div>}
      {sure && <Sheet title={tr("تمسح بياناتك؟", "Delete your data?")} onClose={() => setSure(false)}>
        <p className="mt-1 text-muted">{tr("بينمسح اسمك وجدولك ومشاويرك ورسائلك من هالجهاز، وما بترجع.", "Your name, schedule, trips and messages are deleted from this device. This cannot be undone.")}</p>
        <div className="mt-5 grid grid-cols-2 gap-2"><Btn kind="stop" onClick={() => { s.reset(); router.push("/"); }}>{tr("أكيد، امسح", "Yes, delete")}</Btn><Btn autoFocus kind="soft" onClick={() => setSure(false)}>{tr("لا", "No")}</Btn></div>
      </Sheet>}
    </Screen>
  );
}
