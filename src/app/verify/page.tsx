"use client";
import { tr } from "@/lib/lang";
import { Camera, Check, ImageUp, Lock, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Ain } from "@/components/Ain";
import { Btn, Card, DemoTag, Screen } from "@/components/ui";
import { checkCard, passed, type CardResult } from "@/lib/card";
import { readCard, sampleCard, toCanvas } from "@/lib/readCard";
import { useStore } from "@/lib/store";

type Step = "start" | "camera" | "reading" | "result";

export default function Verify() {
  const s = useStore();
  const router = useRouter();
  const [step, setStep] = useState<Step>("start");
  const [share, setShare] = useState(0);
  const [result, setResult] = useState<CardResult | null>(null);
  const [error, setError] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const stop = useCallback(() => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; }, []);
  useEffect(() => stop, [stop]);
  useEffect(() => { if (step === "camera" && video.current) video.current.srcObject = stream.current; }, [step]);

  async function open() {
    setError("");
    // Without a camera, or without https, the phone's own camera app takes the photo.
    if (!navigator.mediaDevices?.getUserMedia) return file.current?.click();
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
      setStep("camera");
    } catch (e) {
      if ((e as Error).name === "NotAllowedError") setError(tr("الكاميرا مسكّرة. اسمح للموقع يستخدمها من إعدادات المتصفح، وجرّب مرة ثانية.", "The camera is blocked. Allow it for this site in your browser settings, then try again."));
      else file.current?.click();
    }
  }
  async function check(make: () => HTMLCanvasElement | Promise<HTMLCanvasElement>) {
    setStep("reading"); setShare(0); setError("");
    try {
      const text = await readCard(await make(), setShare);
      setResult(checkCard(text, s.profile!.name));
      setStep("result");
    } catch {
      setError(tr("ما قدرنا نشغّل قارئ البطاقة. تأكد من الإنترنت وجرّب مرة ثانية.", "We couldn't start the card reader. Check your internet and try again."));
      setStep("start");
    }
  }
  const snap = () => check(() => { const v = video.current!; const c = toCanvas(v, v.videoWidth, v.videoHeight); stop(); return c; });
  const picked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = "";
    if (f) check(async () => { const b = await createImageBitmap(f); const c = toCanvas(b, b.width, b.height, false); b.close(); return c; });
  };
  const ok = !!result && passed(result);
  const finish = () => { s.setCard(result!.sample ? "sample" : "read"); router.push(s.confirmed ? "/home" : "/schedule"); };

  const rows: { ok: boolean; yes: string; no: string }[] = result ? [
    { ok: result.university, yes: tr("بطاقة من جامعة العلوم التطبيقية", "Applied Science University card"), no: tr("ما لقينا اسم جامعة العلوم التطبيقية", "We didn't find the name Applied Science University") },
    { ok: result.name, yes: tr("الاسم مطابق لاسمك", "The name matches yours"), no: tr(`ما لقينا اسم "${s.profile?.name}" عالبطاقة`, `We didn't find the name "${s.profile?.name}" on the card`) },
    { ok: result.number, yes: tr("الرقم الجامعي موجود", "A university number is there"), no: tr("ما قدرنا نقرأ الرقم الجامعي", "We couldn't read a university number") },
    ...(result.expiry === "none" ? [] : [{ ok: result.expiry === "ok", yes: tr("البطاقة سارية", "The card is valid"), no: tr("البطاقة منتهية", "The card has expired") }]),
  ] : [];

  return (
    <Screen title={tr("بطاقتك الجامعية", "Your university card")} nav={false} back="/home" needs="profile" width="form">
      <input ref={file} type="file" accept="image/*" capture="environment" hidden onChange={picked} data-testid="card" />
      <input ref={gallery} type="file" accept="image/*" hidden onChange={picked} data-testid="card-photo" />
      {step === "start" && <div className="grid gap-4 pt-2">
        <div className="rounded-3xl bg-ink p-6 text-white">
          <div className="flex items-center gap-2"><div className="grow"><h2 className="text-2xl font-extrabold leading-9">{tr("التطبيق للطلاب بس", "For students only")}</h2>
          <p className="mt-1 text-white/80">{tr("صوّر بطاقتك عشان الكل يعرف إنه اللي معه بالسيارة طالب من الجامعة.", "Scan your card so everyone knows that the person in the car is a university student.")}</p></div><Ain pose="card" size={140} className="-me-4" /></div>
          <Btn kind="sun" className="mt-5" onClick={open}><Camera size={20} />{tr("صوّر البطاقة", "Scan the card")}</Btn>
        </div>
        <Btn kind="soft" onClick={() => gallery.current?.click()}><ImageUp size={20} />{tr("اختار صورة من جهازك", "Choose a photo from your device")}</Btn>
        {error && <p role="alert" className="rounded-2xl bg-sun-soft p-4 font-bold">{error}</p>}
        <Card className="flex gap-3"><Lock size={22} className="mt-1 shrink-0 text-road" /><div><b>{tr("صورتك ما بتطلع من جهازك", "The photo never leaves your device")}</b><p className="text-sm text-muted">{tr("بنقرأ البطاقة هون، وبعدها بنمسح الصورة. ما بنحفظ رقمك الجامعي، وما حدا من الزملاء بشوفه.", "We read the card here, then delete the photo. We don't save your university number, and no other student sees it.")}</p></div></Card>
        <Btn kind="soft" onClick={() => check(() => sampleCard(s.profile!.name))}>{tr("جرّب ببطاقة نموذج", "Try a sample card")}</Btn>
      </div>}

      {step === "camera" && <div className="grid gap-4 pt-2">
        <p className="text-center font-bold">{tr("خلّي البطاقة تعبي الإطار، وبدون لمعة", "Fill the frame with the card and avoid glare")}</p>
        <div className="overflow-hidden rounded-3xl border-4 border-sun bg-ink"><video ref={video} autoPlay playsInline muted className="aspect-[1.586] w-full object-cover" /></div>
        <Btn onClick={snap}><Camera size={20} />{tr("صوّر", "Take photo")}</Btn>
        <Btn kind="soft" onClick={() => { stop(); setStep("start"); }}>{tr("إلغاء", "Cancel")}</Btn>
      </div>}

      {step === "reading" && <div role="status" className="grid place-items-center gap-4 py-12 text-center">
        <Ain pose="reading" size={190} /><b className="text-lg">{tr("عم نقرأ البطاقة على جهازك...", "Reading the card on your device...")}</b>
        <div className="h-2 w-56 overflow-hidden rounded-full bg-road-soft"><div className="h-full bg-road transition-all" style={{ width: `${Math.max(6, share * 100)}%` }} /></div>
        <p className="text-sm text-muted">{tr("أول مرة بتاخد وقت أطول شوي.", "The first time takes a little longer.")}</p>
      </div>}

      {step === "result" && result && <div className="grid gap-4 pt-2">
        {result.readable ? <Card>
          <Ain pose={ok ? "done" : "sorry"} size={150} className="mx-auto" />
          <div className="mt-2 flex items-center justify-between gap-2"><h2 className="text-xl font-extrabold">{ok ? tr("تمام، البطاقة مقبولة", "The card is accepted") : tr("البطاقة لسا مش مقبولة", "The card is not accepted yet")}</h2>{result.sample && <DemoTag text={tr("نموذج", "Sample")} />}</div>
          <ul className="mt-2">{rows.map((r) => <li key={r.yes} className="flex items-center gap-3 border-t border-line py-3 first:border-0"><span className={`grid size-8 shrink-0 place-items-center rounded-full ${r.ok ? "bg-road text-white" : "border-2 border-stop text-stop"}`}>{r.ok ? <Check size={18} /> : <X size={18} />}</span><span className={r.ok ? "" : "font-bold"}>{r.ok ? r.yes : r.no}</span></li>)}</ul>
        </Card> : <div role="alert" className="flex items-center gap-2 rounded-3xl bg-sun-soft p-4 font-bold"><Ain pose="sorry" size={96} />{tr("الصورة مش واضحة. قرّب عالبطاقة بضو منيح، وبدون لمعة.", "The photo is not clear. Move closer, use good light and avoid glare.")}</div>}
        {ok ? <Btn onClick={finish}>{s.confirmed ? tr("تمام", "Done") : tr("التالي: جدولك", "Next: your schedule")}</Btn> : <>
          <Btn onClick={open}><Camera size={20} />{tr("صوّر مرة ثانية", "Take another photo")}</Btn>
          <Btn kind="soft" onClick={() => gallery.current?.click()}><ImageUp size={20} />{tr("اختار صورة من جهازك", "Choose a photo from your device")}</Btn>
          {result.readable && !result.name && <Btn kind="soft" onClick={() => router.push("/setup")}>{tr("عدّل اسمي", "Edit my name")}</Btn>}
          {error && <p role="alert" className="rounded-2xl bg-sun-soft p-4 font-bold">{error}</p>}
        </>}
        <p className="text-center text-sm text-muted">{tr("الصورة انمسحت من ذاكرة التطبيق. هاد فحص أولي، والتأكيد مع الجامعة لسا مش مبني.", "The photo was deleted from the app's memory. This is a first check. Confirming with the university is not built yet.")}</p>
      </div>}
    </Screen>
  );
}
