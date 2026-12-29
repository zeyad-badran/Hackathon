/** The language of the app. Arabic is the default, and the server always starts with it. */
export type Lang = "ar" | "en";
export const LANG_KEY = "3atareeqak-lang";

let now: Lang = "ar";
export const lang = () => now;
export const setNow = (l: Lang) => { now = l; };

/** Picks the text for the current language. Call it while rendering, never at the top of a file. */
export const tr = <T,>(ar: T, en: T): T => (now === "en" ? en : ar);

/** Runs one job in another language. The job must not wait for anything, because the server answers many people at once. */
export function withLang<T>(l: Lang, job: () => T): T {
  const before = now;
  now = l;
  try { return job(); } finally { now = before; }
}
