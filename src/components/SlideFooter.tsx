type SlideFooterProps = {
  label: string;
  slide: number;
  total: number;
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Figma "Footer": the bottom rule doubles as a progress bar.
 * Progress = (slide − 1) ÷ (total − 1), rounded to 5%, so the first
 * slide is empty and the last is full.
 */
export function SlideFooter({ label, slide, total }: SlideFooterProps) {
  const progress =
    total > 1 ? Math.round(((slide - 1) / (total - 1)) * 20) * 5 : 100;

  return (
    <div className="flex flex-col gap-2">
      <div className="relative h-0.5" aria-hidden="true">
        <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-hairline" />
        <div className="relative h-0.5 bg-strong" style={{ width: `${progress}%` }} />
      </div>
      <div className="flex items-center justify-between gap-gutter font-mono text-tag whitespace-nowrap uppercase">
        <p>{label}</p>
        <p>
          {pad(slide)} / {pad(total)}
        </p>
      </div>
    </div>
  );
}
