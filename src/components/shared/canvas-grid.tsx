"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactElement } from "react";
import { cn } from "@/lib/utils";

export interface CanvasBlock {
  id: string;
  title: string;
  summary: string;
  icon: LucideIcon;
  highlight?: boolean;
}

interface CanvasGridProps {
  blocks: CanvasBlock[];
  className?: string;
}

export function CanvasGrid({ blocks, className }: CanvasGridProps): ReactElement {
  return (
    <div
      className={cn(
        "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {blocks.map((block) => {
        const Icon = block.icon;
        return (
          <div
            key={block.id}
            className={cn(
              "rounded-lg border bg-card p-5 shadow-sm transition-shadow duration-300 hover:shadow-md",
              block.highlight
                ? "border-brand/35 bg-brand-soft/40"
                : "border-border",
            )}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-sm border",
                  block.highlight
                    ? "border-brand/30 bg-brand-soft text-brand"
                    : "border-brand-teal/25 bg-brand-teal-soft text-brand-teal",
                )}
              >
                <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3 className="font-heading text-sm font-bold text-text">
                {block.title}
              </h3>
            </div>
            <p className="mt-3 text-sm font-medium leading-snug text-muted">
              {block.summary}
            </p>
          </div>
        );
      })}
    </div>
  );
}
