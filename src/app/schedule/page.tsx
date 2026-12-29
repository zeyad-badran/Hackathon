"use client";
import { tr } from "@/lib/lang";
import { Camera, Hand, Images, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Ain } from "@/components/Ain";
import { ClassPicker } from "@/components/ClassPicker";
import { Btn, Card, Chip, Screen } from "@/components/ui";
import { courseName, DEMO_CLASSES } from "@/lib/seed";
import { useStore } from "@/lib/store";
import { DAY_NAMES, dayShort, fmt } from "@/lib/time";
import { DAYS, type ClassItem } from "@/lib/types";

/** Makes the photo smaller on the phone, so it uploads fast. */
async function shrink(file: File) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1800 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.88).split(",")[1];
}

const ERRORS = (): Record<string, string> => ({
  no_key: tr("قراءة الصورة مش مفعّلة لسا. ركّب جدولك بالكبس، بياخد دقيقة.", "Photo reading is not switched on yet. Add your schedule with taps. It takes a minute."),
  busy: tr("في ضغط هلأ. استنى دقيقة وجرّب، أو ركّبه بالكبس.", "It's busy right now. Wait a minute and try again, or add it with taps."),
  empty: tr("ما قدرنا نقرأ الجدول. جرّب صورة أوضح ومن فوق، أو ركّبه بالكبس.", "We couldn't read the schedule. Try a clearer photo from above, or add it with taps."),
  other: tr("ما زبطت القراءة. جرّب مرة ثانية أو ركّبه بالكبس.", "Reading failed. Try again or add it with taps."),
});

