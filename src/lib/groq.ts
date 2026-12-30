import type { Content, FunctionCall, GenerateContentConfig } from "@google/genai";

/** The parts of an AI answer that the app uses. Gemini and Groq both return them. */
export type AIAnswer = { text?: string; functionCalls?: FunctionCall[]; candidates?: { content?: Content }[] };

type Declared = { functionDeclarations?: { name?: string; description?: string; parametersJsonSchema?: unknown }[] };
type GroqCall = { id: string; type: "function"; function: { name: string; arguments: string } };

/** Turns a Gemini request into the chat format that Groq reads. */
export function toGroq(model: string, contents: Content[], config: GenerateContentConfig) {
  const messages: Record<string, unknown>[] = [];
  if (typeof config.systemInstruction === "string") messages.push({ role: "system", content: config.systemInstruction });
  // Groq does not hold the model to a schema, so the schema is written into the request.
  if (config.responseJsonSchema) messages.push({ role: "system", content: `Answer only with one JSON object that fits this JSON schema: ${JSON.stringify(config.responseJsonSchema)}` });
  for (const c of contents) {
    const parts = c.parts ?? [];
    const results = parts.filter((p) => p.functionResponse);
    if (results.length) {
      for (const p of results) messages.push({ role: "tool", tool_call_id: p.functionResponse!.id, content: JSON.stringify(p.functionResponse!.response) });
      continue;
    }
    const text = parts.map((p) => p.text ?? "").join("");
    if (c.role === "model") {
      const calls = parts.filter((p) => p.functionCall).map((p): GroqCall => ({ id: p.functionCall!.id!, type: "function", function: { name: p.functionCall!.name!, arguments: JSON.stringify(p.functionCall!.args ?? {}) } }));
      messages.push({ role: "assistant", content: text || null, ...(calls.length ? { tool_calls: calls } : {}) });
    } else if (parts.some((p) => p.inlineData)) {
      messages.push({ role: "user", content: parts.map((p) => (p.inlineData ? { type: "image_url", image_url: { url: `data:${p.inlineData.mimeType};base64,${p.inlineData.data}` } } : { type: "text", text: p.text })) });
    } else messages.push({ role: "user", content: text });
  }
  const tools = ((config.tools ?? []) as Declared[]).flatMap((t) => t.functionDeclarations ?? []).map((f) => ({ type: "function", function: { name: f.name, description: f.description, parameters: f.parametersJsonSchema } }));
  return {
    model, messages, temperature: config.temperature,
    ...(model.includes("gpt-oss") ? { reasoning_effort: "low" } : {}),
    ...(tools.length ? { tools, tool_choice: config.toolConfig?.functionCallingConfig?.mode === "ANY" ? "required" : "auto" } : {}),
    ...(config.responseJsonSchema ? { response_format: { type: "json_object" } } : {}),
  };
}

/** Turns Groq's answer into the same shape as Gemini's. */
export function fromGroq(message: { content?: string | null; tool_calls?: GroqCall[] }): AIAnswer {
  const functionCalls = (message.tool_calls ?? []).map((c): FunctionCall => ({ id: c.id, name: c.function.name, args: JSON.parse(c.function.arguments || "{}") }));
  const text = message.content?.replace(/<think>[\s\S]*?<\/think>/g, "").trim() || undefined;
  return { text, functionCalls, candidates: [{ content: { role: "model", parts: [...(text ? [{ text }] : []), ...functionCalls.map((functionCall) => ({ functionCall }))] } }] };
}

export async function askGroq(key: string, model: string, contents: Content[], config: GenerateContentConfig): Promise<AIAnswer> {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify(toGroq(model, contents, config)),
    signal: config.abortSignal,
  });
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 180)}`);
  return fromGroq((await res.json()).choices[0].message);
}
