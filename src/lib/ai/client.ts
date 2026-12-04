import "server-only";
import { GoogleGenAI, type Content } from "@google/genai";
import type { z } from "zod";
import { redactSecretsFromLogs } from "@/lib/ai/redact";

export type AiSource = "ai" | "heuristics";

export interface AiMetadata {
  source: AiSource;
  keyIndex?: number;
  attempts: number;
  fallbackReason?: string;
}

export type AiJsonResponse<T> =
  | { ok: true; data: T; meta: AiMetadata }
  | { ok: false; meta: AiMetadata };

export type AiStreamResponse =
  | {
      ok: true;
      stream: AsyncGenerator<string, void, unknown>;
      meta: AiMetadata;
    }
  | { ok: false; meta: AiMetadata };

const DEFAULT_MODEL = "gemini-3.5-flash";
const DEFAULT_TIMEOUT_MS = 15_000;
const RETRY_BACKOFF_MS = 400;

let cachedApiKey: string | undefined;
let cachedClient: GoogleGenAI | null = null;

function getConfiguredApiKey(): string | null {
  const fromList = process.env.GEMINI_API_KEYS
    ?.split(",")
    .map((k) => k.trim())
    .filter(Boolean)[0];
  const single = process.env.GEMINI_API_KEY?.trim();
  const key = fromList || single || "";
  return key.length > 0 ? key : null;
}

function getClient(timeoutMs: number): GoogleGenAI | null {
  const apiKey = getConfiguredApiKey();
  if (!apiKey) {
    return null;
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { timeout: timeoutMs },
    });
  }
  return cachedClient;
}

export function getAiModelName(): string {
  return process.env.AI_MODEL?.trim() || DEFAULT_MODEL;
}

function parseJsonSafely(rawText: string): unknown {
  const trimmed = rawText.trim();
  const unwrapped = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(unwrapped);
}

function isRetryableError(err: unknown): boolean {
  const status = getErrorStatus(err);
  if (status === 429 || (status !== null && status >= 500)) {
    return true;
  }
  if (err instanceof Error) {
    const msg = err.message.toLowerCase();
    return (
      msg.includes("timeout") ||
      msg.includes("aborted") ||
      msg.includes("econnreset") ||
      msg.includes("etimedout") ||
      msg.includes("fetch failed")
    );
  }
  return false;
}

function getErrorStatus(err: unknown): number | null {
  if (typeof err === "object" && err !== null && "status" in err) {
    const val = (err as { status?: unknown }).status;
    if (typeof val === "number") return val;
  }
  return null;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runWithTimeoutAndRetry<T>(
  timeoutMs: number,
  task: (signal: AbortSignal) => Promise<T>,
): Promise<{ ok: true; value: T; attempts: number } | { ok: false; attempts: number; reason: string }> {
  let lastReason = "unknown_error";
  const maxAttempts = 2;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const value = await task(controller.signal);
      clearTimeout(timer);
      return { ok: true, value, attempts: attempt };
    } catch (err) {
      clearTimeout(timer);
      const safeMsg = redactSecretsFromLogs(
        err instanceof Error ? err.message : String(err),
      );
      lastReason = safeMsg;
      if (attempt < maxAttempts && isRetryableError(err)) {
        await sleep(RETRY_BACKOFF_MS * attempt);
        continue;
      }
      return { ok: false, attempts: attempt, reason: lastReason };
    }
  }

  return { ok: false, attempts: maxAttempts, reason: lastReason };
}

