import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { getDemoUserSessionId } from "@/lib/session";

const UpdateProfileSchema = z.object({
  profile: z.enum(["SENIOR", "STUDENT", "ENTREPRENEUR"]),
});

export async function PATCH(request: Request): Promise<NextResponse> {
  const userId = await getDemoUserSessionId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = UpdateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid profile." }, { status: 400 });
  }

  const profile = parsed.data.profile;
  const textScale = profile === "SENIOR" ? 1.2 : 1.0;
  const personaKey =
    profile === "SENIOR"
      ? "retiree"
      : profile === "ENTREPRENEUR"
        ? "smb"
        : "student";

  if (isDatabaseConfigured()) {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: { profile, textScale, persona: personaKey },
      });
      revalidatePath("/[locale]/coach", "page");
      revalidatePath("/[locale]/dashboard", "page");
    } catch (err) {
      console.warn("[api/user/profile] Failed to update profile:", err);
    }
  }

  return NextResponse.json({ ok: true, profile, textScale }, { status: 200 });
}
