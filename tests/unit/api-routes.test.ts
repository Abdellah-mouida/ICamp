import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  behavior: "ok" as "ok" | "429" | "timeout" | "invalid_json" | "safety" | "empty",
  teamAuthorized: false,
}));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => undefined,
    set: () => {},
    delete: () => {},
  }),
}));

vi.mock("@/lib/session", async () => {
  const actual = await vi.importActual<typeof import("@/lib/session")>("@/lib/session");
  return {
    ...actual,
    isTeamAdminAuthenticated: async () => state.teamAuthorized,
    getDemoUserSessionId: async () => null,
  };
});

vi.mock("@google/genai", () => ({
  GoogleGenAI: class MockGoogleGenAI {
    models = {
      generateContent: async () => {
        if (state.behavior === "429") {
          const err = new Error("Resource exhausted") as Error & { status: number };
          err.status = 429;
          throw err;
        }
        if (state.behavior === "timeout") {
          const err = new Error("Aborted");
          err.name = "AbortError";
          throw err;
        }
        if (state.behavior === "invalid_json") {
          return { text: "{not valid json", candidates: [{ finishReason: "STOP" }] };
        }
        if (state.behavior === "safety") {
          return { text: "", candidates: [{ finishReason: "SAFETY" }] };
        }
        if (state.behavior === "empty") {
          return { text: "", candidates: [] };
        }
        return {
          text: JSON.stringify({
            riskScore: 15,
            riskLevel: "SAFE",
            summary: "No warning signals found.",
            clues: [],
            recommendedReflex: [
              { phase: "STOP", action: "Pause and double check." },
              { phase: "VERIFY", action: "Verify in official app." },
              { phase: "REPORT", action: "Report if suspicious." },
            ],
            doNot: ["Never share your code."],
            language: "fr",
          }),
          candidates: [{ finishReason: "STOP" }],
        };
      },
      generateContentStream: async () => {
        if (state.behavior !== "ok") {
          const err = new Error("Quota exceeded") as Error & { status: number };
          err.status = 429;
          throw err;
        }
        return (async function* () {
          yield { text: "Voici ", candidates: [{ finishReason: "STOP" }] };
          yield { text: "mon conseil.", candidates: [{ finishReason: "STOP" }] };
        })();
      },
    };
  },
}));

import { POST as analyzePost } from "@/app/api/ai/analyze/route";
import { POST as callPost } from "@/app/api/ai/call/route";
import { POST as coachPost } from "@/app/api/ai/coach/route";
import { POST as guardPost } from "@/app/api/ai/guard/route";
import { POST as linkPost } from "@/app/api/ai/link/route";
import { GET as healthGet } from "@/app/api/health/route";
import { POST as teamPost } from "@/app/api/team/route";
import { DELETE as teamDelete } from "@/app/api/team/[id]/route";
import { resetKeyPoolForTests } from "@/lib/ai/key-pool";

