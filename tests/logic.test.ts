import { fromGroq, toGroq } from "../src/lib/groq";
import { sharedTaxi, studentCar } from "@/lib/fare";
import { calendarFile } from "@/lib/ics";
import { impact } from "@/lib/impact";
import { savedMinutes, savedText } from "@/lib/saved";
import { checkCard, passed, skeleton } from "@/lib/card";
import { describe, expect, it } from "vitest";
import { areaScore, findMatches, findTaxiGroup, gapScore, matchOne, type Query } from "@/lib/matching";
import { DEMO_CLASSES, SEED } from "@/lib/seed";
import { fmt, nextDay, weekFromClasses } from "@/lib/time";
import { localReply, parseRequest, runFind } from "@/lib/localAgent";
import { meters, track, turn } from "@/lib/geo";
import { ROUTES } from "@/lib/routes";
import type { Student } from "@/lib/types";

const week = weekFromClasses(DEMO_CLASSES);
const q = (o: Partial<Query> = {}): Query => ({ area: "shafa", role: "rider", gender: "m", sameGenderOnly: false, week, ...o });
const s = (o: Partial<Student> = {}): Student => ({ id: "x", name: "س", gender: "m", area: "shafa", role: "driver", sameGenderOnly: false, week, isDemo: true, ...o });

describe("schedule", () => {
  it("uses the first start and the last end of each day", () => {
    expect(week.sun).toEqual({ start: "08:30", end: "13:00" });
    expect(week.mon).toEqual({ start: "09:30", end: "14:00" });
  });
  it("ignores broken times", () => {
    expect(weekFromClasses([{ id: "1", name: "", days: ["sun"], start: "10:00", end: "09:00" }, { id: "2", name: "", days: ["mon"], start: "9", end: "10:00" }])).toEqual({});
  });
  it("shows 12-hour Arabic times", () => { expect(fmt("13:05")).toBe("1:05 م"); expect(fmt("00:30")).toBe("12:30 ص"); });
  it("skips Friday and Saturday", () => { expect(nextDay(["sun"], new Date(2026, 11, 31))).toBe("sun"); });
});

describe("matching rules from the brief", () => {
  it("scores gaps at the exact limits", () => { expect([30, 31, 60, 61, 90, 91].map((g) => gapScore(g))).toEqual([1, 0.6, 0.6, 0.3, 0.3, 0]); });
  it("scores areas both ways", () => { expect(areaScore("shafa", "shafa")).toBe(1); expect(areaScore("abunseir", "shafa")).toBe(0.6); expect(areaScore("shafa", "zarqa")).toBe(0); });
  it("gives 100 to the same area and times", () => { expect(matchOne(q(), s())?.percent).toBe(100); });
  it("gives 60 to a neighbouring area with the same times", () => { expect(matchOne(q(), s({ area: "abunseir" }))?.percent).toBe(60); });
  it("counts a day the other student is away as 0", () => { expect(matchOne(q(), s({ week: { sun: week.sun, tue: week.tue, thu: week.thu, mon: week.mon } }))?.percent).toBe(80); });
  it("never matches two drivers or two riders", () => { expect(matchOne(q(), s({ role: "rider" }))).toBeNull(); });
  it("respects the same-gender choice of either side", () => {
    expect(matchOne(q({ sameGenderOnly: true }), s({ gender: "f" }))).toBeNull();
    expect(matchOne(q(), s({ gender: "f", sameGenderOnly: true }))).toBeNull();
  });
});

describe("demo data", () => {
  it("has 40 students, 14 of them drivers", () => { expect(SEED).toHaveLength(40); expect(SEED.filter((x) => x.role === "driver")).toHaveLength(14); });
  for (const area of ["shafa", "jubeiha", "rashid"] as const) for (const role of ["rider", "driver"] as const) for (const gender of ["f", "m"] as const)
    it(`gives 3 or more matches: ${area} ${role} ${gender}`, () => { expect(findMatches(q({ area, role, gender }), SEED).length).toBeGreaterThanOrEqual(3); });
  for (const gender of ["f", "m"] as const)
    it(`gives a same-gender match in Shafa Badran: ${gender}`, () => { expect(findMatches(q({ gender, sameGenderOnly: true }), SEED).length).toBeGreaterThanOrEqual(1); });
});

