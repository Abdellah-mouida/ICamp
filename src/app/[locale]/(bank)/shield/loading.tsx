import { type ReactElement } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function ShieldLoading(): ReactElement {
  return (
    <div className="space-y-6">
      <Skeleton className="h-20 w-full max-w-xl rounded-xl" />
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-[440px] rounded-xl lg:col-span-5" />
        <Skeleton className="h-[440px] rounded-xl lg:col-span-7" />
      </div>
    </div>
  );
}
