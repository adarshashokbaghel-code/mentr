import { Skeleton } from "@/components/ui/skeleton";

/** Editor chrome placeholder while auth / solve shell hydrates. */
export function SolveWorkspaceSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading editor"
      className="flex h-dvh flex-col loop-ground bg-field text-type"
    >
      <header className="flex h-12 shrink-0 items-center gap-3 border-b border-rule bg-loop-card px-3 sm:px-4">
        <Skeleton className="h-4 w-14 bg-rule/60" />
        <Skeleton className="hidden h-5 w-16 bg-rule/50 sm:block" />
        <Skeleton className="h-4 min-w-0 flex-1 max-w-xs bg-rule/60" />
        <Skeleton className="h-8 w-28 rounded-lg bg-rule/50" />
      </header>

      <div className="flex min-h-0 flex-1 flex-col min-[900px]:flex-row">
        <aside className="hidden w-[380px] shrink-0 flex-col border-r border-rule bg-loop-card min-[900px]:flex">
          <div className="flex gap-2 border-b border-rule px-3 py-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-4 w-16 bg-rule/50" />
            ))}
          </div>
          <div className="space-y-3 p-4">
            <Skeleton className="h-6 w-3/4 bg-rule/60" />
            <Skeleton className="h-3 w-24 bg-rule/40" />
            <Skeleton className="h-20 w-full bg-rule/40" />
            <Skeleton className="h-20 w-full bg-rule/40" />
            <Skeleton className="h-32 w-full bg-rule/35" />
          </div>
        </aside>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#0f1115]">
          <div className="flex h-10 items-center gap-2 border-b border-white/10 px-3">
            <Skeleton className="h-6 w-28 rounded-md bg-white/10" />
            <div className="flex-1" />
            <Skeleton className="h-7 w-16 rounded-md bg-white/10" />
            <Skeleton className="h-7 w-20 rounded-md bg-white/15" />
          </div>
          <div className="min-h-0 flex-1 space-y-2 p-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <Skeleton
                key={i}
                className="h-3 bg-white/10"
                style={{ width: `${58 + ((i * 17) % 40)}%` }}
              />
            ))}
          </div>
          <div className="h-40 border-t border-white/10 p-3">
            <div className="mb-3 flex gap-2">
              <Skeleton className="h-4 w-20 bg-white/10" />
              <Skeleton className="h-4 w-16 bg-white/10" />
            </div>
            <Skeleton className="h-24 w-full bg-white/10" />
          </div>
        </div>
      </div>
    </div>
  );
}
