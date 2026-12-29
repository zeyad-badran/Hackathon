"use client";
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
    <Screen title="حسابي" needs="card">
      {p && <div className="grid gap-3 lg:grid-cols-2 lg:items-start lg:gap-5">
        <Card className="flex items-center gap-4"><Avatar name={p.name} size={64} /><div><h2 className="text-xl font-extrabold">{p.name}</h2><p className="text-muted">{AREAS[p.area].name} · {p.role === "driver" ? "معي سيارة" : "بدي توصيلة"}{p.sameGenderOnly ? " · نفس الجنس فقط" : ""}</p><p className="mt-1.5">{s.card === "read" ? <span className="rounded-full bg-road-soft px-2.5 py-1 text-xs font-bold text-road-dark">تم فحص البطاقة</span> : <DemoTag text="بطاقة نموذج" />}</p></div></Card>
        <div className="grid grid-cols-2 gap-3"><Card><b className="text-3xl text-road">{s.trips.filter((t) => t.status === "accepted").length}</b><p className="text-sm text-muted">زملاء وافقوا</p></Card><Card><b className="text-3xl text-road">{done}</b><p className="text-sm text-muted">مشاوير تجريبية خلصت</p></Card></div>
        <LinkBtn href="/setup" kind="soft">عدّل بياناتي</LinkBtn><LinkBtn href="/schedule" kind="soft">عدّل جدولي</LinkBtn><InstallApp className="border border-line bg-white lg:hidden" />
        <Card><h3 className="font-extrabold">خصوصيتك</h3><ul className="mt-2 grid list-disc gap-1 ps-5 text-sm text-muted"><li>بياناتك محفوظة على هالجهاز بس.</li><li>بطاقتك بتنقرأ على جهازك، وصورتها ورقمك الجامعي ما بنحفظهم.</li><li>بنعرض اسمك الأول ومنطقتك العامة، بدون عنوان.</li><li>صورة الجدول ما بنخزنها عنا. بتروح لخدمة الذكاء الاصطناعي عشان تنقرأ.</li><li>الخريطة بتجيب الشوارع من خدمة OpenFreeMap. ما بنستخدم موقعك.</li><li>رسائلك للمساعد ممكن تروح لنفس الخدمة.</li></ul></Card>
        <Card><h3 className="font-extrabold">نسخة تجريبية</h3><p className="mt-1 text-sm text-muted">الزملاء والموافقات والمشاوير محاكاة. فحص البطاقة أولي، والتأكيد مع الجامعة لسا مش مبني.</p></Card>
        {s.blocked.length > 0 && <Card><h3 className="font-extrabold">المحظورين</h3><ul className="mt-2">{s.blocked.map((id) => <li key={id} className="flex items-center justify-between border-t border-line py-2 first:border-0">{student(id)?.name}<button className="min-h-11 px-2 font-bold text-road underline underline-offset-4" onClick={() => s.unblock(id)}>شيل الحظر</button></li>)}</ul></Card>}
        <LinkBtn href="/impact" kind="soft">لوحة الجامعة</LinkBtn>
        {sure ? <div className="grid grid-cols-2 gap-2"><Btn kind="stop" onClick={() => { s.reset(); router.push("/"); }}>أكيد، امسح</Btn><Btn kind="soft" onClick={() => setSure(false)}>لا</Btn></div> : <Btn kind="stop" onClick={() => setSure(true)}>امسح بياناتي</Btn>}
      </div>}
    </Screen>
  );
}
