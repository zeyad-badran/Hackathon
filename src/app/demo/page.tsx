"use client";
import { tr } from "@/lib/lang";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Ain } from "@/components/Ain";
import { useStore } from "@/lib/store";

/** The QR code opens this page. It starts the ready-made demo, but never replaces someone's own data. */
export default function Demo() {
  const s = useStore();
  const router = useRouter();
  const done = useRef(false);
  useEffect(() => {
    if (!s.ready || done.current) return;
    done.current = true;
    if (!s.profile) s.tryDemo();
    router.replace("/home");
  }, [s, router]);
  return <main className="grid min-h-dvh place-content-center justify-items-center gap-3 bg-ink text-white"><Ain pose="loading" size={200} /><p>{tr("عم نجهّز التجربة...", "Preparing the demo...")}</p></main>;
}
