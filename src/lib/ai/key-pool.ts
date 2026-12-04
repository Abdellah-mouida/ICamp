import "server-only";
import { z } from "zod";
import { redactSecretsFromLogs } from "@/lib/ai/redact";

export type KeyErrorType =
  | "rate_limit"
  | "auth"
  | "server_or_timeout"
  | "bad_request"
  | "safety_or_empty"
  | "invalid_json";

export interface KeyHealthState {
  failures: number;
  cooldownUntil: number;
  lastErrorType: KeyErrorType | null;
}

export interface ErrorClassification {
  shouldRotate: boolean;
  cooldownMs: number;
  errorType: KeyErrorType;
  safeMessage: string;
}

export interface KeySelection {
  index: number;
  key: string;
  waitMs: number;
}

export interface KeyPoolStats {
  configuredKeys: number;
  availableNow: number;
}

const MAX_KEYS = 10;
const DEFAULT_RATE_LIMIT_COOLDOWN_MS = 60_000;
const MAX_RATE_LIMIT_COOLDOWN_MS = 5 * 60_000;
const AUTH_DISABLE_COOLDOWN_MS = 30 * 60_000;
const TRANSIENT_COOLDOWN_MS = 15_000;
const MAX_WAIT_ALL_COOLING_MS = 2_000;

const KeyListSchema = z.array(z.string().min(1)).min(1).max(MAX_KEYS);

interface KeyPoolInternalState {
  signature: string;
  keys: string[];
  health: Map<number, KeyHealthState>;
  nextCursor: number;
  warnedNotConfigured: boolean;
}

const state: KeyPoolInternalState = {
  signature: "",
  keys: [],
  health: new Map<number, KeyHealthState>(),
  nextCursor: 0,
  warnedNotConfigured: false,
};

function parseConfiguredKeys(): { signature: string; keys: string[] } {
  const multiRaw = process.env.GEMINI_API_KEYS ?? "";
  const singleRaw = process.env.GEMINI_API_KEY ?? "";
  const signature = `${multiRaw}::${singleRaw}`;

  const rawCandidates =
    multiRaw.trim().length > 0
      ? multiRaw.split(",")
      : singleRaw.trim().length > 0
        ? [singleRaw]
        : [];

  const deduped: string[] = [];
  const seen = new Set<string>();
  for (const item of rawCandidates) {
    const trimmed = item.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    deduped.push(trimmed);
    if (deduped.length >= MAX_KEYS) break;
  }

  const parsed = KeyListSchema.safeParse(deduped);
  if (!parsed.success) {
    return { signature, keys: [] };
  }

  return { signature, keys: parsed.data };
}

function ensurePoolSynced(): void {
  const { signature, keys } = parseConfiguredKeys();
  if (signature === state.signature) {
    return;
  }

  state.signature = signature;
  state.keys = keys;
  state.health = new Map<number, KeyHealthState>();
  state.nextCursor = 0;

  for (let i = 0; i < keys.length; i += 1) {
    state.health.set(i, {
      failures: 0,
      cooldownUntil: 0,
      lastErrorType: null,
    });
  }

  if (keys.length === 0 && !state.warnedNotConfigured) {
    state.warnedNotConfigured = true;
    console.warn(
      "[ai/key-pool] Gemini API keys not configured; AI layer will use heuristics only.",
    );
  }
}

export function resetKeyPoolForTests(): void {
  state.signature = "";
  state.keys = [];
  state.health = new Map();
  state.nextCursor = 0;
  state.warnedNotConfigured = false;
}

export function getPoolSignature(): string {
  ensurePoolSynced();
  return state.signature;
}

export function getKeyPoolStats(now: number = Date.now()): KeyPoolStats {
  ensurePoolSynced();
  let availableNow = 0;
  for (let i = 0; i < state.keys.length; i += 1) {
    const h = state.health.get(i);
    if (!h || h.cooldownUntil <= now) {
      availableNow += 1;
    }
  }
  return {
    configuredKeys: state.keys.length,
    availableNow,
  };
}

export function getKeyHealthSnapshot(index: number): KeyHealthState | null {
  ensurePoolSynced();
  const h = state.health.get(index);
  return h ? { ...h } : null;
}

/**
 * Selects the next healthy key in round-robin order, excluding keys already tried
 * during the current request. If all unexcluded keys are cooling down, picks the
 * soonest-recovering key ONLY if it becomes available within 2 seconds.
 */
export function selectNextKey(
  excludedIndices: Set<number>,
  now: number = Date.now(),
): KeySelection | null {
  ensurePoolSynced();
  const total = state.keys.length;
  if (total === 0) {
    return null;
  }

  for (let offset = 0; offset < total; offset += 1) {
    const idx = (state.nextCursor + offset) % total;
    if (excludedIndices.has(idx)) continue;

    const h = state.health.get(idx);
    if (!h || h.cooldownUntil <= now) {
      state.nextCursor = (idx + 1) % total;
      return {
        index: idx,
        key: state.keys[idx]!,
        waitMs: 0,
      };
    }
  }

  // All unexcluded keys are cooling down — check if the soonest ends within 2s
  let soonestIdx: number | null = null;
  let soonestUntil = Infinity;

  for (let offset = 0; offset < total; offset += 1) {
    const idx = (state.nextCursor + offset) % total;
    if (excludedIndices.has(idx)) continue;
    const h = state.health.get(idx);
    const until = h?.cooldownUntil ?? 0;
    if (until < soonestUntil) {
      soonestUntil = until;
      soonestIdx = idx;
    }
  }

  if (soonestIdx !== null) {
    const waitMs = Math.max(0, soonestUntil - now);
    if (waitMs <= MAX_WAIT_ALL_COOLING_MS) {
      state.nextCursor = (soonestIdx + 1) % total;
      return {
        index: soonestIdx,
        key: state.keys[soonestIdx]!,
        waitMs,
      };
    }
  }

  return null;
}

