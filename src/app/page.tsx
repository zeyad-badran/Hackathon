"use client";
import { useRouter } from "next/navigation";
import { Btn, LinkBtn } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function Welcome() {
  const s = useStore();
  const router = useRouter();
  return (
    <main className="min-h-dvh bg-ink text-white">
      <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-between overflow-hidden px-6 py-10">
        <img src="/brand/logo-full-dark.png" alt="عطريقك" className="w-52 self-start" />
        <div>
          <svg viewBox="0 0 360 150" className="-mx-6 mb-8 w-[calc(100%+3rem)] max-w-none" aria-hidden>
            <path d="M370 18C250 18 250 75 150 75H62" fill="none" stroke="var(--color-sun)" strokeWidth="16" />
            <path d="M370 132C250 132 250 75 150 75H62" fill="none" stroke="var(--color-mint)" strokeWidth="16" />
            <path d="M62 88C46 66 36 56 36 42a26 26 0 0 1 52 0c0 14-10 24-26 46Z" fill="#fff" /><circle cx="62" cy="42" r="10" fill="var(--color-ink)" />
          </svg>
          <h1 className="text-4xl font-extrabold leading-[1.35]">دوامك زي دوامه،<br />وطريقكم وحدة.</h1>
          <p className="mt-4 text-lg text-white/80">صوّر جدولك، وبنلاقيلك زميل من منطقتك وبنفس وقتك.</p>
        </div>
        <div className="grid gap-3">
          <LinkBtn href={s.profile ? "/home" : "/setup"} kind="sun">{s.profile ? "كمّل" : "ابدأ"}</LinkBtn>
          <Btn className="border border-white/30 !bg-transparent" onClick={() => { s.tryDemo(); router.push("/home"); }}>جرّب بجدول جاهز</Btn>
        </div>
      </div>
    </main>
  );
}
