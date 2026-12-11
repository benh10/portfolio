/** Figma "AI in this portfolio": the AI mark, then one line on what it means. */
export function AiSlide() {
  return (
    <div className="flex flex-1 flex-col justify-center gap-[clamp(24px,2.5vw,48px)]">
      <AiMark className="size-[clamp(36px,3.3542vw,64.4px)]" />
      <p className="text-subhead font-semibold">
        I like to be open about how I use AI.
        <span className="block text-ink-secondary">
          You’ll see this mark and a line when I had AI help.
        </span>
      </p>
    </div>
  );
}

/** Figma "AI mark": a four-point spark in electric indigo. */
export function AiMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64.4 64.4" className={className} aria-hidden="true">
      <path
        d="M32.2 0C36.34 20.24 44.16 28.06 64.4 32.2C44.16 36.34 36.34 44.16 32.2 64.4C28.06 44.16 20.24 36.34 0 32.2C20.24 28.06 28.06 20.24 32.2 0Z"
        fill="var(--color-ai)"
      />
    </svg>
  );
}
