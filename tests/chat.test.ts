import { describe, expect, it } from "vitest";
import { chatReply, hasLongNumber } from "../src/lib/chat";

const f = { gender: "f", meeting: "البوابة", day: "الأحد", pickup: "8:10 ص" } as const;
describe("demo chat", () => {
  it.each([["وين نلتقي؟", "البوابة"], ["أي ساعة الطلعة؟", "8:10 ص"], ["رح أتأخر 5 دقايق", "بستناك"], ["وصلت نقطة اللقاء", "دقيقة"], ["وين وصلت؟", "بخبرك"], ["مرحبا", "جاهزة"], ["بلا بلا", "وصلتني"]])("%s", (q, a) => expect(chatReply(q, f)).toContain(a));
  it.each([["رقمي 0791234567", true], ["٠٧٩ ١٢٣ ٤٥٦٧", true], ["079-123-4567", true], ["الساعة 8:30 أو 10:30", false], ["5 دقايق", false]])("long number in %s: %s", (t, bad) => expect(hasLongNumber(t)).toBe(bad));
});
