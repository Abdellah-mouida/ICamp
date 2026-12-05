import type { ReactElement } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function JuryLoading(): ReactElement {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <Skeleton className="h-12 w-full rounded-2xl" />
      <Skeleton className="h-96 w-full rounded-3xl" />
      <Skeleton className="h-24 w-full rounded-2xl" />
    </div>
  );
}
