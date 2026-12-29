"use client";
import { tr } from "@/lib/lang";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar, Btn, Card, DemoTag, LinkBtn, Screen } from "@/components/ui";
import { AREAS } from "@/lib/areas";
import { InstallApp } from "@/components/Pwa";
import { student, useStore } from "@/lib/store";

export default function Me() {
  const s = useStore();
  const router = useRouter();
  const [sure, setSure] = useState(false);
  const p = s.profile;
  const done = s.trips.reduce((t, x) => t + x.done, 0);
  return (
    <Screen title={tr("حسابي", "My account")} needs="card">
      {p && <div className="grid gap-3 lg:grid-cols-2 lg:items-start lg:gap-5">
        <Card className="flex items-center gap-4"><Avatar name={p.name} size={64} /><div><h2 className="text-xl font-extrabold">{p.name}</h2><p className="text-muted">{AREAS[p.area].name} · {p.role === "driver" ? tr("معي سيارة", "I have a car") : tr("بدي توصيلة", "I need a ride")}{p.sameGenderOnly ? tr(" · نفس الجنس فقط", " · Same gender only") : ""}</p><p className="mt-1.5">{s.card === "read" ? <span className="rounded-full bg-road-soft px-2.5 py-1 text-xs font-bold text-road-dark">{tr("تم فحص البطاقة", "Card checked")}</span> : <DemoTag text={tr("بطاقة نموذج", "Sample card")} />}</p></div></Card>
        <div className="grid grid-cols-2 gap-3"><Card><b className="text-3xl text-road">{s.trips.filter((t) => t.status === "accepted").length}</b><p className="text-sm text-muted">{tr("زملاء وافقوا", "Accepted students")}</p></Card><Card><b className="text-3xl text-road">{done}</b><p className="text-sm text-muted">{tr("مشاوير تجريبية خلصت", "Finished demo trips")}</p></Card></div>
        <LinkBtn href="/setup" kind="soft">{tr("عدّل بياناتي", "Edit my details")}</LinkBtn><LinkBtn href="/schedule" kind="soft">{tr("عدّل جدولي", "Edit my schedule")}</LinkBtn><InstallApp className="border border-line bg-white lg:hidden" />
        <Card><h3 className="font-extrabold">{tr("خصوصيتك", "Your privacy")}</h3><ul className="mt-2 grid list-disc gap-1 ps-5 text-sm text-muted"><li>{tr("بياناتك محفوظة على هالجهاز بس.", "Your data stays on this device only.")}</li><li>{tr("بطاقتك بتنقرأ على جهازك، وصورتها ورقمك الجامعي ما بنحفظهم.", "Your card is read on your device. We don't keep the photo or your university number.")}</li><li>{tr("بنعرض اسمك الأول ومنطقتك العامة، بدون عنوان.", "We show your first name and general area, never an address.")}</li><li>{tr("صورة الجدول ما بنخزنها عنا. بتروح لخدمة الذكاء الاصطناعي عشان تنقرأ.", "We don't store your schedule photo. It goes to an AI service to be read.")}</li><li>{tr("الخريطة بتجيب الشوارع من خدمة OpenFreeMap. ما بنستخدم موقعك.", "The map gets its streets from OpenFreeMap. We don't use your location.")}</li><li>{tr("رسائلك للمساعد ممكن تروح لنفس الخدمة.", "Your messages to the assistant may go to the same AI service.")}</li></ul></Card>
        <Card><h3 className="font-extrabold">{tr("نسخة تجريبية", "Demo version")}</h3><p className="mt-1 text-sm text-muted">{tr("الزملاء والموافقات والمشاوير محاكاة. فحص البطاقة أولي، والتأكيد مع الجامعة لسا مش مبني.", "Students, answers and trips are simulated. The card check is a first check. Confirming with the university is not built yet.")}</p></Card>
        {s.blocked.length > 0 && <Card><h3 className="font-extrabold">{tr("المحظورين", "Blocked")}</h3><ul className="mt-2">{s.blocked.map((id) => <li key={id} className="flex items-center justify-between border-t border-line py-2 first:border-0">{student(id)?.name}<button className="min-h-11 px-2 font-bold text-road underline underline-offset-4" onClick={() => s.unblock(id)}>{tr("شيل الحظر", "Unblock")}</button></li>)}</ul></Card>}
        <LinkBtn href="/impact" kind="soft">{tr("لوحة الجامعة", "University dashboard")}</LinkBtn>
        {sure ? <div className="grid grid-cols-2 gap-2"><Btn kind="stop" onClick={() => { s.reset(); router.push("/"); }}>{tr("أكيد، امسح", "Yes, delete")}</Btn><Btn kind="soft" onClick={() => setSure(false)}>{tr("لا", "No")}</Btn></div> : <Btn kind="stop" onClick={() => setSure(true)}>{tr("امسح بياناتي", "Delete my data")}</Btn>}
      </div>}
    </Screen>
  );
}
