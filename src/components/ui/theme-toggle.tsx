"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { type ReactElement, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export function ThemeToggle(): ReactElement {
  const t = useTranslations("controls");
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted ? resolvedTheme === "dark" : false;

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="min-h-[44px] min-w-[44px] gap-2 rounded-md border-border bg-surface text-text"
      aria-label={t("themeLabel")}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? (
        <Sun className="size-4" strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Moon className="size-4" strokeWidth={1.75} aria-hidden="true" />
      )}
      <span>{isDark ? t("light") : t("dark")}</span>
    </Button>
  );
}
