"use client";

import { useEffect, useRef, useState } from "react";
import { assetSrc } from "@/content/assets";

/**
 * The Soccer Fours stories slide, animated like the deck (Figma set
 * 7226:13564): a ribbon of Instagram stories flows from the right into a
 * phone in the middle and out to the left, while the phone plays each
 * story with live progress bars. Laid out on the deck's 1920 x 1080 grid
 * in percentages. Pauses offscreen; reduced motion shows one still frame.
 */
const STORIES = Array.from(
  { length: 7 },
  (_, i) => assetSrc(`soccer-fours/stories/story${i + 1}`),
);
const FILL = 1100; // ms the progress bar takes to fill
const MOVE = 600; // ms the ribbon takes to move one card
const W = 1920;
const H = 1080;

// Deck geometry (px on the 1920 x 1080 slide).
const CARD = { w: 225, h: 400, y: 340, r: 18 };
const SCREEN = { x: 765, y: 118, w: 390, h: 845, r: 55 };
const BODY = { x: 757, y: 110, w: 406, h: 861, r: 63 };
const PITCH = 265;
const FIRST = 359.5; // center offset of the cards next to the phone

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

function slotBox(s: number) {
  if (s === 0) return SCREEN;
  const cx = 960 + Math.sign(s) * (FIRST + (Math.abs(s) - 1) * PITCH);
  return { x: cx - CARD.w / 2, y: CARD.y, w: CARD.w, h: CARD.h, r: CARD.r };
}

const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

export function StoriesRibbon({ alt }: { alt: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const [playing, setPlaying] = useState(false);
  // Motion allowed: start dimmed (Ben Dec 16); reduced motion keeps the
  // undimmed still.
  const [canMove, setCanMove] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const raf = requestAnimationFrame(() => setCanMove(true));
    const io = new IntersectionObserver(([e]) => setPlaying(e.isIntersecting), {
      threshold: 0.3,
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setN((v) => v + 1), FILL + MOVE);
    return () => clearInterval(t);
  }, [playing]);

  const current = ((n % 7) + 7) % 7;
  const ks = Array.from({ length: 11 }, (_, i) => n - 5 + i);

  return (
    <div
      ref={box}
      role="img"
      aria-label={alt}
      className="relative aspect-video overflow-hidden"
      style={{ backgroundColor: "#2f4bff" }}
    >
      {/* Phone body under everything. */}
      <div
        className="absolute bg-[#111] ring-1 ring-white/15"
        style={{
          left: pct(BODY.x, W),
          top: pct(BODY.y, H),
          width: pct(BODY.w, W),
          height: pct(BODY.h, H),
          borderRadius: `${(BODY.r / BODY.w) * 100}% / ${(BODY.r / BODY.h) * 100}%`,
        }}
      />
      {ks.map((k) => {
        const b = slotBox(k - n);
        return (
          <img
            key={k}
            src={STORIES[((k % 7) + 7) % 7]}
            alt=""
            draggable={false}
            className="absolute object-cover"
            style={{
              left: pct(b.x, W),
              top: pct(b.y, H),
              width: pct(b.w, W),
              height: pct(b.h, H),
              borderRadius: `${(b.r / b.w) * 100}% / ${(b.r / b.h) * 100}%`,
              // The cards outside the phone are dimmed (40% black; Ben Dec 16: a bit less dim)
              // so the featured story leads, from the first frame when
              // motion is allowed; the reduced-motion still stays undimmed.
              filter: canMove && k !== n ? "brightness(0.6)" : "none",
              transition: playing
                ? `left ${MOVE}ms ${EASE}, top ${MOVE}ms ${EASE}, width ${MOVE}ms ${EASE}, height ${MOVE}ms ${EASE}, border-radius ${MOVE}ms ${EASE}, filter 1100ms ease`
                : "none",
            }}
          />
        );
      })}
      {/* Story UI, fixed on the phone screen. */}
      <div
        className="pointer-events-none absolute overflow-hidden"
        style={{
          left: pct(SCREEN.x, W),
          top: pct(SCREEN.y, H),
          width: pct(SCREEN.w, W),
          height: pct(SCREEN.h, H),
          borderRadius: `${(SCREEN.r / SCREEN.w) * 100}% / ${(SCREEN.r / SCREEN.h) * 100}%`,
          containerType: "inline-size",
        }}
      >
        <div className="absolute inset-x-0 top-0 h-[13%] bg-gradient-to-b from-black/45 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[24%] bg-gradient-to-t from-black/55 to-transparent" />
        <div className="absolute top-[3.3%] right-[7.7%] left-[7.7%] flex gap-[0.8%]">
          {STORIES.map((_, i) => (
            <div
              key={i}
              className="h-[0.51cqw] min-h-px flex-1 overflow-hidden rounded-full bg-white/35"
            >
              <div
                key={i === current ? n : `s${i}`}
                className="h-full origin-left bg-white"
                style={
                  i < current
                    ? { width: "100%" }
                    : i === current && playing
                      ? {
                          width: "100%",
                          animation: `bh-fill ${FILL}ms linear ${MOVE}ms both`,
                        }
                      : { width: i === current ? "100%" : "0%" }
                }
              />
            </div>
          ))}
        </div>
        <div className="absolute top-[4.85%] left-[7.7%] flex items-center gap-[1.6cqw]">
          <img
            src={assetSrc("soccer-fours/stories/avatar")}
            alt=""
            className="size-[7.9cqw] rounded-full"
          />
          <span className="text-[3.1cqw] font-semibold text-white">
            soccerfours
          </span>
        </div>
        <div className="absolute right-[4%] bottom-[3.2%] left-[3.3%] flex items-center gap-[3cqw]">
          <div className="flex h-[8.5cqw] flex-1 items-center rounded-full border border-white/60 px-[3.6cqw] text-[2.8cqw] text-white">
            Send message
          </div>
          <svg
            viewBox="0 0 24 24"
            className="size-[4.6cqw]"
            fill="none"
            stroke="white"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
          </svg>
          <svg
            viewBox="0 0 24 24"
            className="size-[4.6cqw]"
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 3 3 10l7 3 3 7z" />
          </svg>
        </div>
      </div>
    </div>
  );
}
