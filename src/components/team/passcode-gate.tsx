"use client";

import { ArrowLeft, KeyRound, Loader2, ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useEffect, type ReactElement } from "react";
import {
  verifyPasscodeAction,
  type PasscodeActionState,
} from "@/app/[locale]/team/manage/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useRouter } from "@/i18n/navigation";

const INITIAL_STATE: PasscodeActionState = { ok: false };

export function PasscodeGate(): ReactElement {
  const t = useTranslations("teamManage");
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    verifyPasscodeAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (state.ok) {
      router.refresh();
    }
  }, [state.ok, router]);

  function getErrorMessage(): string | null {
    if (!state.error) return null;
    if (state.error === "rate_limited") {
      return t("gateErrors.rate_limited", {
        seconds: state.retryAfterSeconds ?? 60,
      });
    }
    return t(`gateErrors.${state.error}`);
  }

  const errorMessage = getErrorMessage();

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg px-4 py-12 text-text">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-start">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm text-muted transition-colors hover:text-text"
          >
            <ArrowLeft className="size-4 rtl:rotate-180" strokeWidth={1.75} />
            {t("backHome")}
          </Link>
        </div>

        <Card className="glass rounded-xl border-border bg-card shadow-lg">
          <CardHeader className="space-y-3">
            <Badge
              variant="outline"
              className="w-fit border-border bg-surface text-xs font-semibold text-muted"
            >
              {t("eyebrow")}
            </Badge>
            <div className="flex items-center gap-3">
              <span className="brand-gradient flex size-11 shrink-0 items-center justify-center rounded-lg text-white">
                <KeyRound className="size-5" strokeWidth={1.75} />
              </span>
              <div>
                <CardTitle className="font-heading text-xl font-bold text-text">
                  {t("gateTitle")}
                </CardTitle>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-muted">{t("gateDesc")}</p>
          </CardHeader>

          <CardContent>
            <form action={formAction} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="team-passcode">{t("gateLabel")}</Label>
                <Input
                  id="team-passcode"
                  name="code"
                  type="password"
                  autoComplete="current-password"
                  required
                  placeholder={t("gatePlaceholder")}
                  className="min-h-[44px]"
                  disabled={isPending}
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-dangerous/30 bg-dangerous-soft p-3 text-sm text-dangerous"
                >
                  <ShieldAlert
                    className="mt-0.5 size-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{errorMessage}</span>
                </div>
              )}

              <Button
                type="submit"
                disabled={isPending}
                className="brand-gradient min-h-[44px] w-full text-white"
              >
                {isPending ? (
                  <>
                    <Loader2 className="me-2 size-4 animate-spin" />
                    {t("gateSubmitting")}
                  </>
                ) : (
                  t("gateSubmit")
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