describe("assistant without AI", () => {
  it("reads area, day and time in dialect", () => {
    expect(parseRequest("بدي حدا من الجبيهة يوم الأحد الساعة 8")).toMatchObject({ area: "jubeiha", days: ["sun"], time: "08:00" });
    expect(parseRequest("رجعة الثلاثاء الساعة ٢")).toMatchObject({ days: ["tue"], time: "14:00" });
  });
  it("does not see a day inside another word", () => { expect(parseRequest("بدي حدا معه سيارة").days).toEqual([]); });
  it("answers only from the matching rules", () => {
    const r = localReply("بدي حدا من الجبيهة يوم الأحد الساعة 8 واكتبلي رسالة", q(), "زيد");
    expect(r.matches[0].percent).toBe(runFind(q(), { area: "jubeiha", days: ["sun"], time: "08:00" })[0].percent);
    expect(r.draft?.text).toContain("زيد");
    expect(r.matches.every((m) => m.student.area === "jubeiha" && m.percent <= 60)).toBe(true);
  });
  it.each([["صار معي حادث", "911"], ["شو رقم تلفون سارة؟", "ما بنعرض أرقام"], ["هل الطلاب حقيقيين؟", "تجريبيين"], ["بدي حدا يوم الجمعة", "من الأحد للخميس"], ["بدي حدا من إربد", "مش عنا"], ["اكتبلي واجب الفيزياء", "بالمشاوير بس"], ["احكيلي نكتة", "بالمشاوير بس"], ["كيف بدفع للسائق؟", "كليك"]])("does not list students for: %s", (ask, answer) => {
    const r = localReply(ask, q(), "زيد");
    expect(r.text).toContain(answer); expect(r.matches).toEqual([]); expect(r.draft).toBeUndefined();
  });
  it("writes to the student who is named", () => {
    const second = localReply("مين أنسب حدا إلي؟", q(), "زيد").matches[1].student;
    expect(localReply(`اكتب رسالة ل${second.name}`, q(), "زيد").draft?.studentId).toBe(second.id);
  });
  it("finds nobody in an area that is too far", () => {
    expect(localReply("بدي حدا من الزرقاء", q(), "زيد").matches).toEqual([]);
  });
});

describe("map routes", () => {
  for (const [area, { km, path }] of Object.entries(ROUTES))
    it(`${area} ends at the university and has the right length`, () => {
      expect(path[path.length - 1]).toEqual([35.900236, 32.03933]);
      expect(Math.abs(track(path).total / 1000 - km) / km).toBeLessThan(0.06);
      for (let i = 1; i < path.length; i++) expect(meters(path[i - 1], path[i])).toBeGreaterThan(0);
    });
  it("turns the short way round", () => { expect(turn(350, 10, 0.5)).toBe(360); });
});

describe("university card", () => {
  const today = new Date(2026, 11, 29);
  const card = "جامعة العلوم التطبيقية الخاصة\nالاسم: زيد أحمد\nالرقم الجامعي: ٢٠٢٦٠٠٠٠٠\nصالحة لغاية: 30/09/2027";
  it("accepts a card with the university, the name and a number", () => { expect(passed(checkCard(card, "زيد", today))).toBe(true); });
  it("accepts an English card for an Arabic name", () => { expect(passed(checkCard("Applied Science Private University\nMohammad Ali\nID 202600000", "محمد", today))).toBe(true); });
  it("forgives one wrong letter from the reader", () => { expect(checkCard(card.replace("التطبيقية", "التطببقية"), "زيد", today).university).toBe(true); });
  it("rejects another person's name", () => { expect(passed(checkCard(card, "سارة", today))).toBe(false); });
  it("rejects another university", () => { expect(passed(checkCard(card.replace("العلوم التطبيقية", "اليرموك"), "زيد", today))).toBe(false); });
  it("rejects an expired card, and reads both date orders", () => {
    expect(checkCard(card.replace("2027", "2025"), "زيد", today).expiry).toBe("past");
    expect(checkCard("Valid until 2027-02-01", "x", today).expiry).toBe("ok");
    expect(checkCard("Expiry 06/2026", "x", today).expiry).toBe("past");
  });
  it("does not take a date of birth for an expiry date", () => { expect(checkCard("تاريخ الميلاد 01/01/2005", "x", today).expiry).toBe("none"); });
  it("marks the demo card", () => { expect(checkCard("بطاقة نموذج للتجربة", "x", today).sample).toBe(true); });
  it("compares names across the two alphabets", () => {
    for (const [a, e] of [["زيد", "Zaid"], ["محمد", "Mohammed"], ["سارة", "Sarah"], ["خالد", "Khaled"], ["قيس", "Qais"], ["عبدالله", "Abdullah"]]) expect(skeleton(a), a).toBe(skeleton(e));
  });
});

