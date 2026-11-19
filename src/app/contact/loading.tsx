export default function Loading() {
  return (
    <div className="page-offset">
      <div className="container-grid pt-8 sm:pt-12 pb-10 sm:pb-14">
        <div className="border-b border-[var(--border)] pb-8 sm:pb-10 animate-pulse">
          <div className="h-14 md:h-20 w-4/5 max-w-4xl bg-[var(--surface-subtle)] mb-3" />
          <div className="h-14 md:h-20 w-3/5 max-w-3xl bg-[var(--surface-subtle)] mb-5" />
          <div className="h-4 w-full max-w-2xl bg-[var(--surface-subtle)] mb-2" />
          <div className="h-4 w-4/5 max-w-xl bg-[var(--surface-subtle)]" />
        </div>
      </div>
      <div className="container-grid pb-16 sm:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 animate-pulse">
        <div className="lg:col-span-7">
          <div className="flex items-end justify-between mb-8 border-b border-[var(--border)] pb-5">
            <div className="h-8 w-48 bg-[var(--surface-subtle)]" />
            <div className="h-3.5 w-12 bg-[var(--surface-subtle)]" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
            <div><div className="h-3.5 w-12 bg-[var(--surface-subtle)] mb-2" /><div className="h-12 w-full bg-[var(--surface-subtle)]" /></div>
            <div><div className="h-3.5 w-12 bg-[var(--surface-subtle)] mb-2" /><div className="h-12 w-full bg-[var(--surface-subtle)]" /></div>
          </div>
          <div className="mb-6"><div className="h-3.5 w-16 bg-[var(--surface-subtle)] mb-2" /><div className="h-40 w-full bg-[var(--surface-subtle)]" /></div>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="h-11 w-full sm:w-36 bg-[var(--surface-subtle)]" />
            <div className="h-11 w-full sm:w-32 bg-[var(--surface-subtle)]" />
          </div>
        </div>
        <div className="lg:col-span-5 flex flex-col">
          <div className="border-t border-[var(--border)] py-6 sm:py-7">
            <div className="h-3.5 w-20 bg-[var(--surface-subtle)] mb-4" />
            <div className="h-4 w-40 bg-[var(--surface-subtle)] mb-3" />
            <div className="h-4 w-full bg-[var(--surface-subtle)]" />
          </div>
          <div className="border-t border-b border-[var(--border)] py-6 sm:py-7">
            <div className="h-3.5 w-24 bg-[var(--surface-subtle)] mb-4" />
            <div className="h-4 w-full bg-[var(--surface-subtle)] mb-2" />
            <div className="h-4 w-5/6 bg-[var(--surface-subtle)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
