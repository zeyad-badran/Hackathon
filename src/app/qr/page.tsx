"use client";
import { tr } from "@/lib/lang";
import { LangButton, useLang } from "@/components/Lang";
import { Ain } from "@/components/Ain";
import { DemoQr } from "@/components/DemoQr";
import { LinkBtn } from "@/components/ui";

export default function Qr() {
  useLang();
  return (
    <main className="relative grid min-h-dvh place-items-center bg-ink p-6 pt-20 text-white lg:pt-6">
      <LangButton className="absolute end-4 top-4 text-white hover:bg-white/10" />
      <div className="grid max-w-5xl justify-items-center gap-8 text-center lg:grid-cols-[auto_1fr] lg:items-center lg:gap-16 lg:text-start">
        <DemoQr className="size-72 lg:size-96" />
        <div><img src="/brand/logo-full-dark.png" alt={tr("عطريقك", "3aTareeqak")} className="mx-auto w-52 lg:mx-0" /><Ain pose="hello" size={150} className="mx-auto mt-4 lg:mx-0" /><h1 className="mt-2 text-4xl font-extrabold leading-[1.35] lg:text-5xl lg:leading-[1.35]">{tr("جرّبها على تلفونك", "Try it on your phone")}</h1><p className="mt-3 text-xl text-white/80">{tr("افتح الكاميرا وصوّر الرمز. بتفتح تجربة جاهزة، بدون تسجيل.", "Open your camera and scan the code. It opens a ready-made demo, with no sign-up.")}</p><LinkBtn href="/demo" kind="sun" className="mt-6 lg:!w-auto">{tr("افتح التجربة هون", "Open the demo here")}</LinkBtn></div>
      </div>
    </main>
  );
}
