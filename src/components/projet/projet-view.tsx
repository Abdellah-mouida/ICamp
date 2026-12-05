"use client";

import {
  ArrowRight,
  BrainCircuit,
  Building2,
  CheckCircle2,
  ChevronDown,
  EyeOff,
  Handshake,
  Layers,
  Megaphone,
  Play,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  User,
  Users,
  Wallet,
  Wrench,
  XCircle,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Fragment, type ReactElement, useState } from "react";
import { AuroraBackground } from "@/components/shared/aurora-background";
import { GradientText } from "@/components/shared/gradient-text";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { BeforeAfterSplit } from "@/components/shared/before-after-split";
import { CanvasGrid, type CanvasBlock } from "@/components/shared/canvas-grid";
import { MandatoryNotices } from "@/components/shared/mandatory-notices";
import {
  PersonaCard,
  type PersonaProfileKey,
} from "@/components/shared/persona-card";
import { SponsorLogos } from "@/components/shared/sponsor-logos";
import {
  StepTimeline,
  type TimelineStep,
} from "@/components/shared/step-timeline";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface PersonaEntry {
  name: string;
  role: string;
  badge: string;
  tone: "senior" | "student" | "entrepreneur";
  story: string;
}

interface SituationEntry {
  badge: string;
  title: string;
  sample: string;
}

interface StepEntry {
  title: string;
  desc: string;
}

interface CanvasBlockEntry {
  title: string;
  text: string;
}

interface ArchNodeEntry {
  title: string;
  desc: string;
}

interface FaqEntry {
  q: string;
  a: string;
}

const PERSONA_PROFILE_MAP: Record<PersonaEntry["tone"], PersonaProfileKey> = {
  senior: "SENIOR",
  student: "STUDENT",
  entrepreneur: "ENTREPRENEUR",
};

