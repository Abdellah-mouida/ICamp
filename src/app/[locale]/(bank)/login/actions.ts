"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import {
  clearDemoUserSessionCookie,
  setDemoUserSessionCookie,
} from "@/lib/session";

const LoginInputSchema = z.object({
  userId: z.string().trim().min(1).max(64),
  locale: z.enum(["fr", "en", "ar"]).default("fr"),
  nextPath: z.string().trim().max(200).optional(),
});

export interface LoginActionState {
  error?: string;
}

export async function loginDemoPersonaAction(
  userId: string,
  locale: "fr" | "en" | "ar",
  nextPath?: string,
): Promise<LoginActionState> {
  const parsed = LoginInputSchema.safeParse({ userId, locale, nextPath });
  if (!parsed.success) {
    return { error: "invalid_persona" };
  }

  if (!isDatabaseConfigured()) {
    return { error: "db_unavailable" };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: parsed.data.userId },
      select: { id: true },
    });

    if (!user) {
      return { error: "persona_not_found" };
    }

    await setDemoUserSessionCookie(user.id);
  } catch (err) {
    console.error("[login] Failed to sign in demo persona:", err);
    return { error: "db_unavailable" };
  }

  const safeTarget =
    parsed.data.nextPath &&
    parsed.data.nextPath.startsWith(`/${parsed.data.locale}/`)
      ? parsed.data.nextPath
      : `/${parsed.data.locale}/dashboard`;

  redirect(safeTarget);
}

export async function logoutDemoUserAction(
  locale: "fr" | "en" | "ar",
): Promise<void> {
  await clearDemoUserSessionCookie();
  redirect(`/${locale}/login`);
}
