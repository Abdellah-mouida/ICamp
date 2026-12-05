import { Skeleton } from "@/components/ui/skeleton";
import type { ReactElement } from "react";

export default function AskLoading(): ReactElement {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-[480px] rounded-3xl" />
    </div>
  );
}
