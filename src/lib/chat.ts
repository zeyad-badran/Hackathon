import { lang } from "./lang";
import { by, type Gender } from "./types";

export type ChatMsg = { me: boolean; text: string; /** When it was sent. Older saved messages do not have it. */ at?: number };
export type ChatFacts = { gender: Gender; meeting: string; day: string; pickup: string };

const plain = (t: string) => t.replace(/[\u064B-\u0652]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

/** A long number may be a phone or a university number. Neither is allowed in the chat. */
export const hasLongNumber = (t: string) => /(?:[\d٠-٩][\s-]*){8,}/.test(t);

/** The same answers in English. Arabic messages work here too. */
function englishReply(t: string, f: ChatFacts) {
  const all = `${t} ${plain(t)}`;
  if (/where are you|وين (وصلت|صرت|انت)/.test(all)) return "I'll tell you as soon as I reach the meeting point.";
  if (/\blate\b|تاخر/.test(all)) return "No worries, I'll wait for you.";
  if (/i'?m here|arrived|outside|وصلت|انا برا/.test(all)) return "Great, I'll be there in a minute.";
  if (/where|place|meet|وين|مكان|نلتقي|اللقاء/.test(all)) return `Let's meet here: ${f.meeting}.`;
  if (/can'?t|cannot|cancel|ما بقدر|اعتذر|الغي/.test(all)) return "No worries, we'll agree on another day.";
  if (/what time|when|\btime\b|leave|ساعه|متي|ايمت|وقت|الطلعه/.test(all)) return `We leave at ${f.pickup} on ${f.day}.`;
  if (/thank|شكرا|يسلمو|يعطيك/.test(all)) return "You're welcome!";
  if (/\b(hi|hey|hello)\b|مرحبا|السلام|هلا|اهلا/.test(all)) return `Hi! I'm ready for the ${f.day} trip.`;
  return "Got your message, thanks.";
}

/** The demo student's answer. It uses the agreed trip, plain code and no AI. */
export function chatReply(text: string, f: ChatFacts): string {
  if (lang() === "en") return englishReply(text.toLowerCase(), f);
  const t = plain(text);
  if (/وين (وصلت|صرت|انت)/.test(t)) return "بخبرك أول ما أوصل نقطة اللقاء.";
  if (/تاخر/.test(t)) return "ولا يهمك، بستناك.";
  if (/وصلت|انا برا/.test(t)) return "تمام، دقيقة وبكون عندك.";
  if (/وين|مكان|نلتقي|اللقاء/.test(t)) return `خلينا على ${f.meeting}.`;
  if (/ساعه|متي|ايمت|وقت|الطلعه/.test(t)) return `الطلعة ${f.pickup} يوم ${f.day}.`;
  if (/ما بقدر|اعتذر|الغي/.test(t)) return "ولا يهمك، بنتفق على يوم ثاني.";
  if (/شكرا|يسلمو|يعطيك/.test(t)) return "أهلا وسهلا!";
  if (/مرحبا|السلام|هلا|اهلا/.test(t)) return `أهلين! ${by(f, "جاهز", "جاهزة")} لمشوار ${f.day}.`;
  return "وصلتني رسالتك، تمام.";
}
