import "server-only";
import { GoogleGenAI, type Content, type GenerateContentConfig } from "@google/genai";
import { askGroq, type AIAnswer } from "./groq";

type Ask = (contents: Content[], config: GenerateContentConfig) => Promise<AIAnswer>;
type Provider = { name: "gemini" | "groq" | "replit"; model: string; ask: Ask };

const gemini = (name: "gemini" | "replit", client: GoogleGenAI, model: string): Provider => ({ name, model, ask: (contents, config) => client.models.generateContent({ model, contents, config }) });

/** Groq first, with one model for chat and one for photos. Then two Gemini models. Each model has its own free limit. Then Replit AI. None of them is needed for the app to run. */
function providers(photo: boolean): Provider[] {
  const list: Provider[] = [];
  const e = process.env;
  if (e.GROQ_API_KEY) {
    const key = e.GROQ_API_KEY.trim(), model = photo ? e.GROQ_PHOTO_MODEL || "qwen/qwen3.8-27b" : e.GROQ_MODEL || "openai/gpt-oss-120b";
    list.push({ name: "groq", model, ask: (contents, config) => askGroq(key, model, contents, config) });
  }
  if (e.GEMINI_API_KEY) {
    const client = new GoogleGenAI({ apiKey: e.GEMINI_API_KEY, httpOptions: e.GEMINI_BASE_URL ? { baseUrl: e.GEMINI_BASE_URL } : undefined });
    for (const model of new Set([e.GEMINI_MODEL || "gemini-3.1-flash-lite", e.GEMINI_BACKUP_MODEL || "gemini-3.5-flash-lite"])) list.push(gemini("gemini", client, model));
  }
  if (e.AI_INTEGRATIONS_GEMINI_BASE_URL && e.AI_INTEGRATIONS_GEMINI_API_KEY)
    list.push(gemini("replit", new GoogleGenAI({
      apiKey: e.AI_INTEGRATIONS_GEMINI_API_KEY,
      httpOptions: { apiVersion: "", baseUrl: e.AI_INTEGRATIONS_GEMINI_BASE_URL },
    }), e.REPLIT_AI_MODEL || "gemini-2.5-flash"));
  return list;
}

export class NoAI extends Error {}

/** Some calls hang. After a short wait it sends the same call again and takes the first answer. A quick error is not repeated. */
export function askTwice<T>(call: () => Promise<T>, waitMs: number): Promise<T> {
  return new Promise((ok, no) => {
    let open = 1;
    const fail = (e: unknown) => { if (!--open) { clearTimeout(timer); no(e); } };
    const timer = setTimeout(() => { open++; call().then(ok, fail); }, waitMs);
    call().then((r) => { clearTimeout(timer); ok(r); }, fail);
  });
}

/** Runs a job on the first provider that works. */
export async function withAI<T>(
  timeoutMs: number,
  job: (ask: Ask) => Promise<T>,
  photo = false,
): Promise<T> {
  const list = providers(photo);
  if (!list.length) throw new NoAI("no key");
  let last: unknown;
  for (const p of list) {
    try {
      const abortSignal = AbortSignal.timeout(timeoutMs);
      return await job((contents, config) => askTwice(() => p.ask(contents, { ...config, abortSignal }), timeoutMs / 4));
    } catch (err) {
      last = err;
      console.error(`[ai] ${p.name} ${p.model} failed:`, err instanceof Error ? err.message.slice(0, 200) : "unknown error");
    }
  }
  throw last;
}

// A small limit per visitor protects the free quota during the demo.
const hits = new Map<string, number[]>();
export function limited(req: Request, max = 20) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > max;
}
