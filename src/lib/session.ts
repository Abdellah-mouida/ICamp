import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";

export const TEAM_ADMIN_COOKIE_NAME = "wafa_team_admin";
export const DEMO_USER_COOKIE_NAME = "wafa_demo_user";

const TEAM_ADMIN_TTL_SECONDS = 8 * 60 * 60; // 8 hours
const DEMO_USER_TTL_SECONDS = 24 * 60 * 60; // 24 hours

let warnedMissingSessionSecret = false;

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 32) {
    return configured;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SESSION_SECRET must be configured with at least 32 characters in production.",
    );
  }

  if (!warnedMissingSessionSecret) {
    warnedMissingSessionSecret = true;
    console.warn(
      "[session] SESSION_SECRET is missing or <32 chars; using an ephemeral dev signing secret. Set SESSION_SECRET in .env before production.",
    );
  }

  const seed = process.env.TEAM_ADMIN_CODE?.trim() || "vigilance-ia-dev-local";
  return crypto.createHash("sha256").update(`dev:${seed}`).digest("hex");
}

interface SessionPayload {
  sub: string;
  role: "team_admin" | "demo_user";
  exp: number;
}

function signPayload(payload: SessionPayload): string {
  const secret = getSessionSecret();
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken(
  token: string | undefined,
  expectedRole: SessionPayload["role"],
): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const secret = getSessionSecret();
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as Partial<SessionPayload>;
    if (
      typeof parsed.sub !== "string" ||
      parsed.role !== expectedRole ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }
    if (Date.now() >= parsed.exp) {
      return null;
    }
    return parsed as SessionPayload;
  } catch {
    return null;
  }
}

export function verifyTeamAdminPasscode(candidate: string): boolean {
  const configured = process.env.TEAM_ADMIN_CODE?.trim();
  if (!configured || !candidate) {
    return false;
  }

  // Hash both sides to fixed 32-byte digests before constant-time comparison.
  const a = crypto.createHash("sha256").update(candidate.trim(), "utf8").digest();
  const b = crypto.createHash("sha256").update(configured, "utf8").digest();
  return crypto.timingSafeEqual(a, b);
}

export async function setTeamAdminSessionCookie(): Promise<void> {
  const token = signPayload({
    sub: "team-admin",
    role: "team_admin",
    exp: Date.now() + TEAM_ADMIN_TTL_SECONDS * 1000,
  });

  const cookieStore = await cookies();
  cookieStore.set(TEAM_ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: TEAM_ADMIN_TTL_SECONDS,
  });
}

export async function clearTeamAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(TEAM_ADMIN_COOKIE_NAME);
}

export async function isTeamAdminAuthenticated(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(TEAM_ADMIN_COOKIE_NAME)?.value;
    return verifyToken(token, "team_admin") !== null;
  } catch {
    return false;
  }
}

export async function setDemoUserSessionCookie(userId: string): Promise<void> {
  const token = signPayload({
    sub: userId,
    role: "demo_user",
    exp: Date.now() + DEMO_USER_TTL_SECONDS * 1000,
  });

  const cookieStore = await cookies();
  cookieStore.set(DEMO_USER_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DEMO_USER_TTL_SECONDS,
  });
}

export async function clearDemoUserSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_USER_COOKIE_NAME);
}

export async function getDemoUserSessionId(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(DEMO_USER_COOKIE_NAME)?.value;
    return verifyToken(token, "demo_user")?.sub ?? null;
  } catch {
    return null;
  }
}
