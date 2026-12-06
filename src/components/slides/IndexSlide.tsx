type Entry = { title: string; marker: string; href?: string };

const pad = (n: number) => String(n).padStart(2, "0");

const PROJECTS = ["Soccer Fours", "Keen", "SPIL Expo", "Positive Space"];

// Projects link to their slides once those are built. "#slide-id" links
// are handled by the Deck, which jumps to that slide.
const ENTRIES: Entry[] = [
  ...PROJECTS.map((title, i) => ({ title, marker: pad(i + 1) })),
  { title: "Contact", marker: "→", href: "#contact" },
];

/** Figma "Index - 1": the list of projects, plus Contact. */
export function IndexSlide() {
  return (
    <ol className="flex flex-1 flex-col pb-slide-y">
      {ENTRIES.map(({ title, marker, href }) => {
        const row = (
          <>
            <span className="w-[3ch] shrink-0 font-mono text-mono-l font-bold text-ink-tertiary md:w-[calc(24%)]">
              {marker}
            </span>
            <span className="font-headline text-headline leading-[0.95] font-extrabold whitespace-nowrap">
              {title}
            </span>
          </>
        );
        return (
          <li
            key={title}
            className="flex min-h-0 flex-1 overflow-hidden border-hairline uppercase not-first:border-t"
          >
            {href ? (
              <a
                href={href}
                className="flex flex-1 items-center gap-gutter transition-opacity hover:opacity-60"
              >
                {row}
              </a>
            ) : (
              <div className="flex flex-1 items-center gap-gutter">{row}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
