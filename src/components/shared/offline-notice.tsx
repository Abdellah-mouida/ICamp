"use client";

import { WifiOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactElement, useSyncExternalStore } from "react";

function subscribeOnlineStatus(callback: () => void): () => void {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOnlineSnapshot(): boolean {
  return typeof navigator !== "undefined" ? navigator.onLine : true;
}

export function OfflineNotice(): ReactElement | null {
  const t = useTranslations("errors");
  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    getOnlineSnapshot,
    () => true,
  );

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 bottom-3 z-50 mx-auto w-[calc(100%-2rem)] max-w-xl"
    >
      <div className="keno-glass flex items-center gap-3 rounded-2xl border border-[var(--keno-yellow)]/60 bg-card/95 px-4 py-3 text-xs font-medium text-text shadow-xl">
        <WifiOff
          className="size-4 shrink-0 text-[var(--keno-yellow-ink)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span>{t("offlineNotice")}</span>
      </div>
    </div>
  );
}
