"use client";

import { useEffect, useState } from "react";

// How long the splash holds before the wordmark moves up.
const SPLASH_MS = 1200;

/**
 * Figma "Intro - 11": the splash wordmark, on two lines.
 * On first load it sits centred for a moment, then glides up to the top
 * and the bio fades in (below it on portrait screens, beside "Holland" on
 * landscape ones, where the wordmark fills the height).
 */
export function IntroSlide() {
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSettled(true), SPLASH_MS);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative flex flex-1 flex-col">
      {/* Top spacer shrinks from 1 to 0, so the wordmark goes from centred to the top. */}
      <div
        className="min-h-0 transition-[flex-grow] duration-900 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
        style={{ flexGrow: settled ? 0 : 1 }}
        aria-hidden="true"
      />
      <h1 className="-ml-[0.036em] font-headline text-display-2xl font-extrabold uppercase">
        Ben
        <br />
        Holland
      </h1>
      <div className="min-h-0 grow" aria-hidden="true" />

      <p
        className={`absolute bottom-0 left-0 max-w-[24ch] pb-[clamp(24px,2.5vw,48px)] text-subhead text-ink-secondary landscape:md:right-0 landscape:md:left-auto landscape:md:max-w-[24%] landscape:md:text-copy-m transition-[opacity,translate] delay-500 duration-700 ease-out motion-reduce:transition-none ${
          settled ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        }`}
      >
        <span className="text-ink">Design engineer in San Francisco.</span> I design
        and build digital products, from the brand to the code.
      </p>
    </div>
  );
}
