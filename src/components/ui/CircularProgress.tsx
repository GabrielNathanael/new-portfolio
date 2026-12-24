/** M3 circular progress indicator (indeterminate). */
export function CircularProgress({
  size = 18,
  className = "",
  label = "Loading",
}: {
  size?: number;
  className?: string;
  label?: string;
}) {
  return (
    <svg
      className={`md-circular-progress ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role="progressbar"
      aria-label={label}
    >
      <circle className="md-circular-progress__track" cx="12" cy="12" r="9" />
      <circle className="md-circular-progress__indicator" cx="12" cy="12" r="9" />
    </svg>
  );
}
