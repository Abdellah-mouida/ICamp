"use client";

import type { ReactElement } from "react";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({
  reset,
}: GlobalErrorProps): ReactElement {
  return (
    <html lang="fr">
      <body className="flex min-h-screen items-center justify-center bg-[#0B0F1A] px-4 text-[#F8FAFC]">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#171E33] p-8 text-center shadow-lg">
          <h1 className="text-xl font-bold">Vigilance IA · Erreur / Error</h1>
          <p className="mt-2 text-sm text-[#94A3B8]">
            Une erreur inattendue est survenue. Veuillez recharger la page.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#F97316] px-5 text-sm font-semibold text-white"
          >
            Réessayer / Try again
          </button>
        </div>
      </body>
    </html>
  );
}
