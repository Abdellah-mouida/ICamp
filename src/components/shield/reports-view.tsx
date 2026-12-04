"use client";

import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  Flag,
  Loader2,
  Printer,
  Send,
  ShieldAlert,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactElement, useMemo, useState } from "react";
import { toast } from "sonner";
import { ReflexPanel } from "@/components/shield/reflex-panel";
import { RiskBadge } from "@/components/shield/risk-badge";
import { RiskGauge } from "@/components/shield/risk-gauge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { AnalysisResult } from "@/lib/ai/schemas";
import type {
  StoredAnalysisSummary,
  StoredReportSummary,
} from "@/lib/bank";

const PAGE_SIZE = 8;

interface ReportsViewProps {
  initialAnalyses: StoredAnalysisSummary[];
  initialReports: StoredReportSummary[];
  officialContactUrl: string;
}

function mapRiskLevel(
  level: StoredAnalysisSummary["riskLevel"],
): "safe" | "suspicious" | "dangerous" {
  if (level === "DANGEROUS") return "dangerous";
  if (level === "SUSPICIOUS") return "suspicious";
  return "safe";
}

function parseAnalysisJson(raw: unknown): AnalysisResult | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Partial<AnalysisResult>;
  if (
    typeof candidate.riskScore !== "number" ||
    typeof candidate.whatTheyWant !== "string" ||
    !Array.isArray(candidate.recommendedReflex)
  ) {
    return null;
  }
  return candidate as AnalysisResult;
}

