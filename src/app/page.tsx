"use client";
import { HandCoins, KeyRound, MapPin, UserRoundCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ain, type AinPose } from "@/components/Ain";
import { CarSum } from "@/components/Cost";
import { InstallApp } from "@/components/Pwa";
import { Btn, LinkBtn } from "@/components/ui";
import { useStore } from "@/lib/store";

const FACTS = [
  { n: "26 من 41", t: "تأخروا أو راحت عليهم محاضرة الشهر الماضي" },
  { n: "26 من 41", t: "بشاركوا الطريق مع طالب موثوق" },
  { n: "8 من 41", t: "دوّروا على حدا يروح معهم وما لاقوا" },
];
const STEPS: { pose: AinPose; t: string; d: string }[] = [
  { pose: "card", t: "صوّر بطاقتك", d: "بنتأكد إنك طالب. الصورة بتنقرأ على جهازك وبتنمسح." },
  { pose: "schedule", t: "حط جدولك", d: "صورة أو كم كبسة. ما في داعي تكتب إشي." },
  { pose: "match", t: "لاقي زميلك", d: "زميل من منطقتك وبنفس وقتك، ومعه احتياط إذا اعتذر." },
];
const SAFE = [
  { I: UserRoundCheck, t: "للطلاب بس", d: "ما حدا بشوف الزملاء قبل فحص البطاقة." },
  { I: MapPin, t: "نقطة لقاء عامة", d: "بنعرض اسم المنطقة، مش عنوان بيتك." },
  { I: HandCoins, t: "السعر معروف قبل الطلعة", d: "بتدفعوا لبعض كاش أو كليك. التطبيق ما بياخد نسبة." },
  { I: KeyRound, t: "رمز قبل ما تطلع", d: "بأكد إنك طالع مع الشخص الصح." },
];

/** Two students, two roads, one meeting point. */
const Roads = () => (
  <div className="relative">
    <svg viewBox="0 -30 360 210" className="w-full" aria-hidden>
      <path d="M370 18C250 18 250 75 168 75H152" fill="none" stroke="var(--color-sun)" strokeWidth="16" strokeLinecap="round" />
      <path d="M370 132C250 132 250 75 168 75H152" fill="none" stroke="var(--color-mint)" strokeWidth="16" strokeLinecap="round" />
    </svg>
    <img src="/ain/hello.svg" alt="عين، شخصية عطريقك" className="absolute end-[1%] top-[-6%] w-[49%]" />
    <span className="absolute end-auto start-[2%] top-[30%] rounded-xl bg-white px-3 py-1 text-sm font-bold text-ink lg:text-base">إنت · أحد 9:00</span>
    <span className="absolute bottom-[30%] start-[2%] rounded-xl bg-white px-3 py-1 text-sm font-bold text-ink lg:text-base">زميلك · أحد 9:00</span>
  </div>
);

