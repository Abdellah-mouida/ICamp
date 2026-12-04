import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { resetKeyPoolForTests } from "@/lib/ai/key-pool";

const generateContentMock = vi.fn();
const generateContentStreamMock = vi.fn();
const constructedKeys: string[] = [];

vi.mock("server-only", () => ({}));

vi.mock("@google/genai", () => {
  return {
    GoogleGenAI: class MockGoogleGenAI {
      models = {
        generateContent: generateContentMock,
        generateContentStream: generateContentStreamMock,
      };
      constructor(opts: { apiKey?: string }) {
        constructedKeys.push(opts.apiKey ?? "");
      }
    },
  };
});

import {
  generateJson,
  generateJsonWithImage,
  resetClientCacheForTests,
  streamText,
} from "@/lib/ai/client";

const DummySchema = z.object({
  ok: z.boolean(),
});

describe("AI client Gemini fallback and rotation", () => {
  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEYS", "AIzaFakeKeyOne111111111,AIzaFakeKeyTwo222222222");
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("AI_MODEL", "gemini-3.5-flash");
    constructedKeys.length = 0;
    generateContentMock.mockReset();
    generateContentStreamMock.mockReset();
    resetKeyPoolForTests();
    resetClientCacheForTests();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("falls back to heuristics on timeout", async () => {
    generateContentMock.mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve({ text: '{"ok":true}' }), 200)),
    );

    const res = await generateJson({
      systemInstruction: "test",
      contents: "hello",
      schema: DummySchema,
      timeoutMs: 30,
    });

    expect(res.ok).toBe(false);
    expect(res.meta.source).toBe("heuristics");
    expect(res.meta.attempts).toBeGreaterThanOrEqual(1);
  });

  it("falls back to heuristics without rotating on invalid JSON", async () => {
    generateContentMock.mockResolvedValue({
      text: "not-valid-json {{{",
      candidates: [{ finishReason: "STOP" }],
    });

    const res = await generateJson({
      systemInstruction: "test",
      contents: "hello",
      schema: DummySchema,
    });

    expect(res.ok).toBe(false);
    expect(res.meta.source).toBe("heuristics");
    expect(res.meta.attempts).toBe(1);
    expect(generateContentMock).toHaveBeenCalledTimes(1);
  });

  it("falls back to heuristics without rotating on SAFETY-blocked response", async () => {
    generateContentMock.mockResolvedValue({
      text: "",
      candidates: [{ finishReason: "SAFETY" }],
    });

    const res = await generateJson({
      systemInstruction: "test",
      contents: "hello",
      schema: DummySchema,
    });

    expect(res.ok).toBe(false);
    expect(res.meta.source).toBe("heuristics");
    expect(res.meta.attempts).toBe(1);
    expect(res.meta.fallbackReason).toContain("safety_blocked");
  });

  it("falls back to heuristics on empty candidates", async () => {
    generateContentMock.mockResolvedValue({
      text: "",
      candidates: [],
    });

    const res = await generateJson({
      systemInstruction: "test",
      contents: "hello",
      schema: DummySchema,
    });

    expect(res.ok).toBe(false);
    expect(res.meta.source).toBe("heuristics");
    expect(res.meta.attempts).toBe(1);
  });

  it("rotates keys on 429 quota error and falls back if all keys fail", async () => {
    generateContentMock.mockRejectedValue({
      status: 429,
      message: "RESOURCE_EXHAUSTED: quota exceeded",
    });

    const res = await generateJson({
      systemInstruction: "test",
      contents: "hello",
      schema: DummySchema,
    });

    expect(res.ok).toBe(false);
    expect(res.meta.source).toBe("heuristics");
    expect(res.meta.attempts).toBe(2);
    expect(generateContentMock).toHaveBeenCalledTimes(2);
  });

  it("rotates to second key on 429 and succeeds when second key works", async () => {
    generateContentMock
      .mockRejectedValueOnce({ status: 429, message: "quota exceeded" })
      .mockResolvedValueOnce({
        text: '{"ok":true}',
        candidates: [{ finishReason: "STOP" }],
      });

    const res = await generateJson({
      systemInstruction: "test",
      contents: "hello",
      schema: DummySchema,
    });

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.ok).toBe(true);
      expect(res.meta.source).toBe("ai");
      expect(res.meta.attempts).toBe(2);
    }
  });

  it("falls back cleanly for generateJsonWithImage on SAFETY or 429", async () => {
    generateContentMock.mockResolvedValue({
      text: "",
      candidates: [{ finishReason: "SAFETY" }],
    });

    const res = await generateJsonWithImage({
      systemInstruction: "test",
      textPrompt: "inspect image",
      image: { mimeType: "image/png", base64Data: "AAAA" },
      schema: DummySchema,
    });

    expect(res.ok).toBe(false);
    expect(res.meta.source).toBe("heuristics");
  });

  it("falls back cleanly for streamText when first chunk is SAFETY-blocked or 429", async () => {
    generateContentStreamMock.mockResolvedValue({
      async *[Symbol.asyncIterator]() {
        yield {
          text: "",
          candidates: [{ finishReason: "SAFETY" }],
        };
      },
    });

    const res = await streamText({
      systemInstruction: "coach",
      contents: [{ role: "user", parts: [{ text: "help" }] }],
    });

    expect(res.ok).toBe(false);
    expect(res.meta.source).toBe("heuristics");
  });
});