export function ProjetView(): ReactElement {
  const t = useTranslations("projet");
  const tProblem = useTranslations("problem");
  const tBrand = useTranslations("brand");
  const tReflex = useTranslations("reflex");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const personas = t.raw("personasSection.items") as PersonaEntry[];
  const situations = t.raw("situationsSection.items") as SituationEntry[];
  const journeySteps = t.raw("ideaSection.steps") as StepEntry[];
  const beforeItems = t.raw("beforeAfterSection.beforeItems") as string[];
  const afterItems = t.raw("beforeAfterSection.afterItems") as string[];
  const doesItems = t.raw("limitsSection.doesItems") as string[];
  const doesNotItems = t.raw("limitsSection.doesNotItems") as string[];
  const canvasEntries = t.raw("canvasSection.blocks") as CanvasBlockEntry[];
  const archNodes = t.raw("architectureSection.nodes") as ArchNodeEntry[];
  const faqs = t.raw("faqSection.items") as FaqEntry[];

  const timelineIcons = [ShieldAlert, BrainCircuit, Building2];
  const timelineSteps: TimelineStep[] = journeySteps.map((s, idx) => ({
    id: `step-${idx}`,
    badge: `0${idx + 1}`,
    title: s.title,
    description: s.desc,
    icon: timelineIcons[idx] ?? ShieldCheck,
    tone: idx === 0 ? "brand" : idx === 1 ? "teal" : "safe",
  }));

  const canvasIcons = [
    Handshake,
    Wrench,
    Sparkles,
    Users,
    User,
    Layers,
    Megaphone,
    Wallet,
    Building2,
  ];
  const canvasBlocks: CanvasBlock[] = canvasEntries.map((entry, idx) => ({
    id: `bmc-${idx}`,
    title: entry.title,
    summary: entry.text,
    icon: canvasIcons[idx] ?? ShieldCheck,
    highlight: idx === 2 || idx === 8,
  }));

  const archIcons = [
    User,
    EyeOff,
    SlidersHorizontal,
    BrainCircuit,
    ShieldCheck,
  ];

  const jumpLinks = [
    { href: "#projet-problem", label: t("nav.problem") },
    { href: "#projet-personas", label: t("nav.personas") },
    { href: "#projet-situations", label: t("nav.situations") },
    { href: "#projet-journey", label: t("nav.journey") },
    { href: "#projet-before-after", label: t("nav.beforeAfter") },
    { href: "#projet-limits", label: t("nav.limits") },
    { href: "#projet-canvas", label: t("nav.canvas") },
    { href: "#projet-architecture", label: t("nav.architecture") },
    { href: "#projet-faq", label: t("nav.faq") },
  ];

  return (
    <div className="bg-bg text-text">
      <AuroraBackground className="border-b border-border py-14 sm:py-20">
        <section>
          <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge
                variant="outline"
                className="keno-glass border-border text-xs font-semibold text-muted"
              >
                {t("eyebrow")}
              </Badge>
              <Badge
                variant="outline"
                className="border-brand/35 bg-brand-soft text-xs font-semibold text-brand"
              >
                {tBrand("demoBadge")}
              </Badge>
            </div>

            <h1 className="max-w-3xl font-heading text-4xl font-extrabold tracking-tight text-text sm:text-5xl">
              {t("titleLead")}{" "}
              <GradientText>{t("titleAccent")}</GradientText>
            </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            {t("subtitle")}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              asChild
              className="brand-gradient min-h-[44px] rounded-xl px-5 font-semibold text-white"
            >
              <Link href="/demo">
                {t("launchDemo")}
                <ArrowRight
                  className="ms-2 size-4 rtl:rotate-180"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="min-h-[44px] rounded-xl border-border bg-card px-5 font-semibold text-text"
            >
              <Link href="/demo/jury">
                <Play
                  className="me-2 size-4 text-brand"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                {t("launchJury")}
              </Link>
            </Button>
            <SponsorLogos size="sm" className="ms-auto" />
          </div>

          <nav
            aria-label="Project sections"
            className="flex flex-wrap gap-2 border-t border-border pt-4"
          >
            {jumpLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[40px] items-center rounded-full border border-border bg-bg px-3.5 text-xs font-semibold text-muted transition-colors hover:border-brand/40 hover:text-text"
              >
                {item.label}
              </a>
            ))}
          </nav>
          </div>
        </section>
      </AuroraBackground>

      <section id="projet-problem" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl space-y-2">
            <Badge
              variant="outline"
              className="border-border bg-surface text-xs font-semibold text-muted"
            >
              {t("problemSection.eyebrow")}
            </Badge>
            <h2 className="font-heading text-3xl font-bold text-text">
              {t("problemSection.titleLead")}{" "}
              <span className="text-brand">
                {t("problemSection.titleAccent")}
              </span>
            </h2>
            <p className="text-base text-muted">
              {t("problemSection.subtitle")}
            </p>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-3">
            {(["urgency", "fear", "trust"] as const).map((k) => (
              <Card
                key={k}
                className="keno-glass rounded-2xl border-border shadow-sm"
              >
                <CardHeader>
                  <CardTitle className="font-heading text-lg font-bold text-text">
                    {tProblem(`cards.${k}.title`)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-muted">
                    {tProblem(`cards.${k}.desc`)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section
        id="projet-personas"
        className="border-y border-border bg-surface py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl space-y-2">
            <Badge
              variant="outline"
              className="border-border bg-card text-xs font-semibold text-muted"
            >
              {t("personasSection.eyebrow")}
            </Badge>
            <h2 className="font-heading text-3xl font-bold text-text">
              {t("personasSection.titleLead")}{" "}
              <span className="text-brand">
                {t("personasSection.titleAccent")}
              </span>
            </h2>
          </Reveal>

          <RevealGroup className="grid gap-6 md:grid-cols-3">
            {personas.map((persona) => {
              const parts = persona.name.split(",");
              const shortName = parts[0]?.trim() ?? persona.name;
              const ageLabel = parts[1]?.trim() ?? "";
              return (
                <RevealItem key={persona.name}>
                  <PersonaCard
                    profile={PERSONA_PROFILE_MAP[persona.tone]}
                    name={shortName}
                    ageLabel={ageLabel}
                    job={persona.badge}
                    digitalLevel={persona.role}
                    story={persona.story}
                  />
                </RevealItem>
              );
            })}
          </RevealGroup>
        </div>
      </section>

      <section id="projet-situations" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl space-y-2">
            <Badge
              variant="outline"
              className="border-border bg-surface text-xs font-semibold text-muted"
            >
              {t("situationsSection.eyebrow")}
            </Badge>
            <h2 className="font-heading text-3xl font-bold text-text">
              {t("situationsSection.titleLead")}{" "}
              <span className="text-brand">
                {t("situationsSection.titleAccent")}
              </span>
            </h2>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-3">
            {situations.map((sit) => (
              <Card
                key={sit.title}
                className="rounded-2xl border-border bg-card shadow-sm"
              >
                <CardHeader className="space-y-2">
                  <Badge
                    variant="outline"
                    className="w-fit border-dangerous/30 bg-dangerous-soft text-xs font-semibold text-dangerous"
                  >
                    <ShieldAlert
                      className="me-1 size-3.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    {sit.badge}
                  </Badge>
                  <CardTitle className="font-heading text-lg font-bold text-text">
                    {sit.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="rounded-xl border border-border bg-surface p-3.5 text-sm leading-relaxed text-text">
                    {sit.sample}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section
        id="projet-journey"
        className="border-y border-border bg-surface py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl space-y-2">
            <Badge
              variant="outline"
              className="border-border bg-card text-xs font-semibold text-muted"
            >
              {t("ideaSection.eyebrow")}
            </Badge>
            <h2 className="font-heading text-3xl font-bold text-text">
              {t("ideaSection.titleLead")}{" "}
              <span className="text-brand">
                {t("ideaSection.titleAccent")}
              </span>
            </h2>
          </Reveal>

          <StepTimeline steps={timelineSteps} />
        </div>
      </section>

      <section id="projet-before-after" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl space-y-2">
            <Badge
              variant="outline"
              className="border-border bg-surface text-xs font-semibold text-muted"
            >
              {t("beforeAfterSection.eyebrow")}
            </Badge>
            <h2 className="font-heading text-3xl font-bold text-text">
              {t("beforeAfterSection.titleLead")}{" "}
              <span className="text-brand">
                {t("beforeAfterSection.titleAccent")}
              </span>
            </h2>
          </Reveal>

          <BeforeAfterSplit
            before={{
              badge: t("nav.beforeAfter"),
              title: t("beforeAfterSection.beforeTitle"),
              points: beforeItems,
              outcome: tProblem("cards.urgency.title"),
            }}
            after={{
              badge: tBrand("name"),
              title: t("beforeAfterSection.afterTitle"),
              points: afterItems,
              outcome: `${tReflex("stop")} → ${tReflex("verify")} → ${tReflex("report")}`,
            }}
          />
        </div>
      </section>

      <section
        id="projet-limits"
        className="border-y border-border bg-surface py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl space-y-2">
            <Badge
              variant="outline"
              className="border-border bg-card text-xs font-semibold text-muted"
            >
              {t("limitsSection.eyebrow")}
            </Badge>
            <h2 className="font-heading text-3xl font-bold text-text">
              {t("limitsSection.titleLead")}{" "}
              <span className="text-brand">
                {t("limitsSection.titleAccent")}
              </span>
            </h2>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="rounded-2xl border-safe/30 bg-card shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-heading text-lg font-bold text-safe">
                  <CheckCircle2
                    className="size-5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  {t("limitsSection.doesTitle")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5 text-sm text-text">
                  {doesItems.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-safe" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border bg-card shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-heading text-lg font-bold text-text">
                  <XCircle
                    className="size-5 text-brand"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  {t("limitsSection.doesNotTitle")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5 text-sm text-muted">
                  {doesNotItems.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <MandatoryNotices />
        </div>
      </section>

      <section id="projet-canvas" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl space-y-2">
            <Badge
              variant="outline"
              className="border-border bg-surface text-xs font-semibold text-muted"
            >
              {t("canvasSection.eyebrow")}
            </Badge>
            <h2 className="font-heading text-3xl font-bold text-text">
              {t("canvasSection.titleLead")}{" "}
              <span className="text-brand">
                {t("canvasSection.titleAccent")}
              </span>
            </h2>
          </Reveal>

          <CanvasGrid blocks={canvasBlocks} />
        </div>
      </section>

      <section
        id="projet-architecture"
        className="border-y border-border bg-surface py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl space-y-2">
            <Badge
              variant="outline"
              className="border-border bg-card text-xs font-semibold text-muted"
            >
              {t("architectureSection.eyebrow")}
            </Badge>
            <h2 className="font-heading text-3xl font-bold text-text">
              {t("architectureSection.titleLead")}{" "}
              <span className="text-brand">
                {t("architectureSection.titleAccent")}
              </span>
            </h2>
          </Reveal>

          <RevealGroup className="grid items-stretch gap-3 sm:grid-cols-2 lg:flex lg:items-center">
            {archNodes.map((node, index) => {
              const Icon = archIcons[index] ?? ShieldCheck;
              return (
                <Fragment key={node.title}>
                  <RevealItem className="lg:flex-1">
                    <Card className="h-full rounded-2xl border-border bg-card shadow-sm">
                      <CardContent className="space-y-2 p-4">
                        <span className="inline-flex size-9 items-center justify-center rounded-xl bg-brand-teal-soft text-brand-teal">
                          <Icon
                            className="size-4"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </span>
                        <p className="font-heading text-sm font-bold text-text">
                          {node.title}
                        </p>
                        <p className="text-xs text-muted">{node.desc}</p>
                      </CardContent>
                    </Card>
                  </RevealItem>
                  {index < archNodes.length - 1 && (
                    <ArrowRight
                      className="hidden size-4 shrink-0 text-brand-teal lg:block rtl:rotate-180"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                </Fragment>
              );
            })}
          </RevealGroup>
        </div>
      </section>

      <section id="projet-faq" className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl space-y-8 px-4 sm:px-6 lg:px-8">
          <Reveal className="space-y-2">
            <Badge
              variant="outline"
              className="border-border bg-surface text-xs font-semibold text-muted"
            >
              {t("faqSection.eyebrow")}
            </Badge>
            <h2 className="font-heading text-3xl font-bold text-text">
              {t("faqSection.titleLead")}{" "}
              <span className="text-brand">{t("faqSection.titleAccent")}</span>
            </h2>
          </Reveal>

          <div className="space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <Card
                  key={item.q}
                  className="overflow-hidden rounded-2xl border-border bg-card shadow-sm"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-start font-heading text-base font-bold text-text hover:bg-surface"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={cn(
                        "size-5 shrink-0 text-muted transition-transform duration-300",
                        isOpen && "rotate-180 text-brand",
                      )}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-border bg-surface px-5 py-4 text-sm leading-relaxed text-muted">
                      {item.a}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
