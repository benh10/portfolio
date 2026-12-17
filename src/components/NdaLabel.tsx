/**
 * The "NDA" lock label (Ben Dec 16) on the engineering tiles and the NDA
 * password screen: a small padlock and the word NDA.
 */
export function NdaLabel({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-[0.35em] text-(length:--bm-caption) font-medium text-ink-secondary ${className}`}
    >
      <svg
        aria-hidden
        viewBox="0 0 12 14"
        className="h-[0.9em] w-auto"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <rect x="1" y="6" width="10" height="7" rx="1.5" />
        <path d="M3.5 6V4a2.5 2.5 0 0 1 5 0v2" />
      </svg>
      NDA
    </span>
  );
}
