"use client";
import { Globe } from "lucide-react";
import { useLayoutEffect, useSyncExternalStore } from "react";
import { LANG_KEY, setNow, type Lang } from "@/lib/lang";

const listeners = new Set<() => void>();
let choice: Lang | null = null;
const read = (): Lang => {
  if (!choice) try { choice = localStorage.getItem(LANG_KEY) === "en" ? "en" : "ar"; } catch { choice = "ar"; }
  return choice!;
};
const listen = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
const pick = (l: Lang) => {
  try { localStorage.setItem(LANG_KEY, l); } catch { /* The choice then lasts until the page closes. */ }
  choice = l;
  listeners.forEach((f) => f());
};

/**
 * The current language, set before the component draws its text. The server sends Arabic, so the first draw in the browser is Arabic too.
 * The saved choice comes right after, also for a part of the page that starts later than the rest.
 */
export function useLangNow() {
  const l = useSyncExternalStore(listen, read, () => "ar" as Lang);
  setNow(l);
  return l;
}
/** For screens. A component that shows text and does not use the store must call this, so it draws again after a switch. */
export function useLang() {
  const lang = useLangNow();
  // The screen is now in the right language, so it can show.
  useLayoutEffect(() => { if (lang === read()) delete document.documentElement.dataset.langWait; }, [lang]);
  return { lang, pick };
}

/** Runs before the page is drawn, so an English visitor does not see Arabic first. The timer shows the page if the app fails to start. */
export const LANG_SCRIPT = `try{if(localStorage.getItem("${LANG_KEY}")==="en"){var h=document.documentElement;h.lang="en";h.dir="ltr";h.dataset.langWait="";setTimeout(function(){delete h.dataset.langWait},4000)}}catch(e){}`;

/** Keeps the page's language, direction and title in step with the choice. */
export function PageLang() {
  const lang = useLangNow();
  useLayoutEffect(() => {
    if (lang !== read()) return;
    const h = document.documentElement;
    h.lang = lang; h.dir = lang === "en" ? "ltr" : "rtl";
  }, [lang]);
  return <title>{lang === "en" ? "3aTareeqak | My way is your way" : "عطريقك | طريقي طريقك"}</title>;
}

/** Shows the name of the other language, in that language. */
export function LangButton({ className = "" }: { className?: string }) {
  const { lang, pick } = useLang();
  const other = lang === "ar" ? "en" : "ar";
  return (
    <button type="button" lang={other} onClick={() => pick(other)} data-testid="lang"
      className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-2.5 font-bold transition active:scale-95 ${className}`}>
      <Globe size={18} aria-hidden />{other === "en" ? "English" : "العربية"}
    </button>
  );
}
