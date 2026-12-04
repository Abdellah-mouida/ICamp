import { type ReactElement } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function AcademyLoading(): ReactElement {
  return (
    <div className="space-y-6">
      <Skeleton className="h-20 w-full max-w-xl rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
      </div>
      <Skeleton className="h-80 w-full rounded-xl" />
    </div>
  );
}
