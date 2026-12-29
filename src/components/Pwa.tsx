"use client";
import { tr } from "@/lib/lang";
import { Download } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";

type InstallEvent = Event & { prompt: () => Promise<unknown> };
let saved: InstallEvent | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());

/** Starts the service worker and keeps the browser's install offer for our own button. */
export function Pwa() {
  useEffect(() => {
    const offer = (e: Event) => { e.preventDefault(); saved = e as InstallEvent; tell(); };
    const done = () => { saved = null; tell(); };
    addEventListener("beforeinstallprompt", offer);
    addEventListener("appinstalled", done);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => { /* The website works without it. */ });
    // An old worker on the same address would hide new code while developing.
    if (process.env.NODE_ENV !== "production") navigator.serviceWorker?.getRegistrations().then((r) => r.forEach((x) => x.unregister()));
    return () => { removeEventListener("beforeinstallprompt", offer); removeEventListener("appinstalled", done); };
  }, []);
  return null;
}

type State = "offer" | "ios" | "none";
const read = (): State => {
  if (matchMedia("(display-mode: standalone)").matches) return "none";
  if (saved) return "offer";
  return /iPhone|iPad|iPod/.test(navigator.userAgent) ? "ios" : "none";
};

export function InstallApp({ className = "" }: { className?: string }) {
  const state = useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, read, () => "none" as State);
  if (state === "none") return null;
  if (state === "ios") return <p className={`rounded-2xl px-4 py-3 text-sm ${className}`}><b>{tr("نزّله على الآيفون:", "Install on iPhone:")}</b>{tr(" افتح الموقع بـ Safari، اكبس زر المشاركة، واختار \"إضافة إلى الشاشة الرئيسية\".", " Open the site in Safari, press the Share button and choose \"Add to Home Screen\".")}</p>;
  return <button type="button" onClick={async () => { const e = saved; saved = null; await e?.prompt(); tell(); }} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 font-bold ${className}`}><Download size={19} />{tr("نزّل التطبيق", "Install the app")}</button>;
}
