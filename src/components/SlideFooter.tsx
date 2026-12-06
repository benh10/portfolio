import type { ReactNode } from "react";

type SlideFooterProps = {
  label: string;
  /** Optional middle text, e.g. a navigation hint. */
  hint?: ReactNode;
  slide: number;
  total: number;
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Figma "Footer": the bottom rule doubles as a progress bar.
 * Progress = (slide − 1) ÷ (total − 1), rounded to 5%, so the first
 * slide is empty and the last is full.
 */
export function SlideFooter({ label, hint, slide, total }: SlideFooterProps) {
  const progress =
    total > 1 ? Math.round(((slide - 1) / (total - 1)) * 20) * 5 : 100;

  return (
    <div className="flex flex-col gap-2">
      <div className="animate-rule-in relative h-0.5" aria-hidden="true">
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-hairline" />
        <div
          className="relative h-0.5 bg-strong transition-[width] duration-[420ms] ease-out motion-reduce:transition-none"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="animate-footer-text-in flex items-center justify-between gap-gutter font-mono text-tag whitespace-nowrap uppercase">
        <p className="flex-1">{label}</p>
        {hint && <p className="text-ink-label">{hint}</p>}
        <p className="flex-1 text-right">
          {pad(slide)} / {pad(total)}
        </p>
      </div>
    </div>
  );
}
