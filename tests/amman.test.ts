import { describe, expect, it } from "vitest";
import { clockInAmman, moodAt } from "../src/lib/amman";

// Amman is UTC+3 all year. On 30 December the sun rises about 7:35 and sets about 17:40.
describe("light over Amman", () => {
  it.each([["2026-12-30T09:00:00Z", "day"], ["2026-12-30T14:35:00Z", "dusk"], ["2026-12-30T04:35:00Z", "dusk"], ["2026-12-30T18:00:00Z", "night"], ["2026-12-30T00:00:00Z", "night"], ["2026-06-21T15:00:00Z", "day"], ["2026-06-21T16:45:00Z", "dusk"]])("%s is %s", (t, mood) => {
    expect(moodAt(new Date(t))).toBe(mood);
  });
  it("shows Amman's clock", () => expect(clockInAmman(new Date("2026-12-30T13:40:00Z"))).toBe("4:40 م"));
});
