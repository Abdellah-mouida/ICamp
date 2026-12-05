import Link from "next/link";
import type { ReactElement } from "react";

export default function RootNotFound(): ReactElement {
  return (
    <main
      id="main-content"
      className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4 py-16 text-[#2B2F36]"
    >
      <div className="w-full max-w-md rounded-3xl border border-[#2B2F36]/10 bg-white p-8 text-center shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#5C6470]">
          404 · Vigilance IA
        </p>
        <h1 className="mt-3 text-2xl font-bold">Page introuvable</h1>
        <p className="mt-2 text-sm text-[#5C6470]">
          Cette page n&apos;existe pas ou a été déplacée.
        </p>
        <Link
          href="/fr"
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#E8442E] px-5 text-sm font-semibold text-white"
        >
          Retour à l&apos;accueil
        </Link>
      </div>
    </main>
  );
}
