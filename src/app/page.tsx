"use client";
import { CalendarDays, HandCoins, IdCard, KeyRound, MapPin, UserRoundCheck, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogoRoad } from "@/components/LogoRoad";
import { InstallApp } from "@/components/Pwa";
import { Btn, LinkBtn } from "@/components/ui";
import { useStore } from "@/lib/store";

const FACTS = [
  { n: 26, t: "تأخروا أو راحت عليهم محاضرة الشهر الماضي" },
  { n: 26, t: "بشاركوا الطريق مع طالب موثوق" },
  { n: 8, t: "دوّروا على حدا يروح معهم وما لاقوا" },
];
const STEPS = [
  { I: IdCard, t: "صوّر بطاقتك", d: "بنتأكد إنك طالب. الصورة بتنقرأ على جهازك وبتنمسح." },
  { I: CalendarDays, t: "حط جدولك", d: "صورة أو كم كبسة. ما في داعي تكتب إشي." },
  { I: Users, t: "لاقي زميلك", d: "زميل من منطقتك وبنفس وقتك، ومعه احتياط إذا اعتذر." },
];
const SAFE = [
  { I: UserRoundCheck, t: "للطلاب بس", d: "ما حدا بشوف الزملاء قبل فحص البطاقة." },
  { I: MapPin, t: "نقطة لقاء عامة", d: "بنعرض اسم المنطقة، مش عنوان بيتك." },
  { I: HandCoins, t: "زمالة، مش توصيل بأجرة", d: "ما في دفع ولا أسعار جوا التطبيق." },
  { I: KeyRound, t: "رمز قبل ما تطلع", d: "بأكد إنك طالع مع الشخص الصح." },
];

/** All 41 students we asked. The dark ones gave this answer. */
const People = ({ n }: { n: number }) => (
  <svg viewBox="0 0 280 78" className="mt-3 w-full max-w-sm" aria-hidden>
    {Array.from({ length: 41 }, (_, i) => (
      <path key={i} className={i < n ? "person" : ""} style={{ "--i": i, transformBox: "fill-box", transformOrigin: "center" } as React.CSSProperties} fill={i < n ? "var(--color-ink)" : "rgb(35 25 66 / 0.18)"}
        d={`M${270 - (i % 14) * 20} ${24 + Math.floor(i / 14) * 26}c-3-6-8-9-8-14a8 8 0 1 1 16 0c0 5-5 8-8 14Z`} />
    ))}
  </svg>
);

export default function Welcome() {
  const s = useStore();
  const router = useRouter();
  const start = <LinkBtn href={s.profile ? "/home" : "/setup"} kind="sun">{s.profile ? "كمّل" : "ابدأ"}</LinkBtn>;
  const demo = <Btn className="border border-white/30 !bg-transparent" onClick={() => { s.tryDemo(); router.push("/home"); }}>جرّب بجدول جاهز</Btn>;
  return (
    <main>
      <section className="overflow-hidden bg-ink text-white">
        <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-between px-6 py-6 lg:min-h-[46rem] lg:max-w-6xl lg:px-8">
          <div className="flex items-center justify-between"><p className="text-3xl font-extrabold lg:text-4xl">عطريقك</p><InstallApp className="hidden bg-white/10 lg:inline-flex" /></div>
          <div className="contents lg:grid lg:grow lg:grid-cols-2 lg:items-center lg:gap-12">
            <div className="py-4 lg:order-2"><LogoRoad /></div>
            <div className="lg:order-1">
              <h1 className="text-4xl font-extrabold leading-[1.35] lg:text-6xl lg:leading-[1.35]">دوامك زي دوامه،<br />وطريقكم وحدة.</h1>
              <p className="mt-3 text-lg text-white/80 lg:text-xl">بنلاقيلك زميل من منطقتك وبنفس وقتك، عشان تروحوا عالجامعة وترجعوا سوا.</p>
              <div className="mt-6 grid gap-3 lg:max-w-md lg:grid-cols-2">{start}{demo}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-sun text-ink">
        <div className="mx-auto max-w-md px-6 py-12 lg:max-w-6xl lg:px-8 lg:py-16">
          <h2 className="text-2xl font-extrabold lg:text-3xl">سألنا 41 طالب عن طريقهم عالجامعة</h2>
          <dl className="mt-6 grid gap-6 lg:grid-cols-3 lg:gap-10">{FACTS.map((f) => <div key={f.t} ><dt className="sr-only">{f.t}</dt><dd><span className="text-4xl font-extrabold lg:text-5xl">{f.n} من 41</span><span aria-hidden className="block text-lg">{f.t}</span><People n={f.n} /></dd></div>)}</dl>
          <p className="mt-6 text-sm">استبيان عملناه يوم 29 كانون الأول 2026.</p>
        </div>
      </section>

      <section className="mx-auto max-w-md px-6 py-14 lg:max-w-6xl lg:px-8 lg:py-20">
        <h2 className="text-2xl font-extrabold lg:text-3xl">كيف بتزبط؟</h2>
        <ol className="relative mt-8 grid gap-10 lg:grid-cols-3 lg:gap-8">
          <li aria-hidden className="lane absolute inset-y-8 start-7 w-2 rounded-full bg-mint [--from:1_0] lg:inset-y-auto lg:end-[calc(33.333%-3.5rem)] lg:start-0 lg:top-7 lg:h-2 lg:w-auto lg:[--from:0_1]" />
          {STEPS.map(({ I, t, d }) => <li key={t} className="reveal relative flex gap-4 lg:block"><span className="grid size-16 shrink-0 place-items-center rounded-full border-4 border-page bg-road text-white"><I size={28} /></span><div className="lg:mt-4"><h3 className="text-xl font-extrabold">{t}</h3><p className="mt-1 text-muted">{d}</p></div></li>)}
        </ol>
      </section>

      <section className="mx-auto max-w-md px-6 pb-14 lg:max-w-6xl lg:px-8 lg:pb-20">
        <div className="rounded-3xl bg-road-soft p-6 lg:grid lg:grid-cols-[1fr_2fr] lg:gap-10 lg:p-10">
          <h2 className="text-2xl font-extrabold lg:text-3xl">مين اللي بالسيارة معك؟</h2>
          <ul className="mt-6 grid gap-5 lg:mt-0">{SAFE.map(({ I, t, d }) => <li key={t} className="reveal flex gap-4"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-road text-white"><I size={24} /></span><div><h3 className="text-lg font-extrabold">{t}</h3><p className="text-muted">{d}</p></div></li>)}</ul>
        </div>
      </section>

      <footer className="bg-ink text-white">
        <div className="mx-auto grid max-w-md gap-5 px-6 py-12 lg:max-w-6xl lg:grid-cols-[1fr_24rem] lg:items-center lg:px-8">
          <div><p className="text-3xl font-extrabold">طريقي طريقك</p><p className="mt-2 text-white/75">نسخة تجريبية لمسابقة ASUnite 2026. الزملاء والمشاوير محاكاة.</p></div>
          <div className="grid gap-3">{start}<InstallApp className="bg-white/10" /><div className="flex justify-center gap-6"><Link href="/impact" className="min-h-11 content-center underline underline-offset-4">لوحة الجامعة</Link><Link href="/qr" className="min-h-11 content-center underline underline-offset-4">جرّبها على تلفونك</Link></div></div>
        </div>
      </footer>
    </main>
  );
}