export async function generateJson<T>(options: {
  systemInstruction: string;
  contents: string;
  schema: z.ZodType<T>;
  timeoutMs?: number;
}): Promise<AiJsonResponse<T>> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const client = getClient(timeoutMs);
  if (!client) {
    return {
      ok: false,
      meta: {
        source: "heuristics",
        attempts: 0,
        fallbackReason: "missing_api_key",
      },
    };
  }

  const model = getAiModelName();
  const outcome = await runWithTimeoutAndRetry(timeoutMs, async (signal) => {
    const response = await client.models.generateContent({
      model,
      contents: options.contents,
      config: {
        systemInstruction: options.systemInstruction,
        responseMimeType: "application/json",
        abortSignal: signal,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("empty_ai_response");
    }

    const parsed = parseJsonSafely(text);
    const validated = options.schema.safeParse(parsed);
    if (!validated.success) {
      throw new Error("schema_validation_failed");
    }
    return validated.data;
  });

  if (!outcome.ok) {
    console.warn(`[ai/client] generateJson fallback: ${outcome.reason}`);
    return {
      ok: false,
      meta: {
        source: "heuristics",
        attempts: outcome.attempts,
        fallbackReason: outcome.reason,
      },
    };
  }

  return {
    ok: true,
    data: outcome.value,
    meta: {
      source: "ai",
      keyIndex: 0,
      attempts: outcome.attempts,
    },
  };
}

export async function generateJsonWithImage<T>(options: {
  systemInstruction: string;
  textPrompt: string;
  image: { mimeType: string; base64Data: string };
  schema: z.ZodType<T>;
  timeoutMs?: number;
}): Promise<AiJsonResponse<T>> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const client = getClient(timeoutMs);
  if (!client) {
    return {
      ok: false,
      meta: {
        source: "heuristics",
        attempts: 0,
        fallbackReason: "missing_api_key",
      },
    };
  }

  const model = getAiModelName();
  const outcome = await runWithTimeoutAndRetry(timeoutMs, async (signal) => {
    const response = await client.models.generateContent({
      model,
      contents: [
        {
          role: "user",
          parts: [
            { text: options.textPrompt },
            {
              inlineData: {
                mimeType: options.image.mimeType,
                data: options.image.base64Data,
              },
            },
          ],
        },
      ],
      config: {
        systemInstruction: options.systemInstruction,
        responseMimeType: "application/json",
        abortSignal: signal,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("empty_ai_response");
    }

    const parsed = parseJsonSafely(text);
    const validated = options.schema.safeParse(parsed);
    if (!validated.success) {
      throw new Error("schema_validation_failed");
    }
    return validated.data;
  });

  if (!outcome.ok) {
    console.warn(
      `[ai/client] generateJsonWithImage fallback: ${outcome.reason}`,
    );
    return {
      ok: false,
      meta: {
        source: "heuristics",
        attempts: outcome.attempts,
        fallbackReason: outcome.reason,
      },
    };
  }

  return {
    ok: true,
    data: outcome.value,
    meta: {
      source: "ai",
      keyIndex: 0,
      attempts: outcome.attempts,
    },
  };
}

export async function streamText(options: {
  systemInstruction: string;
  contents: Content[];
  timeoutMs?: number;
}): Promise<AiStreamResponse> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const client = getClient(timeoutMs);
  if (!client) {
    return {
      ok: false,
      meta: {
        source: "heuristics",
        attempts: 0,
        fallbackReason: "missing_api_key",
      },
    };
  }

  const model = getAiModelName();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const responseStream = await client.models.generateContentStream({
      model,
      contents: options.contents,
      config: {
        systemInstruction: options.systemInstruction,
        abortSignal: controller.signal,
      },
    });

    const iterator = responseStream[Symbol.asyncIterator]();
    const first = await iterator.next();
    if (first.done) {
      clearTimeout(timer);
      return {
        ok: false,
        meta: {
          source: "heuristics",
          attempts: 1,
          fallbackReason: "empty_stream",
        },
      };
    }

    async function* textGenerator(): AsyncGenerator<string, void, unknown> {
      try {
        const firstText = first.value.text;
        if (firstText) yield firstText;

        while (true) {
          const next = await iterator.next();
          if (next.done) break;
          const chunk = next.value.text;
          if (chunk) yield chunk;
        }
      } finally {
        clearTimeout(timer);
      }
    }

    return {
      ok: true,
      stream: textGenerator(),
      meta: {
        source: "ai",
        keyIndex: 0,
        attempts: 1,
      },
    };
  } catch (err) {
    clearTimeout(timer);
    const safeMsg = redactSecretsFromLogs(
      err instanceof Error ? err.message : String(err),
    );
    console.warn(`[ai/client] streamText fallback: ${safeMsg}`);
    return {
      ok: false,
      meta: {
        source: "heuristics",
        attempts: 1,
        fallbackReason: safeMsg,
      },
    };
  }
}
