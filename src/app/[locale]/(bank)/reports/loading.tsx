import { type ReactElement } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function ReportsLoading(): ReactElement {
  return (
    <div className="space-y-6">
      <Skeleton className="h-20 w-full max-w-xl rounded-xl" />
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-[460px] rounded-xl lg:col-span-8" />
        <Skeleton className="h-[360px] rounded-xl lg:col-span-4" />
      </div>
    </div>
  );
}
