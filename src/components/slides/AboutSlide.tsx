/** Figma "About - 8". Placeholder copy from the design. */
export function AboutSlide() {
  return (
    <div className="flex flex-1 flex-col justify-between gap-gutter pb-[clamp(24px,2.5vw,48px)]">
      <h1 className="font-headline text-headline leading-none font-extrabold">
        I’m Ben, <span className="text-ink-secondary">a design engineer in San Francisco.</span>
      </h1>
      <div className="animate-subhead-in grid gap-gutter text-subhead md:grid-cols-2">
        <p className="text-ink-secondary">
          I design and build digital products, from the brand to the code.
        </p>
        <p>
          <span className="block text-ink-tertiary">Previously at</span>
          Roblox, Meta and Oculus.
        </p>
      </div>
    </div>
  );
}
