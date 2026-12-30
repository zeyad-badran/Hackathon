"use client";
import { tr } from "@/lib/lang";
import { CalendarDays, ChartColumn, HandCoins, IdCard, KeyRound, MapPin, TableProperties, UserRoundCheck, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Ain, AinIcon } from "@/components/Ain";
import { CardWheel } from "@/components/CardWheel";
import { CarSum } from "@/components/Cost";
import { DemoQr } from "@/components/DemoQr";
import { HeroMap } from "@/components/HeroMap";
import { LogoRoad } from "@/components/LogoRoad";
import { useIntro } from "@/components/useIntro";
import { Traveller } from "@/components/Journey";
import { InstallApp } from "@/components/Pwa";
import { SiteHeader } from "@/components/SiteHeader";
import { SurveyChart } from "@/components/SurveyChart";
import { Btn, LinkBtn } from "@/components/ui";
import { AREAS, AREA_IDS } from "@/lib/areas";
import { jd, sharedTaxi } from "@/lib/fare";
import { useStore } from "@/lib/store";

const STEPS = () => [
  { I: IdCard, t: tr("صوّر بطاقتك", "Scan your card"), d: tr("فحص أولي إنك طالب. الصورة بتنقرأ على جهازك وبتنمسح.", "A first check that you are a student. The photo is read on your device, then deleted.") },
  { I: CalendarDays, t: tr("حط جدولك", "Add your schedule"), d: tr("صورة أو كم كبسة. ما في داعي تكتب إشي.", "A photo or a few taps. No typing needed.") },
  { I: Users, t: tr("لاقي زميلك", "Find your classmate"), d: tr("زميل من منطقتك وبنفس وقتك، ومعه احتياط إذا اعتذر.", "Someone from your area with your hours, and a backup if they cancel.") },
];
const SAFE = () => [
  { I: UserRoundCheck, t: tr("للطلاب بس", "Students only"), d: tr("ما حدا بشوف الزملاء قبل فحص البطاقة.", "Nobody sees other students before a card check.") },
  { I: MapPin, t: tr("نقطة لقاء عامة", "A public meeting point"), d: tr("بنعرض اسم المنطقة، مش عنوان بيتك.", "We show the area name, not your home address.") },
  { I: HandCoins, t: tr("السعر معروف قبل الطلعة", "You know the price first"), d: tr("بتدفعوا لبعض كاش أو كليك. التطبيق ما بياخد نسبة.", "You pay each other by cash or CliQ. The app takes no share.") },
  { I: KeyRound, t: tr("رمز قبل ما تطلع", "A code before you get in"), d: tr("بأكد إنك طالع مع الشخص الصح.", "It confirms that you're with the right person.") },
];

const SERVICES = () => [
  { I: Users, t: tr("زملاء من منطقتك", "Students from your area"), d: tr("بنرتبلك الطلاب حسب المنطقة والدوام، وبنحكيلك ليش كل واحد بناسبك.", "We sort students by area and class times, and tell you why each one fits."), a: tr("شوف الزملاء", "See students"), href: "/matches" },
  { I: CalendarDays, t: tr("خطة الأسبوع", "Your week, planned"), d: tr("زميل لكل يوم، واحتياط جاهز إذا حدا اعتذر.", "A classmate for each day, and a backup ready if someone cancels."), a: tr("افتح مشاويرك", "Open your trips"), href: "/trips" },
  { I: TableProperties, t: tr("جدولك بصورة", "Your schedule from a photo"), d: tr("صوّر جدولك وأكّد الأوقات، أو حطها بإيدك بكم كبسة.", "Take a photo and confirm the times, or add them yourself with a few taps."), a: tr("حط جدولك", "Add your schedule"), href: "/schedule" },
  { I: AinIcon, t: tr("المساعد عين", "Ain, your assistant"), d: tr("احكيله وين ساكن وإيمتى دوامك، وهو بدوّر معك على زميل.", "Say where you live and when your classes are. He looks for a match with you."), a: tr("اسأل عين", "Ask Ain"), href: "/assistant" },
  { I: IdCard, t: tr("فحص البطاقة", "Card check"), d: tr("أول خطوة للأمان. الصورة بتنقرأ على جهازك وما بتنحفظ.", "The first step for safety. The photo is read on your device and is not saved."), a: tr("افحص بطاقتك", "Check your card"), href: "/verify" },
  { I: ChartColumn, t: tr("لوحة الجامعة", "University dashboard"), d: tr("أرقام بدون أسماء، بتفرجي الجامعة وين الطلاب محتاجين مواصلات.", "Numbers without names that show the university where students need transport."), a: tr("افتح اللوحة", "Open the dashboard"), href: "/impact" },
];

