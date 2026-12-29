/** Checks the text of a university card. The text comes from the reader on the student's own device. */
export type CardResult = {
  readable: boolean;
  university: boolean;
  name: boolean;
  number: boolean;
  /** "none" means that no expiry date was found on the card. */
  expiry: "ok" | "past" | "none";
  sample: boolean;
};

const DIGITS = "٠١٢٣٤٥٦٧٨٩";
export const clean = (t: string) => t
  .replace(/[\u064B-\u0652\u0640\u200e\u200f\u061c]/g, "")
  .replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
  .replace(/[٠-٩]/g, (d) => String(DIGITS.indexOf(d))).toLowerCase();

const words = (t: string) => clean(t).split(/[^\p{L}]+/u).filter(Boolean);

export function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
/** Readers often miss one letter, so longer words may differ a little. */
const near = (a: string, b: string) => a === b || distance(a, b) <= (Math.min(a.length, b.length) >= 8 ? 2 : Math.min(a.length, b.length) >= 4 ? 1 : 0);

const SOUND: Record<string, string> = {
  ب: "b", ت: "t", ث: "t", ج: "j", ح: "h", خ: "h", د: "d", ذ: "d", ر: "r", ز: "z", س: "s", ش: "s", ص: "s", ض: "d", ط: "t", ظ: "d",
  غ: "g", ف: "f", ق: "k", ك: "k", ل: "l", م: "m", ن: "n", ه: "h", پ: "b", گ: "g",
};
/** The consonants of a name, so that "زيد" and "Zaid" can be compared. */
export function skeleton(word: string) {
  const w = clean(word);
  const s = /[\u0600-\u06ff]/.test(w)
    ? [...w.replace(/ه$/, "")].map((c) => SOUND[c] ?? "").join("")
    : w.replace(/h$/, "").replace(/kh/g, "h").replace(/[sdtg]h/g, (x) => x[0]).replace(/ph/g, "f").replace(/[qc]/g, "k").replace(/p/g, "b").replace(/[^bcdfghjklmnrstvz]/g, "");
  return s.replace(/(.)\1+/g, "$1");
}
const script = (w: string) => /[\u0600-\u06ff]/.test(w);

export function nameOnCard(name: string, text: string) {
  const first = words(name)[0];
  if (!first || first.length < 2) return false;
  return words(text).some((w) => script(w) === script(first) ? near(first, w) : skeleton(first).length >= 2 && skeleton(first) === skeleton(w));
}

function hasUniversity(text: string) {
  const w = words(text);
  const next = (a: string, b: string) => w.some((x, i) => near(a, x) && w.slice(i + 1, i + 3).some((y) => near(b, y)));
  return next("العلوم", "التطبيقيه") || next("applied", "science") || /asu\.edu\.jo/.test(clean(text));
}

/** Reads a date only when it stands near a word that means "expires". */
function expiry(text: string, today: Date): CardResult["expiry"] {
  const m = clean(text).match(/(?:expir|valid|exp\b|انتهاء|تنتهي|ينتهي|صالح|صلاحيه)[^\d]{0,40}([\d]{1,4}(?:\s?[/.\-]\s?\d{1,4}){1,2})/);
  if (!m) return "none";
  const n = m[1].split(/[/.\-]/).map((x) => Number(x));
  const year = n.find((x) => x > 1999 && x < 2100);
  if (!year) return "none";
  const rest = n[0] === year ? n.slice(1) : n.slice(0, -1).reverse();
  const month = rest[0] >= 1 && rest[0] <= 12 ? rest[0] : 12;
  const day = rest[1] >= 1 && rest[1] <= 31 ? rest[1] : 31;
  const end = new Date(year, month - 1, Math.min(day, new Date(year, month, 0).getDate()), 23, 59);
  return end < today ? "past" : "ok";
}

export function checkCard(text: string, name: string, today = new Date()): CardResult {
  const t = clean(text);
  return {
    readable: words(text).filter((w) => w.length > 2).length >= 3,
    university: hasUniversity(text),
    name: nameOnCard(name, text),
    number: /(?<!\d)\d{7,12}(?!\d)/.test(t.replace(/(\d)[ ](?=\d)/g, "$1")) || /(?<!\d)\d{7,12}(?!\d)/.test(t),
    expiry: expiry(text, today),
    sample: words(text).some((w) => near("نموذج", w) || w === "sample"),
  };
}
export const passed = (r: CardResult) => r.readable && r.university && r.name && r.number && r.expiry !== "past";
