import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProjectsLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-10 px-6 py-16 sm:py-24">
      <div className="space-y-4">
        <Skeleton className="h-4 w-28 rounded-lg" />
        <Skeleton className="h-6 w-36 rounded-full" />
        <Skeleton className="h-12 w-80 rounded-2xl" />
        <Skeleton className="h-5 w-full max-w-xl rounded-lg" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          <Skeleton className="h-9 w-16 rounded-full" />
          <Skeleton className="h-9 w-24 rounded-full" />
          <Skeleton className="h-9 w-24 rounded-full" />
        </div>
        <Skeleton className="h-10 w-full rounded-full md:w-72" />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Card key={i} className="gap-0 overflow-hidden rounded-3xl py-0 ring-0 border">
            <Skeleton className="h-48 w-full rounded-none" />
            <div className="space-y-3 p-6">
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="h-6 w-3/4 rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
              <div className="flex gap-1.5 pt-2">
                <Skeleton className="h-5 w-14 rounded-md" />
                <Skeleton className="h-5 w-16 rounded-md" />
                <Skeleton className="h-5 w-12 rounded-md" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
