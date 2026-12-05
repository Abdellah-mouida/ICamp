import { Skeleton } from "@/components/ui/skeleton";
import type { ReactElement } from "react";

export default function KenoPauseLoading(): ReactElement {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-64" />
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-[420px] rounded-3xl lg:col-span-6" />
        <Skeleton className="h-[420px] rounded-3xl lg:col-span-6" />
      </div>
    </div>
  );
}
