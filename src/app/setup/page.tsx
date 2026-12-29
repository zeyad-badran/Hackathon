"use client";
import { ArrowRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { AreaMap } from "@/components/AreaMap";
import { Journey, Traveller } from "@/components/Journey";
import { Btn } from "@/components/ui";
import { AREAS } from "@/lib/areas";
import { WAITS } from "@/lib/saved";
import { useStore, type Profile } from "@/lib/store";
import type { Gender, Role } from "@/lib/types";

type Q = "name" | "role" | "area" | "me" | "wait";

const Tile = ({ on, className = "", ...p }: React.ComponentProps<"button"> & { on: boolean }) => (
  <button type="button" aria-pressed={on} {...p}
    className={`grid justify-items-center gap-1 rounded-3xl p-3 text-lg font-extrabold transition duration-200 active:scale-95 ${on ? "chosen bg-sun text-ink" : "bg-white/10 text-white hover:bg-white/15"} ${className}`} />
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
    name: ["شو اسمك؟", "الاسم الأول بس."],
    role: [`أهلاً ${name}! كيف بتروح عالجامعة؟`, ""],
    area: ["من أي منطقة بتطلع؟", ""],
    me: ["طالب ولا طالبة؟", ""],
    wait: ["كم بتستنى المواصلات عادة؟", "اختياري. بنقدّرلك كم وقت ممكن توفّر."],
  };

  return (
    <div className="min-h-dvh bg-ink text-white lg:grid lg:grid-cols-2">
      <div className="lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:justify-center lg:bg-[#1c1336]">
        <header className="flex h-14 items-center gap-2 px-3 lg:absolute lg:inset-x-0 lg:top-4 lg:px-6">
          <button type="button" onClick={back} aria-label="رجوع" className="grid size-11 place-items-center"><ArrowRight size={24} /></button>
          <span className="font-extrabold">خلينا نتعرف</span>
          <span className="ms-auto pe-2 text-white/75">{step + 1} من {steps.length}</span>
        </header>
        <div className="mx-auto w-full max-w-md lg:max-w-none"><Journey step={step} steps={steps.length} name={name} role={p.role} area={p.area && AREAS[p.area].name} /></div>
      </div>

      <form noValidate className="mx-auto flex min-h-[calc(100dvh-16rem)] w-full max-w-md flex-col px-5 pt-6 lg:min-h-dvh lg:max-w-lg lg:justify-center" onSubmit={(e) => { e.preventDefault(); next(); }}>
        <div key={q} className="step-in">
          <h1 ref={title} tabIndex={-1} id="question" className="text-3xl font-extrabold leading-[1.4] text-balance outline-none lg:text-4xl lg:leading-[1.4]">{text[q][0]}</h1>
          {text[q][1] && <p className="mt-1 text-lg text-white/80">{text[q][1]}</p>}

          <div className="mt-5" role={q === "name" ? undefined : "group"} aria-labelledby="question">
            {q === "name" && <input aria-labelledby="question" aria-invalid={tried && !done.name} aria-describedby={tried && !done.name ? "miss" : undefined} value={p.name} maxLength={20} autoComplete="given-name" enterKeyHint="next" onChange={(e) => setP({ ...p, name: e.target.value })} className="h-16 w-full rounded-3xl bg-white px-5 text-2xl font-bold text-ink" />}

            {q === "role" && <div className="grid grid-cols-2 gap-3">
              {([["rider", "بدي توصيلة"], ["driver", "معي سيارة"]] as [Role, string][]).map(([r, label]) => (
                <Tile key={r} on={p.role === r} onClick={() => setP({ ...p, role: r })} className="py-5"><svg viewBox="-62 -72 124 78" className="w-full max-w-40" aria-hidden><rect x="-62" y="-3" width="124" height="5" rx="2.5" fill="currentColor" opacity=".25" /><g className="art"><Traveller role={r} /></g></svg>{label}</Tile>
              ))}
            </div>}

            {q === "area" && <AreaMap value={p.area} onPick={(area) => setP({ ...p, area })} />}

            {q === "me" && <>
              <div className="grid grid-cols-2 gap-3">
                {([["f", "طالبة"], ["m", "طالب"]] as [Gender, string][]).map(([g, label]) => (
                  <Tile key={g} on={p.gender === g} onClick={() => setP({ ...p, gender: g })} className="py-5"><svg viewBox="-40 -80 80 84" className="h-28" aria-hidden><g transform={g === "f" ? "scale(-1 1)" : undefined}><g className="art"><Traveller cap /></g></g></svg>{label}</Tile>
                ))}
              </div>
              <label className="mt-4 flex min-h-16 cursor-pointer items-center justify-between gap-3 rounded-3xl bg-white/10 px-5 py-3">
                <span><b className="block text-lg">نفس الجنس فقط</b><span className="text-white/80">{p.gender === "f" ? "بنعرضلك طالبات بس." : p.gender === "m" ? "بنعرضلك طلاب بس." : "إذا بتحب، بتقدر تغيّرها بعدين."}</span></span>
                <input type="checkbox" role="switch" checked={!!p.sameGenderOnly} onChange={(e) => setP({ ...p, sameGenderOnly: e.target.checked })} className="toggle" />
              </label>
            </>}

            {q === "wait" && <div className="grid grid-cols-2 gap-3">
              {WAITS.map((w) => <Tile key={w} on={p.wait === w} onClick={() => setP({ ...p, wait: p.wait === w ? undefined : w })} className="py-4">
                <svg viewBox="-26 -26 52 52" className="art size-20" aria-hidden><circle r="24" fill="#fff" /><circle r="10" fill="none" stroke="var(--color-mint)" strokeWidth="20" pathLength={60} strokeDasharray={`${w} 60`} transform="rotate(-90)" /><path d="M0 0V-17" stroke="var(--color-ink)" strokeWidth="3.5" strokeLinecap="round" /><path d="M0 0V-17" stroke="var(--color-ink)" strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${w * 6})`} /></svg>{w} دقيقة</Tile>)}
            </div>}
          </div>
          {tried && !done[q] && <p id="miss" role="alert" className="mt-3 font-bold text-[#ffc2b5]">{q === "name" ? "اكتب اسمك عشان نكمّل." : "اختار وحدة عشان نكمّل."}</p>}
        </div>
        <div className="sticky bottom-0 z-10 mt-auto grid gap-2 bg-ink pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] lg:static lg:mt-4">
          <Btn type="submit" kind="sun" className="min-h-14 text-lg">{!last ? "التالي" : editing ? "احفظ" : "التالي: بطاقتك"}</Btn>
          {editing && !last && gap < 0 && <Btn onClick={save} className="border border-white/30 !bg-transparent">احفظ وارجع</Btn>}
        </div>
      </form>
    </div>
  );
}

export default function Setup() {
  return <Suspense fallback={<div className="min-h-dvh bg-ink" />}><Steps /></Suspense>;
}