/** Only what the top menu makes hard to find. Every other page is in that menu. */
const FOOT = () => [["/demo", tr("تجربة جاهزة", "Ready-made demo")], ["/qr", tr("جرّبها على تلفونك", "Try it on your phone")], ["/impact", tr("لوحة الجامعة", "University dashboard")]];

/** The area changes every few seconds, so visitors see that their own may be there. */
function AreaWord() {
  const names = Object.values(AREAS).map((a) => a.name);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % AREA_IDS.length), 2750);
    return () => clearInterval(id);
  }, []);
  return <><span className="sr-only">{tr("منطقتك", "your area")}</span><span aria-hidden className="inline-grid justify-items-center">{names.map((n, k) => <b key={n} className={`col-start-1 row-start-1 ${k === i ? "word text-sun" : "invisible"}`}>{n}</b>)}</span></>;
}

/** Two ways to go, always at the bottom of the first screen. Ain drives across each button. */
const Dock = () => (
  <nav aria-label={tr("كيف بدك تروح؟", "How do you want to go?")} className="intro-in relative h-(--dock) shrink-0 bg-ink px-4 pb-[calc(.75rem+env(safe-area-inset-bottom))] pt-3 [--wait:3.6s]">
    <div className="mx-auto grid h-full max-w-3xl grid-cols-2 gap-3">
      {[{ href: "/matches", t: tr("لاقي زملاء", "Find students"), look: "bg-road text-white hover:bg-road-dark", late: "" }, { href: "/taxi", t: tr("شارك تكسي", "Share a taxi"), look: "bg-white text-ink hover:bg-road-soft", late: "dock-late" }].map((x) => (
        <Link key={x.href} href={x.href} className={`relative isolate overflow-hidden rounded-3xl px-4 pt-2 text-start text-lg font-extrabold leading-7 transition active:scale-[.98] sm:text-xl ${x.look}`}>
          <span className="relative z-10">{x.t}</span>
          <span aria-hidden className="absolute inset-x-0 bottom-0 block h-12 ltr:-scale-x-100"><span className="absolute inset-x-0 bottom-0 block h-2.5 bg-[#17102e]" /><span className={`dock-go absolute inset-x-0 bottom-1 flex justify-center ${x.late}`}><svg viewBox="-54 -66 108 68" className="h-11 overflow-visible"><Traveller role="driver" taxi={!!x.late} mirrored /></svg></span></span>
        </Link>
      ))}
    </div>
  </nav>
);