function jsonReq(url: string, body: unknown, ip = "198.51.100.10", method = "POST"): Request {
  return new Request(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

describe("API routes validation, rate-limit, auth & AI fallback", () => {
  const prevKeys = process.env.GEMINI_API_KEYS;
  const prevKey = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    process.env.GEMINI_API_KEYS = "AIzaSyTestKey1,AIzaSyTestKey2";
    process.env.GEMINI_API_KEY = "AIzaSyTestKey1";
    state.behavior = "ok";
    state.teamAuthorized = false;
    resetKeyPoolForTests();
  });

  afterEach(() => {
    process.env.GEMINI_API_KEYS = prevKeys;
    process.env.GEMINI_API_KEY = prevKey;
    resetKeyPoolForTests();
  });

  it("/api/ai/link rejects invalid/oversized input with 400 and falls back cleanly on 429/timeout/invalid_json/safety", async () => {
    const badRes = await linkPost(jsonReq("http://localhost/api/ai/link", { input: "a" }, "10.0.0.1"));
    expect(badRes.status).toBe(400);

    const oversized = await linkPost(
      jsonReq("http://localhost/api/ai/link", { input: "x".repeat(2600) }, "10.0.0.2"),
    );
    expect(oversized.status).toBe(400);

    for (const mode of ["429", "timeout", "invalid_json", "safety", "empty"] as const) {
      state.behavior = mode;
      resetKeyPoolForTests();
      const res = await linkPost(
        jsonReq(
          "http://localhost/api/ai/link",
          {
            input: "http://banque-demo-secure-login.xyz/urgent-debloquer",
            inputType: "link",
            locale: "fr",
          },
          `10.0.1.${mode.length}`,
        ),
      );
      expect(res.status).toBe(200);
      const data = (await res.json()) as { fallback: boolean; source: string; riskLevel: string };
      expect(data.fallback).toBe(true);
      expect(data.source).toBe("heuristics");
      expect(data.riskLevel).toBe("DANGEROUS");
    }
  });

  it("/api/ai/link enforces rate limiting (429)", async () => {
    const ip = `203.0.113.${Math.floor(Math.random() * 200) + 20}`;
    let lastStatus = 200;
    for (let i = 0; i < 31; i += 1) {
      const res = await linkPost(
        jsonReq(
          "http://localhost/api/ai/link",
          { input: "https://banque-demo.example/aide", inputType: "link", locale: "fr" },
          ip,
        ),
      );
      lastStatus = res.status;
    }
    expect(lastStatus).toBe(429);
  });

  it("/api/ai/call handles validation and AI fallback", async () => {
    const bad = await callPost(jsonReq("http://localhost/api/ai/call", { transcript: "hi" }, "10.0.2.1"));
    expect(bad.status).toBe(400);

    state.behavior = "429";
    const ok = await callPost(
      jsonReq(
        "http://localhost/api/ai/call",
        {
          transcript: "Bonjour service fraude, dictez-moi votre code OTP reçu par SMS tout de suite et gardez cet appel confidentiel.",
          locale: "fr",
        },
        "10.0.2.2",
      ),
    );
    expect(ok.status).toBe(200);
    const data = (await ok.json()) as { riskLevel: string; fallback: boolean };
    expect(data.riskLevel).toBe("DANGEROUS");
    expect(data.fallback).toBe(true);
  });

  it("/api/ai/analyze & /api/ai/guard fall back gracefully on AI failures", async () => {
    state.behavior = "timeout";
    const analyzeRes = await analyzePost(
      jsonReq(
        "http://localhost/api/ai/analyze",
        {
          message: "URGENT: code OTP requis pour débloquer votre carte sur https://evil.test/login",
          channel: "SMS",
          locale: "fr",
        },
        "10.0.3.1",
      ),
    );
    expect(analyzeRes.status).toBe(200);
    const analyzeJson = (await analyzeRes.json()) as { fallback: boolean; riskLevel: string };
    expect(analyzeJson.fallback).toBe(true);
    expect(analyzeJson.riskLevel).toBe("dangerous");

    state.behavior = "invalid_json";
    const guardRes = await guardPost(
      jsonReq(
        "http://localhost/api/ai/guard",
        {
          amount: 7500,
          beneficiaryName: "Compte Inconnu",
          isNewBeneficiary: true,
          locale: "fr",
          context: {
            someoneCalledMe: true,
            toldToHurry: true,
            askedToKeepSecret: true,
            newBeneficiary: true,
            askedForCode: true,
          },
        },
        "10.0.3.2",
      ),
    );
    expect(guardRes.status).toBe(200);
    const guardJson = (await guardRes.json()) as { verdict: string; fallback: boolean };
    expect(guardJson.verdict).toBe("DANGEROUS");
    expect(guardJson.fallback).toBe(true);
  });

  it("/api/ai/coach streams SSE and falls back when Gemini fails", async () => {
    state.behavior = "429";
    const res = await coachPost(
      jsonReq(
        "http://localhost/api/ai/coach",
        {
          mode: "coach",
          locale: "fr",
          persona: "SENIOR",
          messages: [{ role: "user", content: "On m'a demandé mon code OTP par téléphone." }],
        },
        "10.0.4.1",
      ),
    );
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toContain('"type":"chunk"');
    expect(text).toContain('"fallback":true');
  });

  it("/api/team rejects unauthorized writes with 401 and /api/health hides secrets", async () => {
    state.teamAuthorized = false;
    const postRes = await teamPost(
      jsonReq(
        "http://localhost/api/team",
        { fullName: "Test Member", role: "Dev", bio: "Bio" },
        "10.0.5.1",
      ),
    );
    expect(postRes.status).toBe(401);

    const delRes = await teamDelete(
      new Request("http://localhost/api/team/mem_1", {
        method: "DELETE",
        headers: { "x-forwarded-for": "10.0.5.2" },
      }),
      { params: Promise.resolve({ id: "mem_1" }) },
    );
    expect(delRes.status).toBe(401);

    const healthRes = await healthGet();
    const healthBody = await healthRes.text();
    expect(healthBody).not.toContain("AIzaSyTestKey1");
    expect(healthBody).toContain("configuredKeys");
  });
});
