import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-7 w-44 rounded-lg" />
          <Skeleton className="h-4 w-72 rounded-md" />
        </div>
        <Skeleton className="h-10 w-32 rounded-xl" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Card key={i} className="space-y-4 rounded-2xl border p-5 ring-0">
            <div className="flex items-center justify-between">
              <Skeleton className="size-11 rounded-xl" />
              <Skeleton className="size-4 rounded-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-8 w-16 rounded-lg" />
              <Skeleton className="h-4 w-28 rounded-md" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
