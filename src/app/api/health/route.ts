import { NextResponse } from "next/server";
import { getAiHealthStats } from "@/lib/ai/client";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  const ai = getAiHealthStats();
  return NextResponse.json(
    {
      ok: true,
      ai: {
        configuredKeys: ai.configuredKeys,
        availableNow: ai.availableNow,
      },
    },
    { status: 200 },
  );
}
