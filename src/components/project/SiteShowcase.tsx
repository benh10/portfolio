"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { LiveSite, asPhone } from "@/components/project/LiveSite";

/**
 * The coded site itself in the case study, not a picture of it (Ben
 * Dec 16): the desktop layout large on the brand color, with the phone
 * layout overlapping its lower right corner. Both are the real site, so
 * they scroll and click. No fake browser chrome. On phones only the phone
 * layout shows, and a tap opens the full-screen viewer (scrolling a site
 * inside a page is awkward on a small screen).
 */
export function SiteShowcase({
  src,
  title,
  color,
}: {
  src: string;
  title: string;
  color: string;
}) {
  return (
    <LiveSite src={src} title={title} inline>
      <div
        style={{ backgroundColor: color }}
        className="relative overflow-hidden px-[6%] pt-[5%] pb-[7%] max-md:flex max-md:justify-center max-md:py-[12%]"
      >
        <div className="relative w-[82%] max-md:hidden">
          <Scaled
            src={src}
            title={`${title} (desktop)`}
            w={1440}
            h={900}
            className="rounded-[max(6px,0.6vw)] shadow-[0_30px_80px_-30px_rgb(0_0_0/0.55)]"
          />
        </div>
        <div className="absolute right-[6%] bottom-[7%] w-[19%] max-md:static max-md:w-[58%]">
          <div className="rounded-[13%/6%] bg-[#111] p-[2.6%] ring-1 ring-white/15 shadow-[0_30px_80px_-24px_rgb(0_0_0/0.6)]">
            <Scaled
              src={src}
              title={`${title} (mobile)`}
              w={390}
              h={844}
              phone
              className="rounded-[11%/5%]"
            />
          </div>
        </div>
      </div>
    </LiveSite>
  );
}

/** An iframe at a real device width, scaled down to fit its box. */
function Scaled({
  src,
  title,
  w,
  h,
  phone = false,
  className = "",
}: {
  src: string;
  title: string;
  w: number;
  h: number;
  phone?: boolean;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / w));
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);

  return (
    <div
      ref={box}
      style={{ aspectRatio: `${w} / ${h}` }}
      className={`relative overflow-hidden bg-white ${className}`}
    >
      {scale > 0 && (
        <iframe
          src={src}
          title={title}
          loading="lazy"
          tabIndex={phone ? -1 : 0}
          onLoad={phone ? asPhone : undefined}
          style={{
            width: w,
            height: h,
            transform: `scale(${scale})`,
            transformOrigin: "0 0",
          }}
          className="absolute top-0 left-0 block border-0 max-md:pointer-events-none"
        />
      )}
    </div>
  );
}
