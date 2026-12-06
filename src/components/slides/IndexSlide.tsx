const PROJECTS = ["Soccer Fours", "Keen", "SPIL Expo", "Positive Space"];

const pad = (n: number) => String(n).padStart(2, "0");

/** Figma "Index - 1": the list of projects. Rows link to project slides later. */
export function IndexSlide() {
  return (
    <ol className="flex flex-1 flex-col pb-slide-y">
      {PROJECTS.map((title, i) => (
        <li
          key={title}
          className="flex min-h-0 flex-1 items-center gap-gutter overflow-hidden border-hairline uppercase not-first:border-t"
        >
          <span className="w-[3ch] shrink-0 font-mono text-mono-l font-bold text-ink-tertiary md:w-[calc(24%)]">
            {pad(i + 1)}
          </span>
          <span className="font-headline text-headline leading-[0.95] font-extrabold whitespace-nowrap">
            {title}
          </span>
        </li>
      ))}
    </ol>
  );
}
