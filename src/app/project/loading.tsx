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
        <div className="flex gap-4 mb-5">
          <div className="h-4 w-12 bg-[var(--surface-subtle)]" />
          <div className="h-4 w-20 bg-[var(--surface-subtle)]" />
        </div>
        <div className="border-t border-[var(--border)] pt-5 flex flex-wrap gap-4 sm:gap-6">
          <div className="h-4 w-24 bg-[var(--surface-subtle)]" />
          <div className="h-4 w-28 bg-[var(--surface-subtle)]" />
          <div className="h-4 w-20 bg-[var(--surface-subtle)]" />
        </div>
      </div>
      <div className="container-grid pb-16 sm:pb-24 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-12 sm:gap-x-8 sm:gap-y-14 animate-pulse">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex flex-col">
            <div className={`${i % 3 === 0 ? "aspect-[3/4]" : "aspect-[16/10]"} w-full bg-[var(--surface-subtle)]`} />
            <div className="pt-4 sm:pt-5 flex flex-col gap-3">
              <div className="h-5 w-3/4 bg-[var(--surface-subtle)]" />
              <div className="h-4 w-full bg-[var(--surface-subtle)]" />
              <div className="h-4 w-2/3 bg-[var(--surface-subtle)]" />
              <div className="mt-1 pt-3 border-t border-[var(--border)] h-4 w-24 bg-[var(--surface-subtle)]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
