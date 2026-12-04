import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

vi.mock("server-only", () => ({}));

type MockMode =
  | { type: "ok"; text: string }
  | { type: "error"; status?: number; message: string; retryAfterMs?: number }
  | { type: "safety" }
  | { type: "stream_ok"; chunks: string[] }
  | { type: "stream_fail_before_first"; status: number; message: string }
  | { type: "stream_fail_after_first"; firstChunk: string };

const keyBehaviors = new Map<string, MockMode[]>();
const keyCalls: string[] = [];

vi.mock("@google/genai", () => {
  class MockGoogleGenAI {
    private apiKey: string;
    constructor(opts: { apiKey: string }) {
      this.apiKey = opts.apiKey;
    }

    models = {
      generateContent: async () => {
        keyCalls.push(this.apiKey);
        const queue = keyBehaviors.get(this.apiKey) ?? [];
        const next = queue.shift() ?? { type: "ok", text: '{"ok":true}' };

        if (next.type === "error") {
          const err = new Error(next.message) as Error & {
            status?: number;
            retryAfterMs?: number;
          };
          err.status = next.status;
          err.retryAfterMs = next.retryAfterMs;
          throw err;
        }

        if (next.type === "safety") {
          return {
            text: "",
            candidates: [{ finishReason: "SAFETY" }],
          };
        }

        if (next.type === "ok") {
          return {
            text: next.text,
            candidates: [{ finishReason: "STOP" }],
          };
        }

        return { text: '{"ok":true}' };
      },

      generateContentStream: async () => {
        keyCalls.push(this.apiKey);
        const queue = keyBehaviors.get(this.apiKey) ?? [];
        const next = queue.shift() ?? {
          type: "stream_ok",
          chunks: ["hello ", "world"],
        };

        if (next.type === "stream_fail_before_first") {
          const err = new Error(next.message) as Error & { status?: number };
          err.status = next.status;
          throw err;
        }

        if (next.type === "stream_fail_after_first") {
          const firstChunk = next.firstChunk;
          return {
            async *[Symbol.asyncIterator]() {
              yield { text: firstChunk };
              throw new Error("mid_stream_drop");
            },
          };
        }

        const chunks = next.type === "stream_ok" ? next.chunks : ["ok"];
        return {
          async *[Symbol.asyncIterator]() {
            for (const c of chunks) {
              yield { text: c };
            }
          },
        };
      },
    };
  }

  return { GoogleGenAI: MockGoogleGenAI };
});

import {
  generateJson,
  getAiHealthStats,
  resetClientCacheForTests,
  streamText,
} from "@/lib/ai/client";
import {
  getKeyHealthSnapshot,
  resetKeyPoolForTests,
} from "@/lib/ai/key-pool";

const TestSchema = z.object({ ok: z.boolean() });

