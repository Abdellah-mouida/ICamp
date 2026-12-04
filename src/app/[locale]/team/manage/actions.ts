"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { getClientIp, rateLimiter } from "@/lib/rate-limit";
import {
  clearTeamAdminSessionCookie,
  setTeamAdminSessionCookie,
  verifyTeamAdminPasscode,
} from "@/lib/session";

const passcodeSchema = z.object({
  code: z.string().trim().min(1).max(128),
});

export interface PasscodeActionState {
  ok: boolean;
  error?: "invalid_code" | "rate_limited" | "not_configured" | "missing_code";
  retryAfterSeconds?: number;
}

export async function verifyPasscodeAction(
  _prevState: PasscodeActionState,
  formData: FormData,
): Promise<PasscodeActionState> {
  if (!process.env.TEAM_ADMIN_CODE?.trim()) {
    return { ok: false, error: "not_configured" };
  }

  const hdrs = await headers();
  const ip = getClientIp(hdrs);
  const limit = await rateLimiter.check(
    `team-admin-login:${ip}`,
    8,
    10 * 60 * 1000,
  );

  if (!limit.allowed) {
    return {
      ok: false,
      error: "rate_limited",
      retryAfterSeconds: limit.retryAfterSeconds,
    };
  }

  const parsed = passcodeSchema.safeParse({
    code: formData.get("code"),
  });

  if (!parsed.success) {
    return { ok: false, error: "missing_code" };
  }

  if (!verifyTeamAdminPasscode(parsed.data.code)) {
    return { ok: false, error: "invalid_code" };
  }

  await setTeamAdminSessionCookie();
  revalidatePath("/fr/team/manage");
  revalidatePath("/en/team/manage");
  revalidatePath("/ar/team/manage");

  return { ok: true };
}

export async function logoutTeamAdminAction(): Promise<void> {
  await clearTeamAdminSessionCookie();
  revalidatePath("/fr/team/manage");
  revalidatePath("/en/team/manage");
  revalidatePath("/ar/team/manage");
}
