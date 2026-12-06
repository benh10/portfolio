/**
 * Figma "Intro - 11": the wordmark on two lines at the top, with a short
 * bio below it on portrait screens, or beside "Holland" on landscape ones
 * (where the wordmark fills the height).
 */
export function IntroSlide() {
  return (
    <div className="relative flex flex-1 flex-col">
      <h1 className="-ml-[0.036em] font-headline text-display-2xl font-extrabold uppercase">
        Ben
        <br />
        Holland
      </h1>
      <p className="absolute bottom-0 left-0 max-w-[24ch] pb-[clamp(24px,2.5vw,48px)] text-subhead text-ink-secondary landscape:md:right-0 landscape:md:left-auto landscape:md:max-w-[24%] landscape:md:text-copy-m">
        <span className="text-ink">Design engineer in San Francisco.</span> I design
        and build digital products, from the brand to the code.
      </p>
    </div>
  );
}
