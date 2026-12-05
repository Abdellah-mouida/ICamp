import { Skeleton } from "@/components/ui/skeleton";
import type { ReactElement } from "react";

export default function KenoCallLoading(): ReactElement {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-56" />
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-[460px] rounded-3xl lg:col-span-5" />
        <Skeleton className="h-[460px] rounded-3xl lg:col-span-7" />
      </div>
    </div>
  );
}
