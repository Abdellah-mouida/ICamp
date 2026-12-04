import { type ReactElement } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function CoachLoading(): ReactElement {
  return (
    <div className="space-y-5">
      <Skeleton className="h-20 w-full max-w-2xl rounded-xl" />
      <Skeleton className="h-[520px] w-full rounded-xl" />
    </div>
  );
}
