import "server-only";
import { GoogleGenAI, type Content, type GenerateContentConfig } from "@google/genai";

type Provider = { name: "gemini" | "replit"; client: GoogleGenAI; model: string };

/** Gemini first, then Replit AI. Neither is needed for the app to run. */
function providers(): Provider[] {
  const list: Provider[] = [];
  const e = process.env;
  if (e.GEMINI_API_KEY)
    list.push({
      name: "gemini",
      client: new GoogleGenAI({ apiKey: e.GEMINI_API_KEY, httpOptions: e.GEMINI_BASE_URL ? { baseUrl: e.GEMINI_BASE_URL } : undefined }),
      model: e.GEMINI_MODEL || "gemini-3.1-flash-lite",
    });
  if (e.AI_INTEGRATIONS_GEMINI_BASE_URL && e.AI_INTEGRATIONS_GEMINI_API_KEY)
    list.push({
      name: "replit",
      client: new GoogleGenAI({
        apiKey: e.AI_INTEGRATIONS_GEMINI_API_KEY,
        httpOptions: { apiVersion: "", baseUrl: e.AI_INTEGRATIONS_GEMINI_BASE_URL },
      }),
      model: e.REPLIT_AI_MODEL || "gemini-2.5-flash",
    });
  return list;
}

export class NoAI extends Error {}

/** Runs a job on the first provider that works. */
export async function withAI<T>(
  timeoutMs: number,
  job: (ask: (contents: Content[], config: GenerateContentConfig) => ReturnType<GoogleGenAI["models"]["generateContent"]>) => Promise<T>,
): Promise<T> {
  const list = providers();
  if (!list.length) throw new NoAI("no key");
  let last: unknown;
  for (const p of list) {
    try {
      const abortSignal = AbortSignal.timeout(timeoutMs);
      return await job((contents, config) => p.client.models.generateContent({ model: p.model, contents, config: { ...config, abortSignal } }));
    } catch (err) {
      last = err;
      console.error(`[ai] ${p.name} failed:`, err instanceof Error ? err.message.slice(0, 200) : "unknown error");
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
