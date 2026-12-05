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
      <body className="flex min-h-screen items-center justify-center bg-[#070B1A] px-4 text-[#F5F7FF]">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0D1430] p-8 text-center shadow-2xl">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#4715E9]">
            <span className="size-3.5 rounded-full bg-[#FFD21F]" />
          </div>
          <h1 className="mt-4 text-xl font-bold">Keno · Erreur / Error</h1>
          <p className="mt-2 text-sm text-[#9AA4C7]">
            Une erreur inattendue est survenue. Veuillez recharger la page.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#4715E9] px-5 text-sm font-semibold text-white hover:brightness-110"
          >
            Réessayer / Try again
          </button>
        </div>
      </body>
    </html>
  );
}