export default function Welcome() {
  const s = useStore();
  const router = useRouter();
  const start = <LinkBtn href={s.profile ? "/home" : "/setup"} kind="sun">{s.profile ? "كمّل" : "ابدأ"}</LinkBtn>;
  const demo = <Btn className="border border-white/30 !bg-transparent" onClick={() => { s.tryDemo(); router.push("/home"); }}>جرّب بجدول جاهز</Btn>;
  return (
    <main>
      <section className="overflow-hidden bg-ink text-white">
        <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-between px-6 py-8 lg:min-h-[46rem] lg:max-w-6xl lg:px-8">
          <div className="flex items-center justify-between"><img src="/brand/logo-full-dark.png" alt="عطريقك" className="w-44 lg:w-52" /><InstallApp className="hidden bg-white/10 lg:inline-flex" /></div>
          <div className="contents lg:grid lg:grow lg:grid-cols-2 lg:items-center lg:gap-12">
            <div className="-ms-6 lg:order-2 lg:-ms-0"><Roads /></div>
            <div className="lg:order-1">
              <h1 className="text-4xl font-extrabold leading-[1.35] lg:text-6xl lg:leading-[1.35]">دوامك زي دوامه،<br />وطريقكم وحدة.</h1>
              <p className="mt-4 text-lg text-white/80 lg:text-xl">بنلاقيلك زميل من منطقتك وبنفس وقتك، عشان تروحوا عالجامعة سوا وتدفع نص الأجرة.</p>
              <div className="mt-8 grid gap-3 lg:max-w-md lg:grid-cols-2">{start}{demo}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-sun text-ink">
        <div className="mx-auto max-w-md px-6 py-12 lg:max-w-6xl lg:px-8 lg:py-16">
          <h2 className="text-2xl font-extrabold lg:text-3xl">سألنا 41 طالب عن طريقهم عالجامعة</h2>
          <dl className="mt-6 grid gap-6 lg:grid-cols-3 lg:gap-10">{FACTS.map((f) => <div key={f.t} className="flex flex-col-reverse justify-end border-t-4 border-ink pt-3"><dt className="text-lg">{f.t}</dt><dd className="text-4xl font-extrabold lg:text-5xl">{f.n}</dd></div>)}</dl>
          <p className="mt-6 text-sm">استبيان عملناه يوم 29 كانون الأول 2026.</p>
        </div>
      </section>

      <section className="mx-auto max-w-md px-6 py-14 lg:max-w-6xl lg:px-8 lg:py-20">
        <h2 className="text-2xl font-extrabold lg:text-3xl">كيف بتزبط؟</h2>
        <ol className="mt-6 grid gap-4 lg:grid-cols-3 lg:gap-6">{STEPS.map(({ pose, t, d }, i) => <li key={t} className="rounded-3xl border border-line bg-white p-6"><div className="flex items-start justify-between"><Ain pose={pose} size={132} className="-ms-2" /><span className="text-3xl font-extrabold text-mint">{i + 1}</span></div><h3 className="mt-4 text-xl font-extrabold">{t}</h3><p className="mt-1 text-muted">{d}</p></li>)}</ol>
      </section>

      <section className="mx-auto max-w-md px-6 pb-14 lg:max-w-6xl lg:px-8 lg:pb-20">
        <h2 className="text-2xl font-extrabold lg:text-3xl">الراكب بدفع النص، والسائق بخف عليه البنزين</h2>
        <div className="mt-6 grid gap-4 lg:grid-cols-2 lg:gap-6">
          <div className="rounded-3xl bg-sun p-6 lg:p-8"><Ain pose="pay" size={130} /><h3 className="mt-2 text-xl font-extrabold">زميلك معه سيارة</h3><p className="mb-3">مثال: الأجرة لحالك 5 دنانير، وطلعتوا 3 ركاب.</p><div className="rounded-2xl bg-white px-4 py-1"><CarSum fare={5} riders={3} /></div></div>
          <div className="flex flex-col rounded-3xl bg-ink p-6 text-white lg:p-8"><Ain pose="taxi" size={130} /><h3 className="mt-2 text-xl font-extrabold">ما في حدا معه سيارة؟</h3><p className="text-white/80">بنجمعك مع طلاب من منطقتك. واحد بطلب تكسي من تطبيق مرخّص، وبتقسموا الأجرة.</p><p className="mt-auto pt-6"><b className="block text-4xl font-extrabold text-sun">1.25 دينار</b>للواحد، إذا كنتوا 4 والأجرة 5 دنانير.</p></div>
        </div>
      </section>

      <section className="mx-auto max-w-md px-6 pb-14 lg:max-w-6xl lg:px-8 lg:pb-20">
        <div className="rounded-3xl bg-road-soft p-6 lg:grid lg:grid-cols-[1fr_2fr] lg:gap-10 lg:p-10">
          <div><h2 className="text-2xl font-extrabold lg:text-3xl">مين اللي بالسيارة معك؟</h2><Ain pose="nashmi" size={220} className="mx-auto mt-4 lg:mx-0" /></div>
          <ul className="mt-6 grid gap-5 lg:mt-0">{SAFE.map(({ I, t, d }) => <li key={t} className="flex gap-4"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-road text-white"><I size={24} /></span><div><h3 className="text-lg font-extrabold">{t}</h3><p className="text-muted">{d}</p></div></li>)}</ul>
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
