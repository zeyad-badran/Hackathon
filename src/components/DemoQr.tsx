"use client";
import { tr } from "@/lib/lang";
import { QRCodeSVG } from "qrcode.react";
import { useSyncExternalStore } from "react";

const none = () => () => {};
/** Opens the ready-made demo on a phone. */
export function DemoQr({ className = "" }: { className?: string }) {
  const origin = useSyncExternalStore(none, () => location.origin, () => "");
  // A phone cannot open "localhost", so the code appears only on a real address.
  const local = /\/\/(localhost|127\.|\[::1\]|0\.0\.0\.0)/.test(origin);
  return (
    <div className={`grid place-items-center rounded-3xl bg-white p-5 text-ink ${className}`}>
      {!origin ? null : local ? <p className="text-center font-bold">{tr("الرمز بيظهر لما ننشر الموقع على الإنترنت.", "The code appears once the site is online.")}</p> : <QRCodeSVG value={`${origin}/demo`} size={512} level="M" fgColor="#231942" className="size-full" title={tr("رمز تجربة عطريقك", "QR code for the 3aTareeqak demo")} />}
    </div>
  );
}
