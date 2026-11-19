"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="min-h-[100svh] flex items-center justify-center px-[var(--gutter)]">
      <div className="w-full max-w-2xl rounded-[28px] border border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-raised)_70%,transparent)] p-8 sm:p-12 text-center">
        <p className="kicker mb-4">Error</p>
        <h1 className="display text-[clamp(2.4rem,6vw,4.5rem)] leading-[0.94] mb-4">Something went wrong</h1>
        <p className="text-[var(--foreground-muted)] mb-8">An unexpected error occurred. You can try again or return to the homepage.</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button onClick={reset} className="btn btn-accent">Try again</button>
          <Link href="/" className="btn btn-ghost">Home</Link>
        </div>
      </div>
    </div>
  );
}
