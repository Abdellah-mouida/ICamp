"use client";

import {
  AlertTriangle,
  Bot,
  Info,
  Loader2,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Swords,
  Trash2,
  User,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type FormEvent, type ReactElement, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { RiskBadge } from "@/components/shield/risk-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { CoachMode } from "@/lib/ai/schemas";
import type { StoredAnalysisSummary } from "@/lib/bank";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface AiCoachProps {
  lastAnalysis: StoredAnalysisSummary | null;
}

function renderInlineBold(text: string): Array<string | ReactElement> {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-text">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function SafeMarkdown({ content }: { content: string }): ReactElement {
  const lines = content.split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }
        if (/^[-*]\s+/.test(trimmed)) {
          return (
            <div key={idx} className="flex items-start gap-2 ps-1">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-from" />
              <span>{renderInlineBold(trimmed.replace(/^[-*]\s+/, ""))}</span>
            </div>
          );
        }
        if (/^\d+\.\s+/.test(trimmed)) {
          const match = /^(\d+\.)\s+(.*)$/.exec(trimmed);
          if (match) {
            return (
              <div key={idx} className="flex items-start gap-2 ps-1">
                <span className="shrink-0 font-semibold text-brand-from tabular-nums">
                  {match[1]}
                </span>
                <span>{renderInlineBold(match[2])}</span>
              </div>
            );
          }
        }
        return <p key={idx}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}

