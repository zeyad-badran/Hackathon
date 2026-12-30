import { describe, expect, it } from "vitest";
import { AREA_IDS, AREAS, MEETING_POINTS, placeName } from "@/lib/areas";
import { chatReply } from "@/lib/chat";
import { lang, withLang } from "@/lib/lang";
import { localReply, parseRequest } from "@/lib/localAgent";
import type { Query } from "@/lib/matching";
import { savedText } from "@/lib/saved";
import { courseName, DEMO_CLASSES, SEED } from "@/lib/seed";
import { DAY_NAMES, dayShort, fmt, gapText, weekFromClasses } from "@/lib/time";
import { DAYS } from "@/lib/types";

const ARABIC = /[\u0600-\u06ff]/;
const en = <T,>(job: () => T) => withLang("en", job);
const me: Query = { area: "shafa", role: "rider", gender: "m", sameGenderOnly: false, week: weekFromClasses(DEMO_CLASSES) };
const facts = { gender: "f", meeting: "The nearest petrol station", day: "Sunday", pickup: "8:10 AM" } as const;

describe("English", () => {
  it("has no Arabic in names, days, times and places", () => {
    const all = en(() => [
      ...SEED.map((s) => s.name), ...AREA_IDS.map((a) => AREAS[a].name), ...MEETING_POINTS.map(placeName), ...DEMO_CLASSES.map((c) => courseName(c.name)),
      ...DAYS.flatMap((d) => [DAY_NAMES[d], dayShort(d)]), ...["08:00", "13:30"].map(fmt), ...[0, 30, 90].map(gapText), ...[20, 60, 120, 700].map(savedText), courseName("مادة 3"),
    ]);
    for (const text of all) { expect(text).toBeTruthy(); expect(text).not.toMatch(ARABIC); }
  });
  it("goes back to Arabic after each job", () => { en(() => fmt("08:00")); expect(lang()).toBe("ar"); expect(() => en(() => { throw new Error("x"); })).toThrow(); expect(lang()).toBe("ar"); });
  it("keeps a course name from the student's photo", () => { expect(en(() => courseName("كيمياء 2"))).toBe("كيمياء 2"); });
  it("shows the same demo student in both languages", () => { expect(SEED[0].name).toBe("سارة"); expect(en(() => SEED[0].name)).toBe("Sara"); });
});

describe("English assistant", () => {
  it("reads area, day and time", () => {
    expect(parseRequest("I need someone from Jubeiha on Sunday at 8")).toMatchObject({ area: "jubeiha", days: ["sun"], time: "08:00", draft: false });
    expect(parseRequest("Tuesday at 2")).toMatchObject({ days: ["tue"], time: "14:00" });
    expect(parseRequest("someone from Abu Nseir at 9:30 am")).toMatchObject({ area: "abunseir", time: "09:30" });
    expect(parseRequest("around 8 pm")).toMatchObject({ time: "20:00" });
    expect(parseRequest("Who is my best match?")).toMatchObject({ days: [], time: undefined, sameGender: false, draft: false });
  });
  it("answers and drafts in English", () => {
    const r = en(() => { const x = localReply("Write a message to my best match", me, "Zaid"); return { text: x.text, draft: x.draft?.text, name: x.matches[0].student.name }; });
    expect(r.text).toContain(r.name);
    expect(r.draft).toContain("Zaid");
    expect(`${r.text}${r.draft}`).not.toMatch(ARABIC);
    expect(en(() => localReply("someone from Zarqa", me, "Zaid").text)).toMatch(/nobody/);
  });
});

describe("English chat", () => {
  it.each([["Where do we meet?", "petrol station"], ["What time do we leave?", "8:10 AM"], ["I'm 5 minutes late", "wait for you"], ["I'm here", "in a minute"], ["Where are you?", "as soon as"], ["I can't come today", "another day"], ["Hi", "Sunday"], ["وين نلتقي؟", "petrol station"], ["This is fine", "Got your message"]])("%s", (q, a) => {
    const r = en(() => chatReply(q, facts));
    expect(r).toContain(a); expect(r).not.toMatch(ARABIC);
  });
});

describe("fares in English", () => {
  it("answers money questions in English with the same numbers", () => {
    const r = withLang("en", () => localReply("How much do I pay for a taxi?", { area: "shafa", role: "rider", gender: "m", sameGenderOnly: false, week: {}, fare: 5 }, "Zaid"));
    expect(r.text).toContain("2.50 JD"); expect(r.text).toContain("1.25 JD"); expect(r.text).not.toMatch(/[\u0621-\u064a]/);
  });
});
