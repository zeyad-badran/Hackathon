import { AREAS, AREA_IDS, AREA_NAMES } from "./areas";
import { jd, sharedTaxi, studentCar, usualFare } from "./fare";
import { lang, tr } from "./lang";
import { findMatches, type Query } from "./matching";
import { SEED } from "./seed";
import { DAY_NAMES, fmt, toMin, toTime } from "./time";
import { DAYS, type AreaId, type Day, type Match, type Student } from "./types";

export type AgentReply = { text: string; matches: Match[]; draft?: { studentId: string; text: string }; mode: "ai" | "local" };

const norm = (s: string) =>
  s.replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[\u064B-\u0652]/g, "")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).toLowerCase();

/** Other ways to write an area in English letters. */
const AREA_WORDS: Partial<Record<AreaId, RegExp>> = {
  shafa: /shafa/, jubeiha: /j[uo]bei?ha/, rashid: /rash(ee|i)d/, abunseir: /abu ?n(a|u)?s(ei|ai|ee)r/, sweileh: /s(w|uw)ei?leh/, tabarbour: /tabarbou?r/, hashmi: /hash(i|e)?mi/, zarqa: /zarqa/,
};

const DAY_WORDS: Record<Day, string[]> = {
  sun: ["الاحد", "sunday"], mon: ["الاثنين", "الاتنين", "monday"], tue: ["الثلاثاء", "الثلاثا", "التلات", "tuesday"],
  wed: ["الاربعاء", "الاربعا", "wednesday"], thu: ["الخميس", "thursday"],
};

export function parseRequest(message: string) {
  const t = norm(message);
  const area = AREA_IDS.find((a) => t.includes(norm(AREA_NAMES[a][0]).replace(/^ال/, "")) || AREA_WORDS[a]?.test(t));
  const days = DAYS.filter((d) => DAY_WORDS[d].some((w) => t.includes(w)));
  const hit = t.match(/(?:الساعه|ساعه|ع|\bat|\baround|\bby)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/) ?? t.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/);
  let time: string | undefined;
  if (hit) {
    let h = Number(hit[1]);
    if (hit[3] === "pm" ? h < 12 : !hit[3] && h >= 1 && h <= 6) h += 12; // Classes run from about 8 am to 6 pm.
    if (h <= 23) time = toTime(h * 60 + Number(hit[2] ?? 0));
  }
  const sameGender = /(بنات|بنت|شباب|نفس الجنس|طالبات|same gender|\bwomen\b|\bgirls?\b|\bmen only\b)/.test(t);
  const draft = /(اكتب|رساله|ابعت|اطلب|\bwrite\b|message|\bsend\b|\bdraft\b)/.test(t);
  const cost = /(قديش|كم) (بدفع|ادفع|بتكلف|الاجره|السعر|بكلف)|اجره|سعر|دينار|تكلفه|بنزين|how much|\b(cost|costs|price|prices|fare|pay|fuel)\b/.test(t);
  const taxi = /(تكسي|تاكسي|اوبر|كريم|جيني)|\b(taxi|taxis|cab|uber|careem|jeeny)\b/.test(t);
  return { area, days, time, sameGender, draft, cost, taxi };
}

export type FindArgs = { area?: AreaId; days?: Day[]; time?: string; sameGenderOnly?: boolean };

/** Runs the matching rules with the student's own data, changed only by what they asked for. */
export function runFind(base: Query, args: FindArgs): Match[] {
  const days = args.days?.length ? args.days : (Object.keys(base.week) as Day[]);
  const week: Query["week"] = {};
  for (const d of days) {
    const own = base.week[d];
    const start = args.time ?? own?.start ?? "09:00";
    const end = own && toMin(own.end) > toMin(start) ? own.end : toTime(toMin(start) + 300);
    week[d] = { start, end };
  }
  // A named area is a filter. The score still uses the student's own area, so it agrees with the rest of the app.
  return findMatches({ ...base, sameGenderOnly: args.sameGenderOnly || base.sameGenderOnly, week }, SEED)
    .filter((m) => !args.area || m.student.area === args.area);
}

export function draftText(me: string, s: Student, days: Day[]) {
  if (lang() === "en") return `Hi ${s.name}, I'm ${me || "a student at your university"}. Our class times look close${days.length ? ` on ${new Intl.ListFormat("en").format(days.map((d) => DAY_NAMES[d]))}` : ""}. Would you like to go and come back together?`;
  const when = days.length ? ` أيام ${days.map((d) => DAY_NAMES[d]).join(" و")}` : "";
  return `مرحبا ${s.name}، أنا ${me || "زميلك بالجامعة"}. شكله دوامنا قريب من بعض${when}. بناسبك نروح ونرجع سوا؟`;
}

/** The numbers come from the same rules as the calculator. */
export function costText(q: Query, fare = usualFare(q.area)) {
  const car = studentCar(fare, 1).each;
  if (q.role === "driver") return tr(`كل راكب بدفع نص أجرته مساهمة بالبنزين. من ${AREAS[q.area].name} يعني حوالي ${jd(car)} من كل واحد. هاد سعر تقديري.`, `Each rider pays half of their usual fare towards your fuel. From ${AREAS[q.area].name} that is about ${jd(car)} each. This is an estimate.`);
  return tr(`من ${AREAS[q.area].name} الأجرة لحالك حوالي ${jd(fare)}. مع زميل معه سيارة بتدفع ${jd(car)}، وتكسي مشترك لأربعة ${jd(sharedTaxi(fare, 4).each)} للواحد. هاي أسعار تقديرية.`, `From ${AREAS[q.area].name}, going alone costs about ${jd(fare)}. With a student driver you pay ${jd(car)}. In a taxi shared by 4, it is ${jd(sharedTaxi(fare, 4).each)} each. These are estimates.`);
}

/** Works with no internet and no AI key, so the demo never stops. */
export function localReply(message: string, base: Query, me: string): AgentReply {
  const p = parseRequest(message);
  if (p.cost || p.taxi) return { mode: "local", matches: [], text: costText(base, base.fare) };
  const matches = runFind(base, { area: p.area, days: p.days, time: p.time, sameGenderOnly: p.sameGender }).slice(0, 3);
  if (!matches.length)
    return { mode: "local", matches: [], text: tr("ما لقيت حدا مناسب بهالشروط. جرّب يوم ثاني أو منطقة قريبة.", "I found nobody that fits. Try another day or a nearby area.") };
  const top = matches[0];
  const where = AREAS[p.area ?? base.area].name;
  const bits = [where, p.days.map((d) => DAY_NAMES[d]).join(tr(" و", " and ")), p.time ? fmt(p.time) : ""].filter(Boolean).join(tr("، ", ", "));
  return {
    mode: "local",
    matches,
    text: tr(
      `لقيت ${matches.length === 1 ? "زميل واحد" : matches.length === 2 ? "زميلين" : `${matches.length} زملاء`} (${bits}). الأنسب ${top.student.name} بنسبة ${top.percent}%.`,
      `I found ${matches.length === 1 ? "1 student" : `${matches.length} students`} (${bits}). The best match is ${top.student.name}, at ${top.percent}%.`,
    ),
    draft: p.draft ? { studentId: top.student.id, text: draftText(me, top.student, top.goodDays) } : undefined,
  };
}
