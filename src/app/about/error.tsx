"use client";
import { useEffect } from "react";
import Link from "next/link";
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="min-h-[60vh] flex items-center justify-center page-offset px-[var(--gutter)]">
      <div className="w-full max-w-xl rounded-[24px] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-raised)_70%,transparent)] p-8 text-center">
        <p className="kicker mb-3">Error</p>
        <h2 className="display text-[clamp(1.8rem,4vw,2.8rem)] leading-[0.95] mb-3">Couldn&apos;t load this page</h2>
        <p className="text-[var(--foreground-muted)] mb-6">This might be temporary. Please try again.</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button onClick={reset} className="btn btn-accent !py-2.5">Try again</button>
          <Link href="/" className="btn btn-ghost !py-2.5">Home</Link>
        </div>
      </div>
    </div>
  );
}
