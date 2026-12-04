import { Skeleton } from "@/components/ui/skeleton";
import type { ReactElement } from "react";

export default function LoginLoading(): ReactElement {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl space-y-3 text-center">
        <Skeleton className="mx-auto h-6 w-48 rounded-full" />
        <Skeleton className="mx-auto h-10 w-80" />
        <Skeleton className="mx-auto h-5 w-96" />
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-80 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