export default function Welcome() {
  const s = useStore();
  const intro = useIntro();
  const router = useRouter();
  const go = s.profile ? { href: "/home", label: tr("كمّل", "Continue") } : { href: "/setup", label: tr("ابدأ", "Start") };
  const start = <LinkBtn href={go.href} kind="sun">{go.label}</LinkBtn>;
  return (
    <main>
      <SiteHeader start={go} />
      <section {...intro} className="relative isolate flex h-[calc(100svh-4.5rem)] min-h-[39rem] flex-col overflow-hidden bg-ink text-center text-white">
        <div className="relative flex-1 overflow-hidden">
        <HeroMap />
        <div aria-hidden className="intro-veil pointer-events-none absolute inset-0 bg-ink opacity-0" />
        <div className="relative mx-auto flex max-w-md flex-col items-center px-5 pt-[clamp(.5rem,1.5svh,3rem)] lg:max-w-5xl lg:pt-[clamp(1rem,3.5svh,3rem)]">
          <div className="intro-logo w-28 lg:w-44"><LogoRoad tags={false} /></div>
          <h1 className="intro-in mt-2 text-[2rem] font-extrabold leading-[1.35] lg:mt-5 lg:text-6xl lg:leading-[1.3]">{tr("دوامك زي دوامه، ", "Same hours, ")}<br className="lg:hidden" />{tr("وطريقكم وحدة.", "same road.")}</h1>
          <p className="intro-in [--wait:3.3s] mt-2 text-lg leading-8 text-white/90 lg:mt-3 lg:text-xl">{tr("بنلاقيلك زميل من ", "We find you a classmate from ")}<AreaWord /> <br className="lg:hidden" />{tr("وبنفس وقتك، تروحوا وترجعوا سوا.", "with the same hours as you.")}</p>
          <div className="intro-in [--wait:3.5s] mt-4 flex w-full gap-3 lg:mt-7 lg:max-w-md">{start}<Btn className="border border-white/40 !bg-ink hover:!bg-road-dark" onClick={() => { s.tryDemo(); router.push("/home"); }}>{tr("جرّب بجدول جاهز", "Try the demo")}</Btn></div>
        </div>
        </div>
        <Dock />
      </section>

      <section className="mx-auto max-w-md px-6 pt-14 lg:max-w-6xl lg:px-8 lg:pt-20">
        <h2 className="text-2xl font-extrabold lg:text-3xl">{tr("سألنا طلاب عن طريقهم عالجامعة", "We asked students about their way to university")}</h2>
        <div className="mt-6 lg:mt-8"><SurveyChart /></div>
        <p className="mt-4 text-sm text-muted">{tr("استبيان صغير عملناه بكانون الأول 2026، والنسب مقرّبة.", "A small survey we ran in December 2026. Percentages are rounded.")}</p>
      </section>

      <section id="services" className="scroll-mt-10 pt-16 lg:pt-24">
        <h2 className="mx-auto max-w-md px-6 text-3xl font-extrabold lg:max-w-6xl lg:px-8 lg:text-center lg:text-[2.5rem]">{tr("مشوارك كله بمكان واحد", "Your whole trip in one place")}</h2>
        <CardWheel cards={SERVICES()} />
      </section>

      <section id="how" className="mx-auto max-w-md scroll-mt-20 px-6 py-14 lg:max-w-6xl lg:px-8 lg:py-20">
        <h2 className="text-2xl font-extrabold lg:text-3xl">{tr("كيف بتزبط؟", "How does it work?")}</h2>
        <ol className="relative mt-8 grid gap-10 lg:grid-cols-3 lg:gap-8">
          <li aria-hidden className="lane absolute inset-y-8 start-7 w-2 rounded-full bg-mint [--from:1_0] lg:inset-y-auto lg:end-[calc(33.333%-3.5rem)] lg:start-0 lg:top-7 lg:h-2 lg:w-auto lg:[--from:0_1]" />
          {STEPS().map(({ I, t, d }) => <li key={t} className="reveal relative flex gap-4 lg:block"><span className="grid size-16 shrink-0 place-items-center rounded-full border-4 border-page bg-road text-white"><I size={28} /></span><div className="lg:mt-4"><h3 className="text-xl font-extrabold">{t}</h3><p className="mt-1 text-muted">{d}</p></div></li>)}
        </ol>
      </section>

      <section id="fare" className="mx-auto max-w-md scroll-mt-20 px-6 pb-14 lg:max-w-6xl lg:px-8 lg:pb-20">
        <h2 className="text-2xl font-extrabold lg:text-3xl">{tr("الراكب بدفع النص، والسائق بخف عليه البنزين", "Riders pay half, and the driver gets help with fuel")}</h2>
        <div className="mt-6 grid gap-4 lg:grid-cols-2 lg:gap-6">
          <div className="rounded-3xl bg-sun p-6 lg:p-8"><Ain pose="pay" size={130} /><h3 className="mt-2 text-xl font-extrabold">{tr("زميلك معه سيارة", "Your classmate has a car")}</h3><p className="mb-3">{tr("مثال: الأجرة لحالك 5 دنانير، وطلعتوا 3 ركاب.", "Example: the fare alone is 5 JD, and 3 riders go together.")}</p><div className="rounded-2xl bg-white px-4 py-1"><CarSum fare={5} riders={3} /></div></div>
          <div className="flex flex-col rounded-3xl bg-ink p-6 text-white lg:p-8"><Ain pose="taxi" size={130} /><h3 className="mt-2 text-xl font-extrabold">{tr("ما في حدا معه سيارة؟", "Nobody has a car?")}</h3><p className="text-white/80">{tr("بنجمعك مع طلاب من منطقتك. واحد بطلب تكسي من تطبيق مرخّص، وبتقسموا الأجرة.", "We group you with students from your area. One of you orders a taxi in a licensed app, and you split the fare.")}</p><p className="mt-auto pt-6"><b className="block text-4xl font-extrabold text-sun">{jd(sharedTaxi(5, 4).each)}</b>{tr("للواحد، إذا كنتوا 4 والأجرة 5 دنانير.", "each, if there are 4 of you and the fare is 5 JD.")}</p></div>
        </div>
      </section>

      <section id="safe" className="mx-auto max-w-md scroll-mt-24 px-6 pb-14 lg:max-w-6xl lg:px-8 lg:pb-20">
        <div className="rounded-3xl bg-road-soft p-6 lg:grid lg:grid-cols-[1fr_2fr] lg:gap-10 lg:p-10">
          <div><h2 className="text-2xl font-extrabold lg:text-3xl">{tr("مين اللي بالسيارة معك؟", "Who is in the car with you?")}</h2><Ain pose="nashmi" size={220} className="mx-auto mt-4 lg:mx-0" /></div>
          <ul className="mt-6 grid gap-5 lg:mt-0">{SAFE().map(({ I, t, d }) => <li key={t} className="reveal flex gap-4"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-road text-white"><I size={24} /></span><div><h3 className="text-lg font-extrabold">{t}</h3><p className="text-muted">{d}</p></div></li>)}</ul>
        </div>
      </section>

      <section className="mx-auto max-w-md px-6 pb-16 lg:max-w-6xl lg:px-8 lg:pb-24">
        <div className="app-panel flex items-center justify-between gap-10 rounded-3xl p-8 text-white lg:px-16 lg:py-14">
          <div className="grid w-full gap-3 lg:max-w-lg">
            <h2 className="text-3xl font-extrabold lg:text-[2.5rem] lg:leading-[1.3]">{tr("خليها على تلفونك", "Keep it on your phone")}</h2>
            <p className="text-lg text-white/90">{tr("بتفتح من المتصفح، والتجربة الجاهزة بتشتغل بدون نت بعد أول مرة.", "It opens in the browser, and the demo works offline after the first visit.")}</p>
            <div className="mt-3 grid gap-3 lg:flex"><LinkBtn href="/demo" kind="sun" className="lg:!w-auto">{tr("افتح تجربة جاهزة", "Open the demo")}</LinkBtn><InstallApp className="border border-white/40 text-white" /></div>
          </div>
          <DemoQr className="hidden size-52 shrink-0 lg:grid" />
        </div>
      </section>

      <footer className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-8 lg:px-8">
          <div className="flex flex-col items-center gap-5 md:flex-row md:justify-between">
            <div className="flex items-center gap-4"><img src="/brand/logo-full-dark.png" alt={tr("عطريقك", "3aTareeqak")} className="w-32" /><p className="text-white/80">{tr("طريقي طريقك", "My way is your way")}</p></div>
            <ul className="flex flex-wrap justify-center gap-x-6">{FOOT().map(([href, label]) => <li key={href}><Link href={href} className="inline-block min-h-11 content-center font-bold underline-offset-4 hover:underline">{label}</Link></li>)}</ul>
          </div>
          <p className="mt-5 border-t border-white/15 pt-5 text-center text-sm text-white/75 md:text-start">{tr("نسخة تجريبية لمسابقة ASUnite 2026. الزملاء والمشاوير محاكاة، والخريطة فوق رسم.", "Demo version for the ASUnite 2026 competition. Students and trips are simulated, and the map at the top is a drawing.")}</p>
        </div>
      </footer>
    </main>
  );
}