export default function Schedule() {
  const s = useStore();
  const router = useRouter();
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fromPhoto, setFromPhoto] = useState(false);
  const [edit, setEdit] = useState<ClassItem | "new" | null>(null);

  async function read(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true); setError("");
    try {
      const data = await shrink(file);
      const r = await fetch("/api/schedule", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mime: "image/jpeg", data }) });
      const j = await r.json();
      if (!r.ok) setError(ERRORS()[j.error] ?? ERRORS().other);
      else if (!j.classes.length) setError(ERRORS().empty);
      else { s.setClasses(j.classes); setFromPhoto(true); }
    } catch { setError(ERRORS().other); }
    setBusy(false);
  }
  const save = (c: ClassItem) => { s.setClasses(s.classes.some((x) => x.id === c.id) ? s.classes.map((x) => (x.id === c.id ? c : x)) : [...s.classes, c]); setEdit(null); };

  return (
    <Screen title={tr("جدولك", "Your schedule")} nav={false} back={s.confirmed ? "/me" : "/verify"} needs="card" width="form">
      <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={read} data-testid="camera" />
      <input ref={gallery} type="file" accept="image/*" hidden onChange={read} data-testid="gallery" />
      {busy ? (
        <div role="status" className="grid place-items-center gap-3 py-12 text-center"><Ain pose="reading" size={190} /><b className="text-lg">{tr("عم نقرأ جدولك...", "Reading your schedule...")}</b><p className="text-muted">{tr("بنمسح الصورة أول ما نخلص.", "We delete the photo as soon as we finish.")}</p></div>
      ) : !s.classes.length && !edit ? (
        <div className="grid gap-3 pt-2">
          <div className="flex items-center gap-2"><Ain pose="schedule" size={112} /><p className="text-lg">{tr("ما في داعي تكتب إشي. اختار الأسهل إلك:", "No typing needed. Choose what is easiest for you:")}</p></div>
          {error && <p role="alert" className="rounded-2xl bg-sun-soft p-4 font-bold">{error}</p>}
          <button onClick={() => camera.current?.click()} className="flex items-center gap-4 rounded-3xl bg-ink p-5 text-start text-white"><Camera size={34} className="shrink-0 text-sun" /><span><b className="block text-xl">{tr("صوّر الجدول", "Take a photo of your schedule")}</b><span className="text-white/75">{tr("بنقرأ المواد والأوقات عنك", "We read the courses and times for you")}</span></span></button>
          {[{ I: Images, t: tr("اختار صورة", "Choose a picture"), d: tr("لقطة شاشة من موقع الجامعة", "A screenshot from the university site"), f: () => gallery.current?.click() }, { I: Hand, t: tr("ركّبه بالكبس", "Add it with taps"), d: tr("3 كبسات لكل مادة، بدون كتابة", "3 taps for each course, no typing"), f: () => setEdit("new" as const) }].map(({ I, t, d, f }) => (
            <button key={t} onClick={f} className="flex items-center gap-4 rounded-3xl border border-line bg-white p-5 text-start hover:border-road"><I size={30} className="shrink-0 text-road" /><span><b className="block text-lg">{t}</b><span className="text-muted">{d}</span></span></button>
          ))}
          <Btn kind="soft" className="!border-0 !bg-transparent underline underline-offset-4" onClick={() => s.setClasses(DEMO_CLASSES)}>{tr("جرّب بجدول جاهز", "Try a ready schedule")}</Btn>
          <p className="text-center text-sm text-muted">{tr("الصورة بتروح لخدمة ذكاء اصطناعي عشان تنقرأ. غطّي اسمك ورقمك الجامعي.", "The photo goes to an AI service to be read. Cover your name and university number.")}</p>
        </div>
      ) : (
        <div className="grid gap-3 pt-2">
          {fromPhoto && <p className="rounded-2xl bg-sun-soft p-4 font-bold">{tr("قرأنا جدولك. ", "We read your schedule. ")}{s.classes.some((c) => c.unsure) ? tr("في أوقات مش واضحة، علّمناها إلك.", "Some times are not clear. We marked them for you.") : tr("تأكد من المواد والأوقات قبل ما تكمّل.", "Check the courses and times before you continue.")}<span className="mt-1 block text-sm font-normal">{tr("ما حفظنا صورة الجدول.", "We did not keep the photo.")}</span></p>}
          {error && <p role="alert" className="rounded-2xl bg-sun-soft p-4 font-bold">{error}</p>}
          {s.classes.map((c) => edit !== "new" && edit?.id === c.id ? <ClassPicker key={c.id} initial={c} count={0} onSave={save} onClose={() => setEdit(null)} /> : (
            <Card key={c.id} className={`flex flex-wrap items-center gap-2 !py-3 ${c.unsure ? "border-2 !border-[#d98a00]" : ""}`}>
              <div className="grow"><b>{courseName(c.name)}</b><p className="text-sm text-muted">{c.days.map((d) => dayShort(d)).join(tr("، ", ", "))} · {fmt(c.start)} - {fmt(c.end)}</p></div>
              <button aria-label={tr(`عدّل ${courseName(c.name)}`, `Edit ${courseName(c.name)}`)} onClick={() => setEdit(c)} className="grid size-11 place-items-center text-road"><Pencil size={20} /></button>
              <button aria-label={tr(`احذف ${courseName(c.name)}`, `Delete ${courseName(c.name)}`)} onClick={() => s.setClasses(s.classes.filter((x) => x.id !== c.id))} className="grid size-11 place-items-center text-stop"><Trash2 size={20} /></button>
              {c.unsure && <div className="flex w-full items-center justify-between gap-2 border-t border-line pt-2"><b className="text-sm text-[#8a5700]">{tr("تأكد من هالوقت، الصورة مش واضحة هون", "Check this time. The photo is not clear here")}</b><Chip className="shrink-0 whitespace-nowrap" onClick={() => s.setClasses(s.classes.map((x) => (x.id === c.id ? { ...x, unsure: false } : x)))}>{tr("الوقت صح", "The time is right")}</Chip></div>}
            </Card>
          ))}
          {edit === "new" ? <ClassPicker key={s.classes.length} count={s.classes.length} onSave={save} onClose={() => setEdit(null)} /> : <Btn kind="soft" onClick={() => setEdit("new")}><Plus size={20} />{tr("زيد مادة", "Add a course")}</Btn>}
          {!!s.classes.length && <>
            <h2 className="mt-3 text-lg font-extrabold">{tr("يعني دوامك هيك:", "So your days look like this:")}</h2>
            <Card className="!py-1"><ul>{DAYS.map((d) => <li key={d} className="flex justify-between border-t border-line py-3 first:border-0"><b>{DAY_NAMES[d]}</b>{s.week[d] ? <span>{tr("من ", "From ")}{fmt(s.week[d]!.start)}{tr(" لـ ", " to ")}{fmt(s.week[d]!.end)}</span> : <span className="text-muted">{tr("ما في دوام", "No classes")}</span>}</li>)}</ul></Card>
            {s.classes.some((c) => c.unsure) && <p className="text-center text-sm font-bold text-[#8a5700]">{tr("أكّد الأوقات المعلّمة أول.", "Confirm the marked times first.")}</p>}
            <Btn disabled={!!edit || s.classes.some((c) => c.unsure)} onClick={() => { s.confirm(); router.push("/matches"); }}>{tr("مزبوط، لاقيلي زملاء", "Correct, find me a match")}</Btn>
            <button className="min-h-11 text-muted underline underline-offset-4" onClick={() => { s.setClasses([]); setFromPhoto(false); setEdit(null); }}>{tr("ابدأ من جديد", "Start again")}</button>
          </>}
        </div>
      )}
    </Screen>
  );
}
