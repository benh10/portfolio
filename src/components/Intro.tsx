/**
 * The bio, set like the deck's Bio slide (Ben Dec 15): Big Shoulders
 * ExtraBold, "I’m Ben," in ink and the rest at 50%, broken after
 * "engineer" on wider screens; then the one-line lead in Geist Medium at a
 * third of that size, also at 50%.
 */
export function Intro({
  lead,
  as = "h1",
  links = false,
}: {
  lead?: string;
  as?: "h1" | "p";
  /** Lab (Ben Dec 15): the lead becomes two links, one per kind of work. */
  links?: boolean;
}) {
  const Head = as;
  return (
    <div className="flex flex-col gap-[max(16px,2vw)]">
      <Head className="load-in font-headline text-[clamp(44px,4.8vw,92px)] leading-none font-extrabold">
        I’m Ben,{" "}
        <span className="text-ink-secondary">
          a design engineer <br className="hidden md:inline" />
          in San Francisco.
        </span>
      </Head>
      <p
        style={{ "--delay": "0.12s" } as React.CSSProperties}
        className="load-in max-w-[24em] text-[clamp(18px,1.7vw,32px)] leading-[1.15] font-medium tracking-[-0.02em] text-ink-secondary"
      >
        {links ? (
          <>
            I design brands{" "}
            <a
              href="#brand"
              className="text-ink underline decoration-1 underline-offset-[0.15em] hover:opacity-60"
            >
              (Shillington case studies ↓)
            </a>{" "}
            and build products{" "}
            <a
              href="#engineering"
              className="text-ink underline decoration-1 underline-offset-[0.15em] hover:opacity-60"
            >
              (Roblox, Meta, Oculus ↓)
            </a>
            .
          </>
        ) : (
          (lead ?? "I design & build products, from the brand to the code.")
        )}
      </p>
    </div>
  );
}
