"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Ain } from "@/components/Ain";
import { Btn, Chip, Screen } from "@/components/ui";
import { AREAS, AREA_IDS } from "@/lib/areas";
import { WAITS } from "@/lib/saved";
import { useStore, type Profile } from "@/lib/store";

export default function Setup() {
  const s = useStore();
  const router = useRouter();
  const [p, setP] = useState<Partial<Profile>>({ name: "", sameGenderOnly: false });
  const [tried, setTried] = useState(false);
  useEffect(() => { if (s.profile) setP(s.profile); }, [s.profile]);
  const ok = !!(p.name?.trim() && p.gender && p.area && p.role);
  const Miss = ({ when }: { when: boolean }) => tried && when ? <p role="alert" className="mt-1.5 text-sm font-bold text-stop">هاي لازم تعبيها</p> : null;

  return (
    <Screen title="خلينا نتعرف" nav={false} back={s.card ? "/me" : "/"} needs="nothing" width="form">
      <form className="grid gap-7 pt-2 lg:rounded-3xl lg:border lg:border-line lg:bg-white lg:p-8" onSubmit={(e) => {
        e.preventDefault(); setTried(true);
        if (!ok) return;
        s.setProfile({ ...(p as Profile), name: p.name!.trim().split(/\s+/)[0] });
        router.push(!s.card || s.profile?.name !== p.name!.trim().split(/\s+/)[0] ? "/verify" : s.confirmed ? "/home" : "/schedule");
      }}>
        <div className="flex items-center gap-3 rounded-3xl bg-road-soft pe-4 ps-2"><Ain pose="hello" size={116} /><p className="font-bold">مرحبا، أنا عين.<span className="block font-normal text-muted">كم سؤال وبلاقيلك زميل عطريقك.</span></p></div>
        <label className="block"><b>اسمك الأول</b>
          <input value={p.name} maxLength={20} autoComplete="given-name" onChange={(e) => setP({ ...p, name: e.target.value })} className="mt-2 h-13 w-full rounded-2xl border border-line bg-white px-4 text-lg" />
          <Miss when={!p.name?.trim()} />
        </label>
        <fieldset><legend className="mb-2 font-bold">كيف بتروح؟</legend>
          <div className="grid grid-cols-2 gap-2"><Chip on={p.role === "rider"} onClick={() => setP({ ...p, role: "rider" })} className="min-h-14">بدي توصيلة</Chip><Chip on={p.role === "driver"} onClick={() => setP({ ...p, role: "driver" })} className="min-h-14">معي سيارة</Chip></div>
          <Miss when={!p.role} />
        </fieldset>
        <fieldset><legend className="mb-2 font-bold">وين ساكن؟ <span className="font-normal text-muted">(المنطقة بس، بدون عنوان)</span></legend>
          <div className="grid grid-cols-2 gap-2">{AREA_IDS.map((a) => <Chip key={a} on={p.area === a} onClick={() => setP({ ...p, area: a })}>{AREAS[a].name}</Chip>)}</div>
          <Miss when={!p.area} />
        </fieldset>
        <fieldset><legend className="mb-2 font-bold">أنا</legend>
          <div className="grid grid-cols-2 gap-2"><Chip on={p.gender === "f"} onClick={() => setP({ ...p, gender: "f" })}>طالبة</Chip><Chip on={p.gender === "m"} onClick={() => setP({ ...p, gender: "m" })}>طالب</Chip></div>
          <Miss when={!p.gender} />
        </fieldset>
        {p.role === "rider" && <fieldset className="rise"><legend className="mb-2 font-bold">كم بتستنى المواصلات عادة؟ <span className="font-normal text-muted">(اختياري)</span></legend>
          <div className="grid grid-cols-4 gap-2">{WAITS.map((w) => <Chip key={w} on={p.wait === w} onClick={() => setP({ ...p, wait: p.wait === w ? undefined : w })} className="!px-0">{w} د</Chip>)}</div>
        </fieldset>}
        <label className="flex min-h-14 cursor-pointer items-center justify-between rounded-2xl border border-line bg-white px-4 font-bold">نفس الجنس فقط
          <input type="checkbox" checked={!!p.sameGenderOnly} onChange={(e) => setP({ ...p, sameGenderOnly: e.target.checked })} className="size-6 accent-(--color-road)" />
        </label>
        <Btn type="submit">{s.confirmed && s.card ? "احفظ" : "التالي: بطاقتك"}</Btn>
      </form>
    </Screen>
  );
}
