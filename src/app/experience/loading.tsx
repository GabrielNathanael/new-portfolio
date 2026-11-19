export default function Loading() {
  return (
    <div className="page-offset">
      <div className="container-grid pt-8 sm:pt-12 pb-8 sm:pb-10">
        <div className="border-b border-[var(--border)] pb-8 sm:pb-10 animate-pulse">
          <div className="grid grid-cols-12 gap-6 items-end">
            <div className="col-span-12 lg:col-span-8">
              <div className="h-14 md:h-20 w-4/5 bg-[var(--surface-subtle)] mb-3" />
              <div className="h-14 md:h-20 w-2/3 bg-[var(--surface-subtle)]" />
            </div>
            <div className="col-span-12 lg:col-span-4">
              <div className="h-4 w-full bg-[var(--surface-subtle)] mb-2" />
              <div className="h-4 w-4/5 bg-[var(--surface-subtle)]" />
            </div>
          </div>
        </div>
      </div>

      {/* Desktop: timeline station placeholder */}
      <div className="hidden lg:block px-[var(--gutter)] pb-16 animate-pulse">
        <div className="flex items-center justify-between mb-4">
          <div className="h-3 w-20 bg-[var(--surface-subtle)]" />
          <div className="h-3 w-14 bg-[var(--surface-subtle)]" />
        </div>
        <div className="max-w-6xl mx-auto grid grid-cols-12 gap-8 lg:gap-12 min-h-[55vh] py-8">
          <div className="col-span-12 lg:col-span-5 flex flex-col justify-center">
            <div className="h-20 w-28 bg-[var(--surface-subtle)] mb-6" />
            <div className="h-5 w-40 bg-[var(--surface-subtle)] mb-3" />
            <div className="h-4 w-32 bg-[var(--surface-subtle)] mb-8" />
            <div className="h-12 w-3/4 bg-[var(--surface-subtle)] mb-3" />
            <div className="h-6 w-1/2 bg-[var(--surface-subtle)]" />
          </div>
          <div className="col-span-12 lg:col-span-7 flex flex-col justify-center border-l border-[var(--border)] pl-10">
            <div className="h-4 w-20 bg-[var(--surface-subtle)] mb-5" />
            <div className="space-y-3 max-w-3xl">
              <div className="h-4 w-full bg-[var(--surface-subtle)]" />
              <div className="h-4 w-5/6 bg-[var(--surface-subtle)]" />
              <div className="h-4 w-4/5 bg-[var(--surface-subtle)]" />
            </div>
          </div>
        </div>
        <div className="h-px w-full bg-[var(--border)] mt-6" />
      </div>

      {/* Mobile & tablet: stacked placeholder */}
      <div className="lg:hidden container-grid pb-16 sm:pb-24 animate-pulse">
        <div className="flex flex-col">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="border-b border-[var(--border)] py-8 first:pt-0 last:border-b-0">
              <div className="flex items-center justify-between mb-3">
                <div className="h-3 w-8 bg-[var(--surface-subtle)]" />
                <div className="h-3 w-16 bg-[var(--surface-subtle)]" />
              </div>
              <div className="h-4 w-36 bg-[var(--surface-subtle)] mb-2" />
              <div className="h-3.5 w-28 bg-[var(--surface-subtle)] mb-4" />
              <div className="h-8 w-2/3 bg-[var(--surface-subtle)] mb-2" />
              <div className="h-4 w-1/3 bg-[var(--surface-subtle)] mb-4" />
              <div className="h-4 w-20 bg-[var(--surface-subtle)]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