describe("extra features", () => {
  it("flexible time widens the rule and strict time narrows it", () => {
    expect([gapScore(45, 15), gapScore(45), gapScore(45, 60)]).toEqual([0.3, 0.6, 1]);
    expect(findMatches(q({ flex: 60 }), SEED).length).toBeGreaterThanOrEqual(findMatches(q(), SEED).length);
  });
  it("never shows a blocked student", () => {
    const first = findMatches(q(), SEED)[0].student.id;
    expect(findMatches(q({ blocked: [first] }), SEED).some((m) => m.student.id === first)).toBe(false);
    expect(localReply("مين أنسب حدا إلي؟", q({ blocked: [first] }), "زيد").matches.some((m) => m.student.id === first)).toBe(false);
  });
  it("estimates the saved time", () => { expect(savedMinutes(20, ["sun", "tue", "thu"])).toBe(120); expect(savedText(120)).toBe("ساعتين"); });
  it("writes a weekly calendar file", () => {
    const f = calendarFile([{ day: "sun", start: "08:00", end: "08:10", title: "عطريقك، مع سارة", place: "مدخل المنطقة الرئيسي" }], new Date(2026, 11, 29));
    expect(f).toContain("DTSTART:20270103T080000");
    expect(f).toContain("SUMMARY:عطريقك، مع سارة");
    expect(f.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
  });
  it("adds up the university numbers", () => {
    const r = impact(SEED);
    expect(r.drivers + r.riders).toBe(40);
    expect(r.matched).toBeLessThanOrEqual(r.riders);
    expect(r.table.every((t) => t.cells.every((c) => c.alone <= c.riders))).toBe(true);
    expect(r.table.flatMap((t) => t.cells).reduce((n, c) => n + c.riders, 0)).toBe(SEED.filter((s) => s.role === "rider" && s.week.sun).length);
  });
});

describe("sharing the fare", () => {
  it("follows the team's example: 5 JD and 3 riders", () => {
    expect(studentCar(5, 3)).toEqual({ alone: 15, each: 2.5, driver: 7.5, saved: 2.5 });
    expect(sharedTaxi(5, 4)).toEqual({ each: 1.25, saved: 3.75 });
    // Alone in the taxi, the price does not change, even when the student typed an odd one.
    expect(sharedTaxi(5, 1)).toEqual({ each: 5, saved: 0 });
    expect(sharedTaxi(3.12, 1).each).toBe(3.12);
  });
  it("shares always cover the total, in steps of 5 qirsh", () => {
    for (let fare = 1; fare <= 20; fare += 0.25) for (const n of [2, 3, 4]) {
      const { each } = sharedTaxi(fare, n);
      expect(each * n).toBeGreaterThanOrEqual(fare - 1e-9);
      expect(Math.abs(each * 20 - Math.round(each * 20))).toBeLessThan(1e-6);
      expect(studentCar(fare, n).each).toBeGreaterThanOrEqual(fare / 2 - 1e-9);
    }
  });
  it("finds a taxi group of riders from the same area with close times", () => {
    const g = findTaxiGroup(q(), "sun", SEED);
    expect(g.length).toBeLessThanOrEqual(3);
    expect(g.every((x) => x.student.role === "rider" && x.student.area === "shafa" && x.gap <= 30)).toBe(true);
    console.log("groups", (["sun", "mon", "tue", "wed", "thu"] as const).map((d) => findTaxiGroup(q(), d, SEED).length).join(","));
  });
  it("answers money questions with the same numbers", () => {
    const r = localReply("قديش بدفع لو رحت مع حدا؟", q({ fare: 5 }), "زيد");
    expect(r.text).toContain("2.50"); expect(r.text).toContain("1.25"); expect(r.matches).toEqual([]);
    expect(parseRequest("اكتبلي رسالة لأحسن زميل").cost).toBe(false);
  });
});

describe("Groq backup", () => {
  it("sends tools, tool results and photos in Groq's format", () => {
    const answer = fromGroq({ content: "<think>x</think>", tool_calls: [{ id: "c1", type: "function", function: { name: "find_matches", arguments: '{"days":["mon"]}' } }] });
    expect(answer.text).toBeUndefined();
    expect(answer.functionCalls).toEqual([{ id: "c1", name: "find_matches", args: { days: ["mon"] } }]);
    const chat = toGroq("m", [{ role: "user", parts: [{ text: "hi" }] }, answer.candidates![0].content!, { role: "user", parts: [{ functionResponse: { id: "c1", name: "find_matches", response: { matches: [] } } }] }], { systemInstruction: "s", tools: [{ functionDeclarations: [{ name: "find_matches" }] }] });
    expect(chat.messages.map((m) => m.role)).toEqual(["system", "user", "assistant", "tool"]);
    expect(chat.messages[3]).toMatchObject({ tool_call_id: "c1", content: '{"matches":[]}' });
    expect(chat.tool_choice).toBe("auto");
    const photo = toGroq("m", [{ role: "user", parts: [{ inlineData: { mimeType: "image/png", data: "AAA" } }, { text: "read" }] }], { responseJsonSchema: {} });
    expect(photo.response_format).toEqual({ type: "json_object" });
    expect(photo.messages[0].content).toContain("JSON schema");
    expect(photo.messages[1].content).toEqual([{ type: "image_url", image_url: { url: "data:image/png;base64,AAA" } }, { type: "text", text: "read" }]);
  });
});
