type SlideFooterProps = {
  label: string;
  slide: number;
  total: number;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Progress = (slide − 1) ÷ (total − 1): empty on the first slide, full on the last. */
const progressOf = (slide: number, total: number) =>
  total > 1 ? ((slide - 1) / (total - 1)) * 100 : 100;

/** Bottom status line: current slide's label and the slide count. */
export function SlideFooter({ label, slide, total }: SlideFooterProps) {
  return (
    <div className="animate-footer-text-in flex items-center justify-between gap-gutter font-mono text-tag whitespace-nowrap uppercase">
      <p className="flex-1">{label}</p>
      <p className="flex-1 text-right">
        {pad(slide)} / {pad(total)}
      </p>
    </div>
  );
}

/**
 * Vertical progress rail in the right margin: a hairline track that fills
 * top to bottom as you move through the deck.
 */
export function ProgressRail({ slide, total }: Omit<SlideFooterProps, "label">) {
  return (
    <div
      className="animate-rule-in pointer-events-none absolute top-[calc(var(--spacing-slide-y)+var(--spacing-header))] right-[calc(var(--spacing-slide-x)-var(--page-margin)/2-1px)] bottom-[calc(var(--spacing-slide-y)+var(--spacing-footer))] z-0 w-0.5"
      aria-hidden="true"
    >
      <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-hairline" />
      <div
        className="relative w-0.5 bg-ink-secondary transition-[height] duration-[420ms] ease-out motion-reduce:transition-none"
        style={{ height: `${progressOf(slide, total)}%` }}
      />
    </div>
  );
}
