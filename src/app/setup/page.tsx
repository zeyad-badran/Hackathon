"use client";
import { tr } from "@/lib/lang";
import { ArrowRight, Check, MapPin } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { AreaMap } from "@/components/AreaMap";
import { AinTraveller, Journey } from "@/components/Journey";
import { LangButton } from "@/components/Lang";
import { Btn } from "@/components/ui";
import { AREAS } from "@/lib/areas";
import { minutes, WAITS } from "@/lib/saved";
import { useStore, type Profile } from "@/lib/store";
import type { Gender, Role } from "@/lib/types";

type Q = "name" | "role" | "area" | "me" | "wait";

const Tile = ({ on, className = "", ...p }: React.ComponentProps<"button"> & { on: boolean }) => (
  <button type="button" aria-pressed={on} {...p}
    className={`grid justify-items-center gap-1 rounded-3xl p-3 text-lg font-extrabold transition duration-200 active:scale-95 ${on ? "chosen bg-sun text-ink" : "bg-white/10 text-white hover:bg-white/15"} ${className}`} />
);

/** One bar for each question, filled up to the one on the screen. Screen readers skip the bars and hear the same in words from the header. */
const Bars = ({ step, total, className = "" }: { step: number; total: number; className?: string }) => (
  <div aria-hidden data-testid="bars" className={`flex gap-2 ${className}`}>
    {Array.from({ length: total }, (_, i) => (
      <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
        <span className={`block h-full origin-left rounded-full bg-sun transition-transform duration-500 ease-out rtl:origin-right motion-reduce:transition-none ${i <= step ? "scale-x-100" : "scale-x-0"}`} />
      </span>
    ))}
  </div>
);

