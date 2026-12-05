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
      <body className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4 text-[#2B2F36]">
        <div className="w-full max-w-md rounded-3xl border border-[#2B2F36]/10 bg-white p-8 text-center shadow-lg">
          <h1 className="text-xl font-bold">Vigilance IA · Erreur / Error</h1>
          <p className="mt-2 text-sm text-[#5C6470]">
            Une erreur inattendue est survenue. Veuillez recharger la page.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#E8442E] px-5 text-sm font-semibold text-white"
          >
            Réessayer / Try again
          </button>
        </div>
      </body>
    </html>
  );
}
