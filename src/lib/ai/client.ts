import "server-only";
import { GoogleGenAI, type Content } from "@google/genai";
import type { z } from "zod";
import {
  classifyAiError,
  getKeyPoolStats,
  getPoolSignature,
  type KeyPoolStats,
  reportKeyFailure,
  reportKeySuccess,
  selectNextKey,
} from "@/lib/ai/key-pool";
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
const DEFAULT_TOTAL_BUDGET_MS = 12_000;

let cachedSignature = "";
const clientCache = new Map<number, GoogleGenAI>();

export function resetClientCacheForTests(): void {
  cachedSignature = "";
  clientCache.clear();
}

function getClientForKey(
  index: number,
  apiKey: string,
  timeoutMs: number,
): GoogleGenAI {
  const sig = getPoolSignature();
  if (sig !== cachedSignature) {
    cachedSignature = sig;
    clientCache.clear();
  }

  const existing = clientCache.get(index);
  if (existing) {
    return existing;
  }

  const created = new GoogleGenAI({
    apiKey,
    httpOptions: { timeout: timeoutMs },
  });
  clientCache.set(index, created);
  return created;
}

export function getAiModelName(): string {
  return process.env.AI_MODEL?.trim() || DEFAULT_MODEL;
}

export function getAiHealthStats(): KeyPoolStats {
  return getKeyPoolStats();
}

function parseJsonSafely(rawText: string): unknown {
  const trimmed = rawText.trim();
  const unwrapped = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(unwrapped);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withKeyFailover<T>(
  budgetMs: number,
  operationName: string,
  executeAttempt: (
    client: GoogleGenAI,
    keyIndex: number,
    signal: AbortSignal,
    remainingMs: number,
  ) => Promise<T>,
): Promise<
  | { ok: true; value: T; keyIndex: number; attempts: number }
  | { ok: false; attempts: number; reason: string }
> {
  const stats = getKeyPoolStats();
  if (stats.configuredKeys === 0) {
    return {
      ok: false,
      attempts: 0,
      reason: "not_configured",
    };
  }

  const deadline = Date.now() + budgetMs;
  const triedIndices = new Set<number>();
  let attempts = 0;
  let lastReason = "all_keys_unavailable";

  while (triedIndices.size < stats.configuredKeys) {
    const remainingBeforeWait = deadline - Date.now();
    if (remainingBeforeWait <= 0) {
      lastReason = "time_budget_exhausted";
      break;
    }

    const selection = selectNextKey(triedIndices);
    if (!selection) {
      lastReason = attempts === 0 ? "all_keys_cooling_down" : lastReason;
      break;
    }

    triedIndices.add(selection.index);

    if (selection.waitMs > 0) {
      if (selection.waitMs >= remainingBeforeWait) {
        lastReason = "time_budget_exhausted";
        break;
      }
      await sleep(selection.waitMs);
    }

    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) {
      lastReason = "time_budget_exhausted";
      break;
    }

    attempts += 1;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), remainingMs);

    try {
      const client = getClientForKey(selection.index, selection.key, remainingMs);
      const timeoutPromise = new Promise<never>((_, reject) => {
        if (controller.signal.aborted) {
          reject(new Error("request_timeout"));
          return;
        }
        controller.signal.addEventListener(
          "abort",
          () => reject(new Error("request_timeout")),
          { once: true },
        );
      });
      const value = await Promise.race([
        executeAttempt(client, selection.index, controller.signal, remainingMs),
        timeoutPromise,
      ]);
      clearTimeout(timer);
      reportKeySuccess(selection.index);
      console.info(
        `[ai/client] ${operationName} succeeded via key #${selection.index} (attempts=${attempts})`,
      );
      return {
        ok: true,
        value,
        keyIndex: selection.index,
        attempts,
      };
    } catch (err) {
      clearTimeout(timer);
      const classification = classifyAiError(err);
      lastReason = classification.safeMessage;

      if (!classification.shouldRotate) {
        console.warn(
          `[ai/client] ${operationName} aborted without rotation (${classification.errorType}): ${classification.safeMessage}`,
        );
        return {
          ok: false,
          attempts,
          reason: classification.safeMessage,
        };
      }

      reportKeyFailure(selection.index, classification);
    }
  }

  console.warn(
    `[ai/client] ${operationName} falling back to heuristics (attempts=${attempts}, reason=${redactSecretsFromLogs(lastReason)})`,
  );
  return {
    ok: false,
    attempts,
    reason: lastReason,
  };
}

