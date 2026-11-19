export function SkeletonBlock({ className = "" }: { className?: string }) {
  return (
    <div
      className={`bg-[var(--surface-subtle)] animate-pulse ${className}`}
      style={{ borderRadius: "var(--radius-sm)" }}
    />
  );
}

export function PageHeaderSkeleton() {
  return (
    <div className="container-grid page-offset pt-8 sm:pt-12 pb-10 sm:pb-14">
      <div className="border-b border-[var(--border)] pb-8 sm:pb-10">
        <div className="grid grid-cols-12 gap-6 items-end">
          <div className="col-span-12 lg:col-span-8">
            <SkeletonBlock className="h-14 md:h-20 w-4/5 mb-3" />
            <SkeletonBlock className="h-14 md:h-20 w-2/3" />
          </div>
          <div className="col-span-12 lg:col-span-4">
            <SkeletonBlock className="h-4 w-full mb-2" />
            <SkeletonBlock className="h-4 w-5/6" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="container-grid py-8 sm:py-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12 sm:gap-x-8 sm:gap-y-14">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="flex flex-col">
            <SkeletonBlock className="aspect-[16/10] w-full" />
            <div className="pt-4 sm:pt-5 flex flex-col gap-3">
              <SkeletonBlock className="h-5 w-3/4" />
              <SkeletonBlock className="h-4 w-full" />
              <SkeletonBlock className="h-4 w-2/3" />
              <div className="mt-1 pt-3 border-t border-[var(--border)]">
                <SkeletonBlock className="h-3.5 w-24" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="container-grid py-8 sm:py-10">
      <div className="flex flex-col">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="grid grid-cols-12 gap-5 lg:gap-10 border-b border-[var(--border)] py-8 sm:py-10 first:pt-0 last:border-b-0">
            <div className="col-span-12 lg:col-span-4">
              <SkeletonBlock className="h-3.5 w-20 mb-4" />
              <SkeletonBlock className="h-4 w-32" />
            </div>
            <div className="col-span-12 lg:col-span-8">
              <SkeletonBlock className="h-8 w-1/2 mb-3" />
              <SkeletonBlock className="h-4 w-1/3 mb-5" />
              <SkeletonBlock className="h-4 w-full mb-2" />
              <SkeletonBlock className="h-4 w-5/6" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
