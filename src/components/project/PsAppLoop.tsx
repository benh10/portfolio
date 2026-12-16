"use client";

import { useEffect, useRef, useState } from "react";
import { assetSrc } from "@/content/assets";

/**
 * The Positive Space app slide, animated like the deck (Figma set
 * 7251:15420): four phones of the booking flow on plum; the active phone
 * lifts, a tap dot presses its next button, and the next phone takes over.
 * Loops while in view; reduced motion shows the still slide.
 */
const W = 1920;
const H = 1080;
// Exported phones (2x, shadow baked in as alpha, transparent so overlapping phones show whole): image size and where the
// phone body sits inside it, at 1x.
const PHONES = [
  {
    x: 136,
    src: assetSrc("positive-space/app-phone-1"),
    w: 460,
    h: 861.5,
    ox: 50.5,
    oy: 30.5,
  },
  {
    x: 566,
    src: assetSrc("positive-space/app-phone-2"),
    w: 514.5,
    h: 916,
    ox: 78,
    oy: 46.5,
  },
  {
    x: 996,
    src: assetSrc("positive-space/app-phone-3"),
    w: 514.5,
    h: 916,
    ox: 78,
    oy: 46.5,
  },
  {
    x: 1426,
    src: assetSrc("positive-space/app-phone-4"),
    w: 514.5,
    h: 916,
    ox: 78,
    oy: 46.5,
  },
];
const TOP = 160;
const LIFT = 16;
// Where each phone's next button is pressed (centers); the last has none.
const TAPS = [
  { x: 315, y: 852 },
  { x: 745, y: 448 },
  { x: 1294, y: 851 },
];
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

export function PsAppLoop({ alt }: { alt: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [tap, setTap] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, f: () => void) => timers.push(setTimeout(f, ms));
    const clear = () => timers.splice(0).forEach(clearTimeout);
    // Deck timings: hold 0.8s, tap shows 0.15s and holds 0.22s, the next
    // phone takes over in 0.3s; the last phone holds 1.4s, then loops.
    const step = (i: number) => {
      setActive(i);
      setTap(false);
      if (i === 3) {
        at(1400, () => step(0));
        return;
      }
      at(800, () => setTap(true));
      at(800 + 150 + 220, () => step(i + 1));
    };
    let playing = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !playing) {
          playing = true;
          step(0);
        } else if (!e.isIntersecting && playing) {
          playing = false;
          clear();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clear();
    };
  }, []);

  const t = TAPS[active];

  return (
    <div
      ref={box}
      role="img"
      aria-label={alt}
      className="relative aspect-video overflow-hidden"
      style={{ backgroundColor: "#4a0b3f" }}
    >
      {PHONES.map((p, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={p.src}
          src={p.src}
          alt=""
          draggable={false}
          className="absolute transition-transform duration-300 ease-[cubic-bezier(0.65,0,0.35,1)]"
          style={{
            left: pct(p.x - p.ox, W),
            top: pct(TOP - p.oy, H),
            width: pct(p.w, W),
            transform:
              i === active ? `translateY(-${(LIFT / p.h) * 100}%)` : "none",
          }}
        />
      ))}
      {t && (
        <span
          aria-hidden="true"
          className="absolute rounded-full bg-white transition-[opacity,transform] duration-150"
          style={{
            left: pct(t.x - 20, W),
            top: pct(t.y - 20, H),
            width: pct(40, W),
            aspectRatio: "1",
            opacity: tap ? 0.9 : 0,
            transform: tap ? "scale(1)" : "scale(1.2)",
          }}
        />
      )}
    </div>
  );
}
