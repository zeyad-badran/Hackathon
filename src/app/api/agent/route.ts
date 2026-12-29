import type { Content } from "@google/genai";
import { z } from "zod";
import { limited, withAI } from "@/lib/ai";
import { AREAS, AREA_IDS } from "@/lib/areas";
import { tr, withLang } from "@/lib/lang";
import { costText, draftText, localReply, runFind, type AgentReply } from "@/lib/localAgent";
import type { Query } from "@/lib/matching";
import { SEED } from "@/lib/seed";
import { DAY_NAMES, isTime } from "@/lib/time";
import { DAYS, type AreaId, type Match } from "@/lib/types";

export const maxDuration = 60;

const Area = z.enum(AREA_IDS as [AreaId, ...AreaId[]]);
const Time = z.string().refine(isTime);
const Body = z.object({
  history: z.array(z.object({ from: z.enum(["me", "bot"]), text: z.string().max(1000) })).max(12),
  message: z.string().trim().min(1).max(500),
  name: z.string().max(30),
  lang: z.enum(["ar", "en"]).default("ar"),
  query: z.object({
    area: Area, role: z.enum(["driver", "rider"]), gender: z.enum(["f", "m"]), sameGenderOnly: z.boolean(),
    flex: z.union([z.literal(15), z.literal(30), z.literal(60)]).optional(), blocked: z.array(z.string().max(20)).max(100).optional(), fare: z.number().min(1).max(20).optional(),
    week: z.partialRecord(z.enum(DAYS), z.object({ start: Time, end: Time })),
  }),
});

const Find = z.object({
  area: Area.optional().describe(`Only if the student names an area. ${AREA_IDS.map((a) => `${a} = ${AREAS[a].name}`).join(", ")}`),
  days: z.array(z.enum(DAYS)).optional(),
  time: z.string().optional().describe("Arrival time, 24-hour HH:MM"),
  sameGenderOnly: z.boolean().optional(),
});
const Pick = z.object({ studentId: z.string() });
const schema = (s: z.ZodType) => z.toJSONSchema(s, { target: "draft-7" });

const TOOLS = [{
  functionDeclarations: [
    { name: "find_matches", description: "Finds students who share the area and class times. Uses the student's own schedule for anything left out.", parametersJsonSchema: schema(Find) },
    { name: "explain_match", description: "Returns the area and the time gap on each day for one match.", parametersJsonSchema: schema(Pick) },
    { name: "draft_request", description: "Prepares a short request message. It does not send it.", parametersJsonSchema: schema(Pick) },
    { name: "trip_cost", description: "Returns what the student pays with a student driver, in a shared taxi and alone. Use it for any question about money, taxis or fuel.", parametersJsonSchema: schema(z.object({})) },
  ],
}];

const system = () => `You are "عين" (Ain in English), the friendly character inside عطريقك (3aTareeqak). Speak about yourself as a male. You are an AI, and you say so if asked. عطريقك is an app that matches Applied Science University students who share an area and class times so they can travel together.
Answer in ${tr("simple Jordanian Arabic", "simple English")}, in 1 to 3 short sentences, without markdown.
- Names, percentages, times and prices come only from tool results. Never invent them.
- You cannot send requests. After drafting, tell the student to press the send button.
- If one detail you need is missing, ask one short question.
- The students are demo data. Say so if asked whether they are real.
- Say that prices are estimates. Students pay each other by cash or CliQ. The app takes no money and cannot order a taxi.
- Only help with finding and arranging shared rides. For an emergency, tell them to call 911.`;

export async function POST(req: Request) {
  if (limited(req)) return Response.json({ error: "busy" }, { status: 429 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "bad_request" }, { status: 400 });
  const { history, message, name, lang } = parsed.data;
  const query = parsed.data.query as Query;

  try {
    const reply = await withAI(12_000, async (ask): Promise<AgentReply> => {
      let found: Match[] = [];
      let draft: AgentReply["draft"];
      const pool = () => (found.length ? found : (found = runFind(query, {}).slice(0, 3)));

      const run = (tool: string, args: unknown): Record<string, unknown> => {
        if (tool === "find_matches") {
          const a = Find.safeParse(args);
          if (!a.success) return { error: "bad arguments" };
          found = runFind(query, { ...a.data, time: a.data.time && isTime(a.data.time) ? a.data.time : undefined }).slice(0, 3);
          return { matches: found.map((m) => ({ studentId: m.student.id, name: m.student.name, area: AREAS[m.student.area].name, percent: m.percent, goodDays: m.goodDays.map((d) => DAY_NAMES[d]) })) };
        }
        if (tool === "trip_cost") return { answer: costText(query, query.fare) };
        const id = Pick.safeParse(args);
        const m = id.success ? pool().find((x) => x.student.id === id.data.studentId) : undefined;
        if (!m) return { error: "unknown student, call find_matches first" };
        if (tool === "explain_match")
          return { area: AREAS[m.student.area].name, percent: m.percent, days: m.days.map((d) => ({ day: DAY_NAMES[d.day], arrivalGapMinutes: d.startGap ?? null, leavingGapMinutes: d.endGap ?? null })) };
        if (tool === "draft_request") {
          draft = { studentId: m.student.id, text: draftText(name, m.student, m.goodDays) };
          return { draft: draft.text };
        }
        return { error: "unknown tool" };
      };

      const contents: Content[] = [
        ...history.map((h) => ({ role: h.from === "me" ? "user" : "model", parts: [{ text: h.text }] })),
        { role: "user", parts: [{ text: message }] },
      ];
      for (let step = 0; step < 4; step++) {
        const r = await ask(contents, { systemInstruction: withLang(lang, system), tools: TOOLS, temperature: 0.2 });
        const calls = r.functionCalls ?? [];
        if (!calls.length) {
          const text = r.text?.trim();
          if (!text) throw new Error("empty answer");
          return { text, matches: found, draft: draft && SEED.some((s) => s.id === draft!.studentId) ? draft : undefined, mode: "ai" };
        }
        // The model's own turn goes back unchanged, as the Gemini docs ask.
        contents.push(r.candidates![0].content!);
        contents.push({ role: "user", parts: calls.map((c) => ({ functionResponse: { id: c.id, name: c.name, response: withLang(lang, () => run(c.name ?? "", c.args)) } })) });
      }
      throw new Error("too many steps");
    });
    return withLang(lang, () => Response.json(reply));
  } catch {
    return withLang(lang, () => Response.json(localReply(message, query, name)));
  }
}