function validateGeneratedJson<T>(
  response: {
    text?: string;
    candidates?: Array<{ finishReason?: string }>;
  },
  schema: z.ZodType<T>,
): T {
  const finishReason = response.candidates?.[0]?.finishReason;
  if (finishReason && /safety|prohibited|recitation/i.test(finishReason)) {
    throw new Error(`safety_blocked:${finishReason}`);
  }

  const text = response.text;
  if (!text) {
    throw new Error("empty_ai_response");
  }

  const parsed = parseJsonSafely(text);
  const validated = schema.safeParse(parsed);
  if (!validated.success) {
    throw new Error("schema_validation_failed");
  }
  return validated.data;
}

export async function generateJson<T>(options: {
  systemInstruction: string;
  contents: string;
  schema: z.ZodType<T>;
  timeoutMs?: number;
}): Promise<AiJsonResponse<T>> {
  const budgetMs = options.timeoutMs ?? DEFAULT_TOTAL_BUDGET_MS;
  const model = getAiModelName();

  const outcome = await withKeyFailover(
    budgetMs,
    "generateJson",
    async (client, _keyIndex, signal) => {
      const response = await client.models.generateContent({
        model,
        contents: options.contents,
        config: {
          systemInstruction: options.systemInstruction,
          responseMimeType: "application/json",
          abortSignal: signal,
        },
      });
      return validateGeneratedJson(response, options.schema);
    },
  );

  if (!outcome.ok) {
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
      keyIndex: outcome.keyIndex,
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
  const budgetMs = options.timeoutMs ?? DEFAULT_TOTAL_BUDGET_MS;
  const model = getAiModelName();

  const outcome = await withKeyFailover(
    budgetMs,
    "generateJsonWithImage",
    async (client, _keyIndex, signal) => {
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
      return validateGeneratedJson(response, options.schema);
    },
  );

  if (!outcome.ok) {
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
      keyIndex: outcome.keyIndex,
      attempts: outcome.attempts,
    },
  };
}

export async function streamText(options: {
  systemInstruction: string;
  contents: Content[];
  timeoutMs?: number;
}): Promise<AiStreamResponse> {
  const budgetMs = options.timeoutMs ?? DEFAULT_TOTAL_BUDGET_MS;
  const model = getAiModelName();

  const outcome = await withKeyFailover(
    budgetMs,
    "streamText",
    async (client, _keyIndex, signal) => {
      const responseStream = await client.models.generateContentStream({
        model,
        contents: options.contents,
        config: {
          systemInstruction: options.systemInstruction,
          abortSignal: signal,
        },
      });

      const iterator = responseStream[Symbol.asyncIterator]();
      const first = await iterator.next();
      if (first.done) {
        throw new Error("empty_stream");
      }

      const firstFinish = first.value.candidates?.[0]?.finishReason;
      if (firstFinish && /safety|prohibited|recitation/i.test(firstFinish)) {
        throw new Error(`safety_blocked:${firstFinish}`);
      }

      const firstChunk = first.value.text ?? "";
      if (!firstChunk) {
        throw new Error("empty_stream");
      }

      async function* textGenerator(): AsyncGenerator<string, void, unknown> {
        if (firstChunk) yield firstChunk;
        while (true) {
          const next = await iterator.next();
          if (next.done) break;
          const chunk = next.value.text;
          if (chunk) yield chunk;
        }
      }

      return textGenerator();
    },
  );

  if (!outcome.ok) {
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
    stream: outcome.value,
    meta: {
      source: "ai",
      keyIndex: outcome.keyIndex,
      attempts: outcome.attempts,
    },
  };
}
