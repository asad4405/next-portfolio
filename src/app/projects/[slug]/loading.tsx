import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProjectDetailLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-12 sm:py-20">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-28 rounded-lg" />
        <Skeleton className="h-9 w-28 rounded-full" />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <div className="flex gap-2">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <Skeleton className="h-12 w-3/4 rounded-2xl" />
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-72 w-full rounded-3xl" />
          <Skeleton className="h-44 w-full rounded-3xl" />
        </div>

        <aside className="space-y-6">
          <Card className="space-y-4 rounded-3xl border p-5 ring-0">
            <Skeleton className="h-5 w-28 rounded-lg" />
            <Skeleton className="h-4 w-full rounded-lg" />
            <Skeleton className="h-4 w-5/6 rounded-lg" />
            <Skeleton className="h-4 w-2/3 rounded-lg" />
          </Card>
          <Card className="space-y-3 rounded-3xl border p-5 ring-0">
            <Skeleton className="h-5 w-32 rounded-lg" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </Card>
        </aside>
      </div>
    </div>
  );
}
