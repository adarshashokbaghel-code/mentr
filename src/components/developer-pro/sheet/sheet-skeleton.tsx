import { Skeleton } from "@/components/ui/skeleton";

/** Full sheet layout placeholder while Suspense / client filters hydrate. */
export function SheetSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading company sheet"
      className="flex min-h-[70vh] loop-ground"
    >
      <aside className="hidden w-[88px] shrink-0 flex-col items-center gap-3.5 border-r border-rule bg-loop-card py-5 md:flex">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-11 w-11 rounded-xl bg-rule/60" />
        ))}
      </aside>

      <div className="min-w-0 flex-1">
        <div className="border-b border-rule bg-loop-card px-4 py-5 sm:px-6">
          <div className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 rounded-2xl bg-rule/60 sm:h-[4.75rem] sm:w-[4.75rem]" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-3 w-24 bg-rule/60" />
              <Skeleton className="h-7 w-48 max-w-full bg-rule/60" />
              <Skeleton className="h-3 w-72 max-w-full bg-rule/50" />
            </div>
            <Skeleton className="hidden h-16 w-16 rounded-full bg-rule/60 sm:block" />
          </div>
        </div>

        <div className="mx-auto w-full max-w-[1550px] space-y-4 px-4 py-4 sm:px-6">
          <div className="flex gap-3 overflow-hidden">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton
                key={i}
                className="h-[152px] w-[min(290px,78vw)] shrink-0 rounded-[10px] bg-rule/50"
              />
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-24 rounded-full bg-rule/50" />
            ))}
          </div>

          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-xl border border-rule bg-loop-card px-3 py-3"
              >
                <Skeleton className="h-4 w-8 bg-rule/50" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3 max-w-md bg-rule/60" />
                  <Skeleton className="h-3 w-1/2 max-w-sm bg-rule/40" />
                </div>
                <Skeleton className="h-8 w-16 rounded-lg bg-rule/50" />
                <Skeleton className="h-8 w-16 rounded-lg bg-rule/50" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
