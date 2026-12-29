"use client";
import { QRCodeSVG } from "qrcode.react";
import { useSyncExternalStore } from "react";
import { Ain } from "@/components/Ain";
import { LinkBtn } from "@/components/ui";

const none = () => () => {};
export default function Qr() {
  const origin = useSyncExternalStore(none, () => location.origin, () => "");
  // A phone cannot open "localhost", so the code appears only on a real address.
  const local = /\/\/(localhost|127\.|\[::1\]|0\.0\.0\.0)/.test(origin);
  return (
    <main className="grid min-h-dvh place-items-center bg-ink p-6 text-white">
      <div className="grid max-w-5xl justify-items-center gap-8 text-center lg:grid-cols-[auto_1fr] lg:items-center lg:gap-16 lg:text-start">
        <div className="grid size-72 place-items-center rounded-3xl bg-white p-5 text-ink lg:size-96">{!origin ? null : local ? <p className="text-center font-bold">الرمز بيظهر لما ننشر الموقع على الإنترنت.</p> : <QRCodeSVG value={`${origin}/demo`} size={512} level="M" fgColor="#231942" className="size-full" title="رمز تجربة عطريقك" />}</div>
        <div><img src="/brand/logo-full-dark.png" alt="عطريقك" className="mx-auto w-52 lg:mx-0" /><Ain pose="hello" size={150} className="mx-auto mt-4 lg:mx-0" /><h1 className="mt-2 text-4xl font-extrabold leading-[1.35] lg:text-5xl lg:leading-[1.35]">جرّبها على تلفونك</h1><p className="mt-3 text-xl text-white/80">افتح الكاميرا وصوّر الرمز. بتفتح تجربة جاهزة، بدون تسجيل.</p><LinkBtn href="/demo" kind="sun" className="mt-6 lg:!w-auto">افتح التجربة هون</LinkBtn></div>
      </div>
    </main>
  );
}
