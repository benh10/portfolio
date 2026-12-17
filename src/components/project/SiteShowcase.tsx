"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LiveSite, asPhone, noScrollbar } from "@/components/project/LiveSite";

/**
 * The coded site itself in the case study, not a picture of it (Ben
 * Dec 16): the desktop layout large on the brand color, with the phone
 * layout overlapping its lower right corner. Both are the real site; the
 * desktop one steps through its sections on its own like the deck's snap
 * scroll (Ben Dec 16), the phone stays still. They don't take the scroll themselves, the full-screen
 * viewer is for exploring. No fake browser chrome. On phones only the
 * phone layout shows.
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
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / w));
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);

  // The frame can finish loading before React attaches onLoad.
  useEffect(() => {
    if (!scale || ready) return;
    const id = setInterval(() => {
      const d = frame.current?.contentDocument;
      if (d?.readyState === "complete" && d.body?.childElementCount) {
        setReady(true);
        clearInterval(id);
      }
    }, 300);
    return () => clearInterval(id);
  }, [scale, ready]);

  // Snap autoplay: hold on each top-level section, glide to the next,
  // back to the top after the footer. Only while on screen. Only the
  // desktop layout plays; the phone stays still on its first screen (Ben
  // Dec 16).
  useEffect(() => {
    if (phone) return;
    const el = box.current;
    const win = frame.current?.contentWindow;
    const doc = frame.current?.contentDocument;
    if (!ready || !el || !win || !doc) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const max = () => doc.documentElement.scrollHeight - h;
    const stops = () => {
      const tops = Array.from(
        doc.querySelectorAll<HTMLElement>("header, section, footer"),
      )
        .filter(
          (n) =>
            n.offsetHeight > 160 && getComputedStyle(n).position !== "fixed",
        )
        .map((n) =>
          Math.min(
            Math.round(n.getBoundingClientRect().top + win.scrollY),
            max(),
          ),
        );
      return [...new Set([0, ...tops])].sort((a, b) => a - b);
    };
    let i = 0;
    let t: ReturnType<typeof setInterval> | undefined;
    const tick = () => {
      const s = stops();
      i = (i + 1) % s.length;
      win.scrollTo({ top: s[i], behavior: i === 0 ? "instant" : "smooth" });
    };
    const io = new IntersectionObserver(
      ([e]) => {
        clearInterval(t);
        if (e.isIntersecting) t = setInterval(tick, 2400);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(t);
    };
  }, [ready, h, phone]);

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
          // A preview only: the Open full screen button is the way in, so
          // keyboards and screen readers skip the page inside.
          inert
          ref={frame}
          onLoad={(e) => {
            (phone ? asPhone : noScrollbar)(e);
            setReady(true);
          }}
          style={{
            width: w,
            height: h,
            transform: `scale(${scale})`,
            transformOrigin: "0 0",
          }}
          className="absolute top-0 left-0 block border-0"
        />
      )}
    </div>
  );
}