/** The name goes on a road sign. The road under it lights up with each letter. */
const NameSign = ({ value, ...p }: React.ComponentProps<"input"> & { value: string }) => (
  <div>
    <label className="relative z-10 block cursor-text rounded-3xl bg-road p-1.5 shadow-[0_14px_30px_rgb(0_0_0/0.35)] transition-shadow focus-within:ring-4 focus-within:ring-sun">
      <span className="flex items-center gap-3 rounded-[1.15rem] border-2 border-white/70 py-3 pe-3 ps-4">
        <span className="min-w-0 grow">
          <span aria-hidden className="block font-bold text-white/85">{tr("عطريق", "On the way with")}</span>
          <input {...p} value={value} placeholder={tr("اسمك", "Your name")} className="block h-14 w-full bg-transparent text-4xl font-extrabold text-white caret-sun !outline-none placeholder:text-white/45" />
          <span aria-hidden className="mt-1 flex gap-1.5">
            {Array.from({ length: 8 }, (_, i) => <i key={i} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i < value.trim().length ? "bg-sun" : "bg-white/25"}`} />)}
          </span>
        </span>
        <span aria-hidden className={`grid size-16 shrink-0 place-items-center rounded-2xl transition-colors duration-300 ${value.trim() ? "bg-sun text-ink" : "bg-white/15 text-white"}`}>{value.trim() ? <Check size={36} strokeWidth={3} /> : <MapPin size={32} strokeWidth={2.5} />}</span>
      </span>
    </label>
    <div aria-hidden className="mx-auto flex w-3/5 justify-between"><i className="h-9 w-2.5 rounded-b bg-[#8a7bb8]" /><i className="h-9 w-2.5 rounded-b bg-[#8a7bb8]" /></div>
  </div>
);

/** One question at a time. The step is in the address, so the phone's back button goes to the question before. */
function Steps() {
  const s = useStore();
  const router = useRouter();
  const asked = Number(useSearchParams().get("q")) || 0;
  const [p, setP] = useState<Partial<Profile>>({ name: "", sameGenderOnly: false });
  const [tried, setTried] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const shown = useRef(0);
  useEffect(() => { if (s.profile) setP(s.profile); }, [s.profile]);

  const name = p.name?.trim().split(/\s+/)[0] ?? "";
  const steps: Q[] = ["name", "role", "area", "me", ...(p.role === "rider" ? ["wait" as const] : [])];
  const done: Record<Q, boolean> = { name: !!name, role: !!p.role, area: !!p.area, me: !!p.gender, wait: true };
  const gap = steps.findIndex((x) => !done[x]);
  const step = Math.max(0, Math.min(asked, gap < 0 ? steps.length - 1 : gap, steps.length - 1));
  const q = steps[step];
  const last = step === steps.length - 1;
  // Only drivers skip the waiting question. Counting it from the start keeps the total from growing on the way.
  const total = p.role === "driver" ? 4 : 5;
  const editing = s.confirmed && !!s.card;

  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    title.current?.focus({ preventScroll: true });
    scrollTo({ top: 0 });
  }, [step]);

  const save = () => {
    s.setProfile({ ...(p as Profile), name });
    router.push(!s.card || s.profile?.name !== name ? "/verify" : s.confirmed ? "/home" : "/schedule");
  };
  const next = () => {
    if (!done[q]) return setTried(true);
    setTried(false);
    if (last) save(); else history.pushState(null, "", `?q=${step + 1}`);
  };
  const back = () => { setTried(false); if (step > 0) history.back(); else router.push(s.card ? "/me" : "/"); };

  const text: Record<Q, [string, string]> = {
    name: [tr("شو اسمك؟", "What's your name?"), tr("الاسم الأول بس.", "First name only.")],
    role: [tr(`أهلاً ${name}! كيف بتروح عالجامعة؟`, `Hi ${name}! How do you get to university?`), ""],
    area: [tr("من أي منطقة بتطلع؟", "Which area do you leave from?"), ""],
    me: [tr("طالب ولا طالبة؟", "Are you a woman or a man?"), ""],
    wait: [tr("كم بتستنى المواصلات عادة؟", "How long do you usually wait for transport?"), tr("اختياري. بنقدّرلك كم وقت ممكن توفّر.", "Optional. We estimate how much time you could save.")],
  };

  return (
    <div className="min-h-dvh bg-ink text-white lg:grid lg:grid-cols-2">
      <div className="lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:justify-center lg:bg-[#1c1336]">
        <header className="flex h-14 items-center gap-2 px-3 lg:absolute lg:inset-x-0 lg:top-4 lg:px-6">
          <button type="button" onClick={back} aria-label={tr("رجوع", "Back")} className="grid size-11 place-items-center"><ArrowRight size={24} className="ltr:rotate-180" /></button>
          <span className="font-extrabold">{tr("خلينا نتعرف", "Let's get to know you")}</span>
          <LangButton className="ms-auto text-white hover:bg-white/10" />
          <span className="sr-only">{step + 1}{tr(" من ", " of ")}{total}</span>
        </header>
        <Bars step={step} total={total} className="mx-auto w-full max-w-md px-5 pt-1 pb-3 lg:hidden" />
        <div className="mx-auto w-full max-w-md lg:max-w-none"><Journey step={step} steps={total} name={name} role={p.role} area={p.area && AREAS[p.area].name} /></div>
      </div>

      <form noValidate className="relative mx-auto flex min-h-[calc(100dvh-16rem)] w-full max-w-md flex-col px-5 pt-6 lg:min-h-dvh lg:max-w-lg lg:justify-center lg:py-20" onSubmit={(e) => { e.preventDefault(); next(); }}>
        <Bars step={step} total={total} className="absolute inset-x-5 top-10 hidden lg:flex" />
        <div key={q} className="step-in">
          <h1 ref={title} tabIndex={-1} id="question" className="text-3xl font-extrabold leading-[1.4] text-balance outline-none lg:text-4xl lg:leading-[1.4]">{text[q][0]}</h1>
          {text[q][1] && <p className="mt-1 text-lg text-white/80">{text[q][1]}</p>}

          <div className="mt-5" role={q === "name" ? undefined : "group"} aria-labelledby="question">
            {q === "name" && <NameSign aria-labelledby="question" aria-invalid={tried && !done.name} aria-describedby={tried && !done.name ? "miss" : undefined} value={p.name ?? ""} maxLength={20} autoComplete="given-name" enterKeyHint="next" onChange={(e) => setP({ ...p, name: e.target.value })} />}

            {q === "role" && <div className="grid grid-cols-2 gap-3">
              {([["rider", tr("بدي توصيلة", "I need a ride")], ["driver", tr("معي سيارة", "I have a car")]] as [Role, string][]).map(([r, label]) => (
                <Tile key={r} on={p.role === r} onClick={() => setP({ ...p, role: r })} className="py-5"><svg viewBox="-62 -104 124 114" className="w-full max-w-44 rounded-2xl bg-road-soft" aria-hidden><path d="M-54 1H54" stroke="var(--color-mint)" strokeWidth="3" strokeLinecap="round" strokeDasharray="12 9" /><g className="art"><AinTraveller role={r} /></g></svg>{label}</Tile>
              ))}
            </div>}

            {q === "area" && <AreaMap value={p.area} onPick={(area) => setP({ ...p, area })} />}

            {q === "me" && <>
              <div className="grid grid-cols-2 gap-3">
                {([["f", tr("طالبة", "Woman")], ["m", tr("طالب", "Man")]] as [Gender, string][]).map(([g, label]) => (
                  <Tile key={g} on={p.gender === g} onClick={() => setP({ ...p, gender: g })} className="py-5"><svg viewBox="-62 -104 124 114" className="w-full max-w-44 rounded-2xl bg-road-soft" aria-hidden><g className="art"><AinTraveller look={g === "f" ? "girl" : "boy"} /></g></svg>{label}</Tile>
                ))}
              </div>
              <label className="mt-4 flex min-h-16 cursor-pointer items-center justify-between gap-3 rounded-3xl bg-white/10 px-5 py-3">
                <span><b className="block text-lg">{tr("نفس الجنس فقط", "Same gender only")}</b><span className="text-white/80">{p.gender === "f" ? tr("بنعرضلك طالبات بس.", "We show you women only.") : p.gender === "m" ? tr("بنعرضلك طلاب بس.", "We show you men only.") : tr("إذا بتحب، بتقدر تغيّرها بعدين.", "If you like. You can change it later.")}</span></span>
                <input type="checkbox" role="switch" checked={!!p.sameGenderOnly} onChange={(e) => setP({ ...p, sameGenderOnly: e.target.checked })} className="toggle" />
              </label>
            </>}

            {q === "wait" && <div className="grid grid-cols-2 gap-3">
              {WAITS.map((w) => <Tile key={w} on={p.wait === w} onClick={() => setP({ ...p, wait: p.wait === w ? undefined : w })} className="py-4">
                <svg viewBox="-26 -26 52 52" className="art size-20" aria-hidden><circle r="24" fill="#fff" /><circle r="10" fill="none" stroke="var(--color-mint)" strokeWidth="20" pathLength={60} strokeDasharray={`${w} 60`} transform="rotate(-90)" /><path d="M0 0V-17" stroke="var(--color-ink)" strokeWidth="3.5" strokeLinecap="round" /><path d="M0 0V-17" stroke="var(--color-ink)" strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${w * 6})`} /></svg>{minutes(w)}</Tile>)}
            </div>}
          </div>
          {tried && !done[q] && <p id="miss" role="alert" className="mt-3 font-bold text-[#ffc2b5]">{q === "name" ? tr("اكتب اسمك عشان نكمّل.", "Write your name to continue.") : tr("اختار وحدة عشان نكمّل.", "Choose one to continue.")}</p>}
        </div>
        <div className="sticky bottom-0 z-10 mt-auto grid gap-2 bg-ink pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] lg:static lg:mt-4">
          <Btn type="submit" kind="sun" className="min-h-14 text-lg">{!last ? tr("التالي", "Next") : editing ? tr("احفظ", "Save") : tr("التالي: بطاقتك", "Next: your card")}</Btn>
          {editing && !last && gap < 0 && <Btn onClick={save} className="border border-white/30 !bg-transparent">{tr("احفظ وارجع", "Save and go back")}</Btn>}
        </div>
      </form>
    </div>
  );
}

export default function Setup() {
  return <Suspense fallback={<div className="min-h-dvh bg-ink" />}><Steps /></Suspense>;
}
