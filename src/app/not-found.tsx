import Link from "next/link";
import type { ReactElement } from "react";

export default function RootNotFound(): ReactElement {
  return (
    <main
      id="main-content"
      className="flex min-h-screen items-center justify-center bg-[#070B1A] px-4 py-16 text-[#F5F7FF]"
    >
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0D1430] p-8 text-center shadow-2xl">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#4715E9]">
          <span className="size-3.5 rounded-full bg-[#FFD21F]" />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#9AA4C7]">
          404 · Keno
        </p>
        <h1 className="mt-2 text-2xl font-bold">Page introuvable</h1>
        <p className="mt-2 text-sm text-[#9AA4C7]">
          La pause qui vous protège — cette page n&apos;existe pas ou a été déplacée.
        </p>
        <Link
          href="/fr"
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#4715E9] px-5 text-sm font-semibold text-white hover:brightness-110"
        >
          Retour à l&apos;accueil
        </Link>
      </div>
    </main>
  );
}
