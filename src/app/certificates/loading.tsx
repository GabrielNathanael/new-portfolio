export default function Loading() {
  return (
    <div className="page-offset">
      <div className="container-grid pt-8 sm:pt-12 pb-10 sm:pb-14">
        <div className="border-b border-[var(--border)] pb-8 sm:pb-10">
          <div className="grid grid-cols-12 gap-6 items-end animate-pulse">
            <div className="col-span-12 lg:col-span-8">
              <div className="h-14 md:h-20 w-4/5 bg-[var(--surface-subtle)] mb-3" />
              <div className="h-14 md:h-20 w-2/3 bg-[var(--surface-subtle)]" />
            </div>
            <div className="col-span-12 lg:col-span-4">
              <div className="h-4 w-full bg-[var(--surface-subtle)] mb-2" />
              <div className="h-4 w-5/6 bg-[var(--surface-subtle)]" />
            </div>
          </div>
        </div>
      </div>
      <div className="container-grid pb-8 sm:pb-10 animate-pulse">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 w-full">
            <div className="h-4 w-28 bg-[var(--surface-subtle)]" />
            <div className="h-11 w-full sm:w-[320px] bg-[var(--surface-subtle)]" />
          </div>
        </div>
      </div>
      <div className="container-grid pb-16 sm:pb-24 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10 sm:gap-x-8 sm:gap-y-12 animate-pulse">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-col">
            <div className="h-44 sm:h-48 w-full bg-[var(--surface-subtle)]" />
            <div className="pt-4 mt-3 border-t border-[var(--border)]">
              <div className="h-4 w-4/5 bg-[var(--surface-subtle)] mb-2.5" />
              <div className="flex justify-between gap-2">
                <div className="h-3.5 w-1/2 bg-[var(--surface-subtle)]" />
                <div className="h-3.5 w-12 bg-[var(--surface-subtle)]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