export function ReportsView({
  initialAnalyses,
  initialReports,
  officialContactUrl,
}: ReportsViewProps): ReactElement {
  const t = useTranslations("reportsPage");
  const tDemo = useTranslations("demo");
  const locale = useLocale();
  const router = useRouter();

  const [analyses] = useState<StoredAnalysisSummary[]>(initialAnalyses);
  const [reports, setReports] = useState<StoredReportSummary[]>(initialReports);

  const [riskFilter, setRiskFilter] = useState<string>("ALL");
  const [channelFilter, setChannelFilter] = useState<string>("ALL");
  const [dateFilter, setDateFilter] = useState<string>("ALL");
  const [page, setPage] = useState<number>(1);
  const [selectedAnalysis, setSelectedAnalysis] =
    useState<StoredAnalysisSummary | null>(null);

  const [reportNote, setReportNote] = useState<string>("");
  const [linkedAnalysisId, setLinkedAnalysisId] = useState<string>("NONE");
  const [submittingReport, setSubmittingReport] = useState<boolean>(false);

  const filteredAnalyses = useMemo(() => {
    const now = Date.now();
    return analyses.filter((item) => {
      if (riskFilter !== "ALL" && item.riskLevel !== riskFilter) {
        return false;
      }
      if (channelFilter !== "ALL" && item.channel !== channelFilter) {
        return false;
      }
      if (dateFilter === "7D") {
        const age = now - new Date(item.createdAt).getTime();
        if (age > 7 * 86_400_000) return false;
      } else if (dateFilter === "30D") {
        const age = now - new Date(item.createdAt).getTime();
        if (age > 30 * 86_400_000) return false;
      }
      return true;
    });
  }, [analyses, riskFilter, channelFilter, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredAnalyses.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedAnalyses = filteredAnalyses.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const selectedParsed = useMemo(
    () => (selectedAnalysis ? parseAnalysisJson(selectedAnalysis.resultJson) : null),
    [selectedAnalysis],
  );

  async function handleCreateReport(e: FormEvent): Promise<void> {
    e.preventDefault();
    const trimmed = reportNote.trim();
    if (trimmed.length < 5) {
      toast.error(t("noteTooShort"));
      return;
    }

    setSubmittingReport(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          note: trimmed,
          analysisId: linkedAnalysisId === "NONE" ? undefined : linkedAnalysisId,
        }),
      });
      if (!res.ok) {
        throw new Error(t("submitError"));
      }
      const created = (await res.json()) as {
        report: {
          id: string;
          analysisId: string | null;
          note: string;
          status: "OPEN" | "REVIEWED" | "DISMISSED";
          createdAt: string;
        };
      };

      const matched = analyses.find((a) => a.id === created.report.analysisId);
      setReports((prev) => [
        {
          id: created.report.id,
          analysisId: created.report.analysisId,
          note: created.report.note,
          status: created.report.status,
          createdAt: created.report.createdAt,
          analysis: matched
            ? {
                id: matched.id,
                channel: matched.channel,
                riskScore: matched.riskScore,
                riskLevel: matched.riskLevel,
                scamType: matched.scamType,
              }
            : null,
        },
        ...prev,
      ]);

      setReportNote("");
      setLinkedAnalysisId("NONE");
      toast.success(t("submitSuccess"));
      router.refresh();
    } catch {
      toast.error(t("submitError"));
    } finally {
      setSubmittingReport(false);
    }
  }

  function formatDate(iso: string): string {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  }

  function handlePrintAnalysis(): void {
    window.print();
  }

  return (
    <div className="space-y-6">
      <div className="no-print space-y-1.5">
        <Badge variant="outline" className="border-border bg-card text-xs font-semibold">
          <FileText className="me-1.5 size-3.5 text-brand-from" strokeWidth={1.75} aria-hidden="true" />
          {t("eyebrow")}
        </Badge>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-text sm:text-3xl">
          {t("title")}
        </h1>
        <p className="max-w-2xl text-sm text-muted">{t("subtitle")}</p>
      </div>

      <div className="no-print grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Tabs defaultValue="analyses" className="space-y-4">
            <TabsList className="grid w-full max-w-md grid-cols-2 bg-card p-1">
              <TabsTrigger value="analyses" className="min-h-[40px] text-xs font-semibold">
                {t("tabs.analyses", { count: analyses.length })}
              </TabsTrigger>
              <TabsTrigger value="reports" className="min-h-[40px] text-xs font-semibold">
                {t("tabs.reports", { count: reports.length })}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="analyses" className="space-y-4">
              <div className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-3">
                <div className="space-y-1">
                  <Label className="text-xs text-muted">{t("filters.risk")}</Label>
                  <Select
                    value={riskFilter}
                    onValueChange={(v) => {
                      setRiskFilter(v);
                      setPage(1);
                    }}
                  >
                    <SelectTrigger className="min-h-[40px] bg-surface text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">{t("filters.all")}</SelectItem>
                      <SelectItem value="DANGEROUS">{t("filters.dangerous")}</SelectItem>
                      <SelectItem value="SUSPICIOUS">{t("filters.suspicious")}</SelectItem>
                      <SelectItem value="SAFE">{t("filters.safe")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs text-muted">{t("filters.channel")}</Label>
                  <Select
                    value={channelFilter}
                    onValueChange={(v) => {
                      setChannelFilter(v);
                      setPage(1);
                    }}
                  >
                    <SelectTrigger className="min-h-[40px] bg-surface text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">{t("filters.all")}</SelectItem>
                      <SelectItem value="SMS">SMS</SelectItem>
                      <SelectItem value="EMAIL">Email</SelectItem>
                      <SelectItem value="WHATSAPP">WhatsApp</SelectItem>
                      <SelectItem value="CALL">Call</SelectItem>
                      <SelectItem value="URL">URL</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs text-muted">{t("filters.date")}</Label>
                  <Select
                    value={dateFilter}
                    onValueChange={(v) => {
                      setDateFilter(v);
                      setPage(1);
                    }}
                  >
                    <SelectTrigger className="min-h-[40px] bg-surface text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">{t("filters.allTime")}</SelectItem>
                      <SelectItem value="7D">{t("filters.last7Days")}</SelectItem>
                      <SelectItem value="30D">{t("filters.last30Days")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {paginatedAnalyses.length === 0 ? (
                <Card className="rounded-xl border-border bg-card p-8 text-center">
                  <ShieldAlert
                    className="mx-auto size-8 text-muted"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <p className="mt-3 font-heading text-sm font-semibold text-text">
                    {t("emptyAnalyses")}
                  </p>
                </Card>
              ) : (
                <div className="space-y-3">
                  {paginatedAnalyses.map((item) => (
                    <Card key={item.id} className="rounded-xl border-border bg-card">
                      <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <RiskBadge
                              level={mapRiskLevel(item.riskLevel)}
                              label={tDemo(
                                `riskLevels.${mapRiskLevel(item.riskLevel)}`,
                              )}
                            />
                            <Badge variant="outline" className="border-border bg-surface text-xs">
                              {item.channel}
                            </Badge>
                            <span className="text-xs font-semibold text-text tabular-nums">
                              {item.riskScore}/100
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs text-muted">
                              <Calendar className="size-3" strokeWidth={1.75} aria-hidden="true" />
                              {formatDate(item.createdAt)}
                            </span>
                          </div>
                          <p className="truncate text-sm text-text">
                            {item.redactedInput}
                          </p>
                        </div>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedAnalysis(item)}
                          className="min-h-[40px] shrink-0 border-border bg-surface text-xs"
                        >
                          <Eye className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                          {t("inspectButton")}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}

                  {totalPages > 1 ? (
                    <div className="flex items-center justify-between pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={currentPage <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="min-h-[40px]"
                      >
                        <ChevronLeft className="me-1 size-4" strokeWidth={1.75} aria-hidden="true" />
                        {t("prevPage")}
                      </Button>
                      <span className="text-xs text-muted tabular-nums">
                        {currentPage} / {totalPages}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={currentPage >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        className="min-h-[40px]"
                      >
                        {t("nextPage")}
                        <ChevronRight className="ms-1 size-4" strokeWidth={1.75} aria-hidden="true" />
                      </Button>
                    </div>
                  ) : null}
                </div>
              )}
            </TabsContent>

            <TabsContent value="reports" className="space-y-3">
              {reports.length === 0 ? (
                <Card className="rounded-xl border-border bg-card p-8 text-center">
                  <Flag className="mx-auto size-8 text-muted" strokeWidth={1.75} aria-hidden="true" />
                  <p className="mt-3 font-heading text-sm font-semibold text-text">
                    {t("emptyReports")}
                  </p>
                </Card>
              ) : (
                reports.map((rep) => (
                  <Card key={rep.id} className="rounded-xl border-border bg-card">
                    <CardContent className="space-y-2 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className="border-info/30 bg-info-soft text-xs font-semibold text-text"
                          >
                            {t(`statuses.${rep.status}`)}
                          </Badge>
                          {rep.analysis ? (
                            <RiskBadge
                              level={mapRiskLevel(rep.analysis.riskLevel)}
                              label={tDemo(
                                `riskLevels.${mapRiskLevel(rep.analysis.riskLevel)}`,
                              )}
                            />
                          ) : null}
                        </div>
                        <span className="text-xs text-muted">
                          {formatDate(rep.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-text">{rep.note}</p>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          </Tabs>
        </div>

        <div className="lg:col-span-4">
          <Card className="rounded-xl border-border bg-card shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-heading text-base font-bold text-text">
                <Flag className="size-4 text-dangerous" strokeWidth={1.75} aria-hidden="true" />
                {t("form.title")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateReport} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="report-link-select" className="text-xs font-medium">
                    {t("form.linkLabel")}
                  </Label>
                  <Select value={linkedAnalysisId} onValueChange={setLinkedAnalysisId}>
                    <SelectTrigger id="report-link-select" className="min-h-[40px] bg-surface text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NONE">{t("form.noLinkedAnalysis")}</SelectItem>
                      {analyses.slice(0, 15).map((a) => (
                        <SelectItem key={a.id} value={a.id}>
                          {a.channel} ({a.riskScore}/100) — {a.redactedInput.slice(0, 32)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="report-note-input" className="text-xs font-medium">
                    {t("form.noteLabel")}
                  </Label>
                  <Textarea
                    id="report-note-input"
                    value={reportNote}
                    maxLength={2000}
                    onChange={(e) => setReportNote(e.target.value)}
                    placeholder={t("form.notePlaceholder")}
                    rows={5}
                    className="resize-y bg-surface text-sm"
                  />
                  <div className="flex justify-end text-xs text-muted tabular-nums">
                    {reportNote.length}/2000
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={submittingReport}
                  className="brand-gradient min-h-[44px] w-full font-semibold text-white"
                >
                  {submittingReport ? (
                    <Loader2 className="me-2 size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="me-2 size-4" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  {t("form.submitButton")}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      <Sheet
        open={Boolean(selectedAnalysis)}
        onOpenChange={(open) => {
          if (!open) setSelectedAnalysis(null);
        }}
      >
        <SheetContent
          side="right"
          className="no-print w-full overflow-y-auto bg-surface sm:max-w-xl"
        >
          {selectedAnalysis ? (
            <div className="space-y-5 pb-6">
              <SheetHeader>
                <div className="flex flex-wrap items-center justify-between gap-2 pe-6">
                  <RiskBadge
                    level={mapRiskLevel(selectedAnalysis.riskLevel)}
                    label={tDemo(
                      `riskLevels.${mapRiskLevel(selectedAnalysis.riskLevel)}`,
                    )}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handlePrintAnalysis}
                    className="min-h-[36px] text-xs"
                  >
                    <Printer className="me-1.5 size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {t("exportPdfButton")}
                  </Button>
                </div>
                <SheetTitle className="font-heading text-start text-lg font-bold">
                  {selectedAnalysis.channel} · {selectedAnalysis.scamType}
                </SheetTitle>
                <SheetDescription className="text-start text-xs">
                  {formatDate(selectedAnalysis.createdAt)}
                </SheetDescription>
              </SheetHeader>

              <RiskGauge
                score={selectedAnalysis.riskScore}
                level={mapRiskLevel(selectedAnalysis.riskLevel)}
                levelLabel={tDemo(
                  `riskLevels.${mapRiskLevel(selectedAnalysis.riskLevel)}`,
                )}
                scoreLabel={tDemo("scoreLabel")}
              />

              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase text-muted">
                  {t("drawer.redactedText")}
                </p>
                <p className="rounded-lg border border-border bg-card p-3 text-sm leading-relaxed text-text">
                  {selectedAnalysis.redactedInput}
                </p>
              </div>

              {selectedParsed ? (
                <>
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase text-muted">
                      {t("drawer.whatTheyWant")}
                    </p>
                    <p className="text-sm leading-relaxed text-text">
                      {selectedParsed.whatTheyWant}
                    </p>
                  </div>

                  <ReflexPanel
                    steps={selectedParsed.recommendedReflex}
                    officialContactUrl={officialContactUrl}
                  />
                </>
              ) : null}
            </div>
          ) : null}
        </SheetContent>
      </Sheet>

      {selectedAnalysis ? (
        <div className="hidden print:block print:space-y-4">
          <h1 className="text-xl font-bold">
            Wafa Shield — {selectedAnalysis.channel} ({selectedAnalysis.riskScore}/100)
          </h1>
          <p className="text-xs">{formatDate(selectedAnalysis.createdAt)}</p>
          <p className="border p-3 text-sm">{selectedAnalysis.redactedInput}</p>
          {selectedParsed ? (
            <div className="space-y-2 text-sm">
              <p>{selectedParsed.whatTheyWant}</p>
              <ul className="list-disc ps-5">
                {selectedParsed.recommendedReflex.map((step, i) => (
                  <li key={i}>
                    <strong>{step.phase}:</strong> {step.action}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
