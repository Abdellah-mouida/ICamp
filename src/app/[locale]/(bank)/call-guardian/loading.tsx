import type { ReactElement } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function CallGuardianLoading(): ReactElement {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-6 w-40 rounded-full" />
        <Skeleton className="h-9 w-80 rounded-xl" />
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-[460px] rounded-3xl lg:col-span-5" />
        <Skeleton className="h-[460px] rounded-3xl lg:col-span-7" />
      </div>
    </div>
  );
}