function getNumericStatus(err: unknown): number | null {
  if (typeof err === "object" && err !== null) {
    const record = err as Record<string, unknown>;
    if (typeof record.status === "number") return record.status;
    if (typeof record.statusCode === "number") return record.statusCode;
    if (typeof record.code === "number") return record.code;
  }
  return null;
}

function extractRetryDelayMs(err: unknown, message: string): number {
  if (typeof err === "object" && err !== null && "retryAfterMs" in err) {
    const ms = (err as { retryAfterMs?: unknown }).retryAfterMs;
    if (typeof ms === "number" && ms > 0) {
      return Math.min(ms, MAX_RATE_LIMIT_COOLDOWN_MS);
    }
  }

  const secMatch = message.match(/retry(?:\s*in|\s*after|\s*delay)?[\s:=]+(\d+(?:\.\d+)?)\s*s/i);
  if (secMatch?.[1]) {
    const parsedMs = Math.ceil(Number(secMatch[1]) * 1000);
    if (Number.isFinite(parsedMs) && parsedMs > 0) {
      return Math.min(parsedMs, MAX_RATE_LIMIT_COOLDOWN_MS);
    }
  }

  return DEFAULT_RATE_LIMIT_COOLDOWN_MS;
}

export function classifyAiError(err: unknown): ErrorClassification {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const safeMessage = redactSecretsFromLogs(rawMessage);
  const lower = safeMessage.toLowerCase();
  const status = getNumericStatus(err);

  // Auth errors (401/403 or explicit invalid API key message, even if Google sends status 400)
  if (
    status === 401 ||
    status === 403 ||
    lower.includes("api key not valid") ||
    lower.includes("api_key_invalid") ||
    lower.includes("permission_denied") ||
    lower.includes("unauthenticated")
  ) {
    return {
      shouldRotate: true,
      cooldownMs: AUTH_DISABLE_COOLDOWN_MS,
      errorType: "auth",
      safeMessage,
    };
  }

  // Non-key errors: safety blocks, empty candidates, invalid JSON/schema, bad request (400)
  if (
    lower.includes("safety") ||
    lower.includes("prohibited_content") ||
    lower.includes("recitation") ||
    lower.includes("empty_ai_response") ||
    lower.includes("empty_stream") ||
    lower.includes("no candidates")
  ) {
    return {
      shouldRotate: false,
      cooldownMs: 0,
      errorType: "safety_or_empty",
      safeMessage,
    };
  }

  if (
    lower.includes("schema_validation_failed") ||
    err instanceof SyntaxError ||
    lower.includes("unexpected token") ||
    lower.includes("json")
  ) {
    return {
      shouldRotate: false,
      cooldownMs: 0,
      errorType: "invalid_json",
      safeMessage,
    };
  }

  if (status === 400 || lower.includes("invalid_argument") || lower.includes("bad request")) {
    return {
      shouldRotate: false,
      cooldownMs: 0,
      errorType: "bad_request",
      safeMessage,
    };
  }

  // Quota / Rate limit (429)
  if (
    status === 429 ||
    lower.includes("429") ||
    lower.includes("resource_exhausted") ||
    lower.includes("quota") ||
    lower.includes("rate limit")
  ) {
    return {
      shouldRotate: true,
      cooldownMs: extractRetryDelayMs(err, safeMessage),
      errorType: "rate_limit",
      safeMessage,
    };
  }

  // 5xx or timeout / transient network errors
  if (
    (status !== null && status >= 500) ||
    lower.includes("timeout") ||
    lower.includes("aborted") ||
    lower.includes("abort") ||
    lower.includes("etimedout") ||
    lower.includes("econnreset") ||
    lower.includes("fetch failed") ||
    lower.includes("unavailable") ||
    lower.includes("internal")
  ) {
    return {
      shouldRotate: true,
      cooldownMs: TRANSIENT_COOLDOWN_MS,
      errorType: "server_or_timeout",
      safeMessage,
    };
  }

  // Unknown non-transport errors do not rotate blindly
  return {
    shouldRotate: false,
    cooldownMs: 0,
    errorType: "bad_request",
    safeMessage,
  };
}

export function reportKeySuccess(index: number): void {
  ensurePoolSynced();
  if (index < 0 || index >= state.keys.length) return;
  state.health.set(index, {
    failures: 0,
    cooldownUntil: 0,
    lastErrorType: null,
  });
}

export function reportKeyFailure(
  index: number,
  classification: ErrorClassification,
  now: number = Date.now(),
): void {
  ensurePoolSynced();
  if (index < 0 || index >= state.keys.length) return;
  const current = state.health.get(index) ?? {
    failures: 0,
    cooldownUntil: 0,
    lastErrorType: null,
  };

  const cooldownUntil =
    classification.cooldownMs > 0 ? now + classification.cooldownMs : 0;

  state.health.set(index, {
    failures: current.failures + 1,
    cooldownUntil,
    lastErrorType: classification.errorType,
  });

  if (classification.errorType === "auth") {
    console.error(
      `[ai/key-pool] key #${index} disabled for 30m (${classification.errorType}): ${classification.safeMessage}`,
    );
  } else if (classification.shouldRotate) {
    console.warn(
      `[ai/key-pool] key #${index} cooling down for ${Math.round(classification.cooldownMs / 1000)}s (${classification.errorType}): ${classification.safeMessage}`,
    );
  }
}