describe("AI Key Pool & Failover", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-04T12:00:00Z"));
    keyBehaviors.clear();
    keyCalls.length = 0;
    resetKeyPoolForTests();
    resetClientCacheForTests();
    process.env.GEMINI_API_KEYS =
      "AIzaFakeKeyOne1111111111111111,AIzaFakeKeyTwo2222222222222222,AIzaFakeKeyThree3333333333333";
    delete process.env.GEMINI_API_KEY;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    process.env = { ...originalEnv };
  });

  it("distributes calls across keys in round-robin order", async () => {
    await generateJson({
      systemInstruction: "sys",
      contents: "1",
      schema: TestSchema,
    });
    await generateJson({
      systemInstruction: "sys",
      contents: "2",
      schema: TestSchema,
    });
    await generateJson({
      systemInstruction: "sys",
      contents: "3",
      schema: TestSchema,
    });

    expect(keyCalls).toEqual([
      "AIzaFakeKeyOne1111111111111111",
      "AIzaFakeKeyTwo2222222222222222",
      "AIzaFakeKeyThree3333333333333",
    ]);
  });

  it("rotates to the next key on 429, 5xx, timeout, and 403", async () => {
    keyBehaviors.set("AIzaFakeKeyOne1111111111111111", [
      { type: "error", status: 429, message: "RESOURCE_EXHAUSTED" },
    ]);
    keyBehaviors.set("AIzaFakeKeyTwo2222222222222222", [
      { type: "error", status: 503, message: "Service unavailable" },
    ]);
    keyBehaviors.set("AIzaFakeKeyThree3333333333333", [
      { type: "ok", text: '{"ok":true}' },
    ]);

    const res = await generateJson({
      systemInstruction: "sys",
      contents: "test",
      schema: TestSchema,
    });

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.meta.keyIndex).toBe(2);
      expect(res.meta.attempts).toBe(3);
    }
    expect(getKeyHealthSnapshot(0)?.lastErrorType).toBe("rate_limit");
    expect(getKeyHealthSnapshot(1)?.lastErrorType).toBe("server_or_timeout");

    // Next test: 403 disables key for 30m and timeout rotates
    resetKeyPoolForTests();
    resetClientCacheForTests();
    keyBehaviors.set("AIzaFakeKeyOne1111111111111111", [
      { type: "error", status: 403, message: "API key not valid" },
    ]);
    keyBehaviors.set("AIzaFakeKeyTwo2222222222222222", [
      { type: "error", message: "Request timeout exceeded" },
    ]);
    keyBehaviors.set("AIzaFakeKeyThree3333333333333", [
      { type: "ok", text: '{"ok":true}' },
    ]);

    const res2 = await generateJson({
      systemInstruction: "sys",
      contents: "test",
      schema: TestSchema,
    });
    expect(res2.ok).toBe(true);
    expect(getKeyHealthSnapshot(0)?.lastErrorType).toBe("auth");
    expect(getKeyHealthSnapshot(1)?.lastErrorType).toBe("server_or_timeout");
  });

  it("does NOT rotate on 400 bad request or safety-blocked responses", async () => {
    keyBehaviors.set("AIzaFakeKeyOne1111111111111111", [
      { type: "error", status: 400, message: "Bad request payload" },
    ]);

    const res400 = await generateJson({
      systemInstruction: "sys",
      contents: "bad",
      schema: TestSchema,
    });
    expect(res400.ok).toBe(false);
    expect(res400.meta.attempts).toBe(1);
    expect(keyCalls).toHaveLength(1);

    keyCalls.length = 0;
    keyBehaviors.set("AIzaFakeKeyTwo2222222222222222", [{ type: "safety" }]);

    const resSafety = await generateJson({
      systemInstruction: "sys",
      contents: "unsafe",
      schema: TestSchema,
    });
    expect(resSafety.ok).toBe(false);
    expect(resSafety.meta.attempts).toBe(1);
    expect(keyCalls).toHaveLength(1);
  });

  it("respects cooldowns and re-enables keys after cooldown expires", async () => {
    keyBehaviors.set("AIzaFakeKeyOne1111111111111111", [
      { type: "error", status: 429, message: "429 quota" },
    ]);
    keyBehaviors.set("AIzaFakeKeyTwo2222222222222222", [
      { type: "ok", text: '{"ok":true}' },
    ]);

    await generateJson({
      systemInstruction: "sys",
      contents: "first",
      schema: TestSchema,
    });

    expect(getAiHealthStats()).toEqual({
      configuredKeys: 3,
      availableNow: 2,
    });

    // Advance 61 seconds past the 60s 429 cooldown
    vi.advanceTimersByTime(61_000);
    expect(getAiHealthStats()).toEqual({
      configuredKeys: 3,
      availableNow: 3,
    });
  });

  it("returns heuristic fallback immediately when all keys are cooling down (>2s)", async () => {
    keyBehaviors.set("AIzaFakeKeyOne1111111111111111", [
      { type: "error", status: 429, message: "429" },
    ]);
    keyBehaviors.set("AIzaFakeKeyTwo2222222222222222", [
      { type: "error", status: 429, message: "429" },
    ]);
    keyBehaviors.set("AIzaFakeKeyThree3333333333333", [
      { type: "error", status: 429, message: "429" },
    ]);

    const firstAttempt = await generateJson({
      systemInstruction: "sys",
      contents: "fail all",
      schema: TestSchema,
    });
    expect(firstAttempt.ok).toBe(false);
    expect(firstAttempt.meta.source).toBe("heuristics");

    keyCalls.length = 0;
    const secondAttempt = await generateJson({
      systemInstruction: "sys",
      contents: "skipped while cooling",
      schema: TestSchema,
    });
    expect(secondAttempt.ok).toBe(false);
    expect(secondAttempt.meta.attempts).toBe(0);
    expect(keyCalls).toHaveLength(0);
  });

  it("streams failover BEFORE first chunk, and does NOT switch keys mid-stream", async () => {
    keyBehaviors.set("AIzaFakeKeyOne1111111111111111", [
      { type: "stream_fail_before_first", status: 429, message: "429 limit" },
    ]);
    keyBehaviors.set("AIzaFakeKeyTwo2222222222222222", [
      { type: "stream_ok", chunks: ["Stay ", "safe!"] },
    ]);

    const streamRes = await streamText({
      systemInstruction: "sys",
      contents: [{ role: "user", parts: [{ text: "hi" }] }],
    });

    expect(streamRes.ok).toBe(true);
    if (streamRes.ok) {
      expect(streamRes.meta.keyIndex).toBe(1);
      const collected: string[] = [];
      for await (const c of streamRes.stream) {
        collected.push(c);
      }
      expect(collected.join("")).toBe("Stay safe!");
    }

    // Now test failure AFTER first chunk: must throw rather than silently swapping keys
    resetKeyPoolForTests();
    resetClientCacheForTests();
    keyCalls.length = 0;
    keyBehaviors.set("AIzaFakeKeyOne1111111111111111", [
      { type: "stream_fail_after_first", firstChunk: "Partial " },
    ]);

    const midFailRes = await streamText({
      systemInstruction: "sys",
      contents: [{ role: "user", parts: [{ text: "hi" }] }],
    });
    expect(midFailRes.ok).toBe(true);
    expect(keyCalls).toHaveLength(1);
    if (midFailRes.ok) {
      const iter = midFailRes.stream[Symbol.asyncIterator]();
      expect((await iter.next()).value).toBe("Partial ");
      await expect(iter.next()).rejects.toThrow("mid_stream_drop");
      expect(keyCalls).toHaveLength(1);
    }
  });

  it("never leaks API key values in logs or metadata", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});

    const secretKey = "AIzaSecretValueNeverLeak999999999";
    process.env.GEMINI_API_KEYS = secretKey;
    resetKeyPoolForTests();
    resetClientCacheForTests();

    keyBehaviors.set(secretKey, [
      {
        type: "error",
        status: 403,
        message: `API key not valid: ${secretKey}`,
      },
    ]);

    const res = await generateJson({
      systemInstruction: "sys",
      contents: "test",
      schema: TestSchema,
    });

    const serializedMeta = JSON.stringify(res);
    expect(serializedMeta).not.toContain(secretKey);

    const allLogs = [
      ...errorSpy.mock.calls.flat(),
      ...warnSpy.mock.calls.flat(),
      ...infoSpy.mock.calls.flat(),
    ].join("\n");
    expect(allLogs).not.toContain(secretKey);
  });

  it("ensures no client component or NEXT_PUBLIC_ variable references server secrets", () => {
    const srcRoot = path.resolve(process.cwd(), "src");
    const files: string[] = [];

    function walk(dir: string): void {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (
          /\.(ts|tsx)$/.test(entry.name) &&
          !/\.test\.(ts|tsx)$/.test(entry.name)
        ) {
          files.push(full);
        }
      }
    }

    walk(srcRoot);

    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      expect(content).not.toMatch(/NEXT_PUBLIC_GEMINI_API_KEY/);
      expect(content).not.toMatch(/NEXT_PUBLIC_SESSION_SECRET/);
      expect(content).not.toMatch(/NEXT_PUBLIC_TEAM_ADMIN_CODE/);

      if (/^\s*["']use client["'];/m.test(content)) {
        expect(content).not.toMatch(/GEMINI_API_KEY/);
        expect(content).not.toMatch(/GEMINI_API_KEYS/);
        expect(content).not.toMatch(/SESSION_SECRET/);
        expect(content).not.toMatch(/TEAM_ADMIN_CODE/);
      }
    }
  });
});
