import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

/** Shared M3 error surface used by every route-level error boundary. */
export function ErrorState({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="md-page flex min-h-[60svh] items-center justify-center py-16">
      <div className="md-card md-card--filled flex w-full max-w-xl flex-col items-center gap-3 rounded-[24px] p-8 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-on-error-container)]">
          <MaterialIcon name="error" size={28} filled />
        </span>
        <h2 className="md-headline-small">{title}</h2>
        <p className="md-body-medium md-text-variant max-w-md">{message}</p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {onRetry ? (
            <button type="button" onClick={onRetry} className="md-btn md-btn--filled">
              Try again
            </button>
          ) : null}
          <Link href="/" className="md-btn md-btn--outlined">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
