import { by, type Gender } from "./types";

export type ChatMsg = { me: boolean; text: string };
export type ChatFacts = { gender: Gender; meeting: string; day: string; pickup: string };

const plain = (t: string) => t.replace(/[\u064B-\u0652]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

/** A long number may be a phone or a university number. Neither is allowed in the chat. */
export const hasLongNumber = (t: string) => /(?:[\d٠-٩][\s-]*){8,}/.test(t);

/** The demo student's answer. It uses the agreed trip, plain code and no AI. */
export function chatReply(text: string, f: ChatFacts): string {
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