export function AiCoach({ lastAnalysis }: AiCoachProps): ReactElement {
  const t = useTranslations("coachPage");
  const tDemo = useTranslations("demo");
  const locale = useLocale() as "fr" | "en" | "ar";

  const [mode, setMode] = useState<CoachMode>("coach");
  const [includeContext, setIncludeContext] = useState<boolean>(
    Boolean(lastAnalysis),
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState<string>("");
  const [streaming, setStreaming] = useState<boolean>(false);
  const [usedFallback, setUsedFallback] = useState<boolean>(false);
  const [lastUserTurn, setLastUserTurn] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  function handleModeSwitch(nextMode: CoachMode): void {
    if (streaming) {
      abortRef.current?.abort();
    }
    setMode(nextMode);
    setMessages([]);
    setUsedFallback(false);
    setErrorMsg(null);
  }

  function handleStop(): void {
    abortRef.current?.abort();
    setStreaming(false);
  }

  function handleClear(): void {
    abortRef.current?.abort();
    setMessages([]);
    setUsedFallback(false);
    setErrorMsg(null);
    setStreaming(false);
  }

  async function sendTurn(text: string, baseMessages?: ChatMessage[]): Promise<void> {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;

    const prior = baseMessages ?? messages;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
    };

    const nextList = [...prior, userMsg, assistantPlaceholder];
    setMessages(nextList);
    setLastUserTurn(trimmed);
    setInput("");
    setErrorMsg(null);
    setStreaming(true);

    const apiMessages = [...prior, userMsg].slice(-12).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    if (
      includeContext &&
      lastAnalysis &&
      prior.length === 0 &&
      apiMessages[0]
    ) {
      const contextPrefix = `[Context from my last Wafa Shield analysis: channel=${lastAnalysis.channel}, risk=${lastAnalysis.riskLevel} (${lastAnalysis.riskScore}/100), type=${lastAnalysis.scamType}, text="${lastAnalysis.redactedInput.slice(0, 350)}"]\n\n`;
      apiMessages[0] = {
        ...apiMessages[0],
        content: `${contextPrefix}${apiMessages[0].content}`.slice(0, 1000),
      };
    }

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          locale,
          messages: apiMessages,
        }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error(t("streamError"));
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const frames = buffer.split("\n\n");
        buffer = frames.pop() ?? "";

        for (const frame of frames) {
          const dataLine = frame
            .split("\n")
            .find((line) => line.startsWith("data: "));
          if (!dataLine) continue;
          const jsonText = dataLine.slice(6);
          try {
            const event = JSON.parse(jsonText) as
              | { type: "chunk"; text: string }
              | { type: "done"; source?: string; fallback?: boolean }
              | { type: "error"; error?: string };

            if (event.type === "chunk" && event.text) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? { ...m, content: m.content + event.text }
                    : m,
                ),
              );
            } else if (event.type === "done") {
              if (event.fallback || event.source === "heuristics") {
                setUsedFallback(true);
              }
            } else if (event.type === "error") {
              setErrorMsg(t("streamError"));
            }
          } catch {
            // Ignore malformed SSE frame
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setErrorMsg(t("streamError"));
        toast.error(t("streamError"));
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  }

  function handleSubmit(e: FormEvent): void {
    e.preventDefault();
    void sendTurn(input);
  }

  function handleRetry(): void {
    if (!lastUserTurn || streaming) return;
    const trimmedHistory = messages.slice(
      0,
      Math.max(0, messages.length - 2),
    );
    void sendTurn(lastUserTurn, trimmedHistory);
  }

  const suggestedPrompts =
    mode === "coach"
      ? [
          t("prompts.coach1"),
          t("prompts.coach2"),
          t("prompts.coach3"),
        ]
      : [
          t("prompts.roleplayStart"),
          t("prompts.roleplayRefuse"),
          t("prompts.roleplayScore"),
        ];

  const mappedRisk =
    lastAnalysis?.riskLevel === "DANGEROUS"
      ? "dangerous"
      : lastAnalysis?.riskLevel === "SUSPICIOUS"
        ? "suspicious"
        : "safe";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <Badge variant="outline" className="border-border bg-card text-xs font-semibold">
            <Sparkles
              className="me-1.5 size-3.5 text-brand-from"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {t("eyebrow")}
          </Badge>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-text sm:text-3xl">
            {t("title")}
          </h1>
          <p className="max-w-2xl text-sm text-muted">{t("subtitle")}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-1">
          <Button
            type="button"
            variant={mode === "coach" ? "default" : "ghost"}
            size="sm"
            onClick={() => handleModeSwitch("coach")}
            className={cn(
              "min-h-[40px] rounded-lg text-xs font-semibold",
              mode === "coach" && "brand-gradient text-white",
            )}
          >
            <ShieldCheck className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
            {t("modes.coach")}
          </Button>
          <Button
            type="button"
            variant={mode === "scammer-roleplay" ? "default" : "ghost"}
            size="sm"
            onClick={() => handleModeSwitch("scammer-roleplay")}
            className={cn(
              "min-h-[40px] rounded-lg text-xs font-semibold",
              mode === "scammer-roleplay" && "brand-gradient text-white",
            )}
          >
            <Swords className="me-1.5 size-4" strokeWidth={1.75} aria-hidden="true" />
            {t("modes.roleplay")}
          </Button>
        </div>
      </div>

      {lastAnalysis ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="font-semibold text-text">{t("contextLabel")}</span>
            <RiskBadge
              level={mappedRisk}
              label={tDemo(`riskLevels.${mappedRisk}`)}
            />
            <span className="max-w-md truncate text-muted">
              {lastAnalysis.redactedInput}
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIncludeContext((v) => !v)}
            className={cn(
              "min-h-[36px] text-xs",
              includeContext && "border-brand-from text-brand-from",
            )}
          >
            {includeContext ? t("contextActive") : t("contextInactive")}
          </Button>
        </div>
      ) : null}

      {usedFallback ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-info/30 bg-info-soft p-3 text-xs text-text">
          <Info className="mt-0.5 size-4 shrink-0 text-info" strokeWidth={1.75} aria-hidden="true" />
          <span>{t("fallbackNotice")}</span>
        </div>
      ) : null}

      <Card className="rounded-xl border-border bg-card shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border py-3">
          <CardTitle className="flex items-center gap-2 font-heading text-sm font-semibold text-text">
            <Bot className="size-4 text-brand-from" strokeWidth={1.75} aria-hidden="true" />
            {mode === "coach" ? t("modes.coach") : t("modes.roleplay")}
          </CardTitle>
          <div className="flex items-center gap-1.5">
            {lastUserTurn && !streaming ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleRetry}
                className="min-h-[36px] text-xs text-muted hover:text-text"
              >
                <RotateCcw className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                {t("retryButton")}
              </Button>
            ) : null}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClear}
              disabled={messages.length === 0 && !streaming}
              className="min-h-[36px] text-xs text-muted hover:text-dangerous"
            >
              <Trash2 className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
              {t("clearButton")}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-4 p-4 sm:p-6">
          <div className="max-h-[440px] min-h-[300px] space-y-4 overflow-y-auto pe-1">
            {messages.length === 0 ? (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center space-y-4 text-center">
                <div className="flex size-12 items-center justify-center rounded-2xl border border-border bg-surface text-brand-from">
                  {mode === "coach" ? (
                    <ShieldCheck className="size-6" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Swords className="size-6" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </div>
                <div className="max-w-md space-y-1">
                  <p className="font-heading text-base font-bold text-text">
                    {mode === "coach"
                      ? t("emptyCoachTitle")
                      : t("emptyRoleplayTitle")}
                  </p>
                  <p className="text-xs text-muted">
                    {mode === "coach"
                      ? t("emptyCoachDesc")
                      : t("emptyRoleplayDesc")}
                  </p>
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex items-start gap-3",
                      isUser ? "flex-row-reverse" : "flex-row",
                    )}
                  >
                    <div
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-full border",
                        isUser
                          ? "border-brand-from/40 bg-brand-from/15 text-brand-from"
                          : "border-border bg-surface text-text",
                      )}
                    >
                      {isUser ? (
                        <User className="size-4" strokeWidth={1.75} aria-hidden="true" />
                      ) : (
                        <Bot className="size-4" strokeWidth={1.75} aria-hidden="true" />
                      )}
                    </div>

                    <div
                      className={cn(
                        "max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[75%]",
                        isUser
                          ? "bg-brand-from/15 text-text"
                          : "border border-border bg-surface text-text",
                      )}
                    >
                      {msg.content ? (
                        <SafeMarkdown content={msg.content} />
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                          {t("typing")}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={listEndRef} />
          </div>

          {errorMsg ? (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-md border border-dangerous/30 bg-dangerous-soft px-3 py-2 text-xs text-dangerous"
            >
              <AlertTriangle className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            {suggestedPrompts.map((promptText) => (
              <Button
                key={promptText}
                type="button"
                variant="outline"
                size="sm"
                disabled={streaming}
                onClick={() => void sendTurn(promptText)}
                className="min-h-[36px] rounded-full border-border bg-surface text-xs text-text hover:bg-bg"
              >
                {promptText}
              </Button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <Textarea
              value={input}
              maxLength={1000}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                mode === "coach"
                  ? t("inputPlaceholderCoach")
                  : t("inputPlaceholderRoleplay")
              }
              rows={2}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void sendTurn(input);
                }
              }}
              className="min-h-[56px] flex-1 resize-none rounded-md border-border bg-surface text-text placeholder:text-muted"
            />
            {streaming ? (
              <Button
                type="button"
                variant="destructive"
                onClick={handleStop}
                className="min-h-[44px] shrink-0 px-5 font-semibold"
              >
                <Square className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
                {t("stopButton")}
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={!input.trim()}
                className="brand-gradient min-h-[44px] shrink-0 px-5 font-semibold text-white"
              >
                <Send className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
                {t("sendButton")}
              </Button>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
