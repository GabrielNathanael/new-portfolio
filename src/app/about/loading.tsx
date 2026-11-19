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
      <div className="container-grid py-8 sm:py-10 grid grid-cols-12 gap-8 lg:gap-12 animate-pulse">
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-4">
          <div className="aspect-[3/4] w-full bg-[var(--surface-subtle)]" />
          <div className="h-4 w-40 bg-[var(--surface-subtle)]" />
        </div>
        <div className="col-span-12 lg:col-span-8 flex flex-col">
          <div className="h-10 w-2/3 bg-[var(--surface-subtle)] mb-5" />
          <div className="space-y-3 mb-8">
            <div className="h-4 w-full bg-[var(--surface-subtle)]" />
            <div className="h-4 w-full bg-[var(--surface-subtle)]" />
            <div className="h-4 w-5/6 bg-[var(--surface-subtle)]" />
            <div className="h-4 w-full bg-[var(--surface-subtle)]" />
            <div className="h-4 w-4/5 bg-[var(--surface-subtle)]" />
          </div>
          <div className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-6 border-t border-b border-[var(--border)] py-6 sm:py-8 mb-8">
            <div><div className="h-3 w-12 bg-[var(--surface-subtle)] mb-3" /><div className="h-5 w-16 bg-[var(--surface-subtle)]" /></div>
            <div><div className="h-3 w-16 bg-[var(--surface-subtle)] mb-3" /><div className="h-5 w-20 bg-[var(--surface-subtle)]" /></div>
            <div><div className="h-3 w-14 bg-[var(--surface-subtle)] mb-3" /><div className="h-5 w-24 bg-[var(--surface-subtle)]" /></div>
          </div>
          <div className="flex gap-4">
            <div className="h-10 w-32 bg-[var(--surface-subtle)]" />
            <div className="h-10 w-28 bg-[var(--surface-subtle)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
