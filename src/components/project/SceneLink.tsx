"use client";

import { useRef } from "react";

/**
 * A real object in a photo that is also a link (Ben Dec 17: the phone in
 * the SoccerFours House Rules scene opens the playlist). No button is drawn
 * on top: on hover the object itself lifts off the ground (a clipped copy of
 * the loop, kept in time with it), and a small leaning-bar sticker beside it
 * says what it does, so it still reads as a link on touch screens.
 *
 * The box is in percent of the full 16:9 frame. On phones the frame is
 * cropped to 4:3 around its center, so the layer that holds the box is
 * widened to the full frame there and the crop cuts it the same way.
 */
export type SceneLinkSpec = {
  href: string;
  /** What the link does, for screen readers and the tooltip. */
  label: string;
  /** The words on the sticker. */
  sticker: string;
  /** The object's box in % of the frame: left, top, width, height. */
  box: [number, number, number, number];
  /** The object's turn in the photo, in degrees. */
  rotate: number;
  /** Corner radius of the object, in % of its width. */
  radius: number;
};

export function SceneLink({
  link,
  video,
  poster,
  cropped,
}: {
  link: SceneLinkSpec;
  /** The loop playing under the link, if any, so the lifted copy moves too. */
  video?: string;
  poster: string;
  cropped: boolean;
}) {
  const lift = useRef<HTMLVideoElement>(null);
  const [x, y, w, h] = link.box;
  const ratio = (w * 16) / (h * 9); // the box's width / height

  // Start the copy where the loop is, only when it's about to show.
  const sync = (e: React.SyntheticEvent<HTMLElement>) => {
    const copy = lift.current;
    const main = e.currentTarget
      .closest("[data-scene]")
      ?.querySelector<HTMLVideoElement>("video:not(.scene-copy)");
    if (!copy || !main) return;
    if (!copy.src) copy.src = video!;
    copy.currentTime = main.currentTime;
    if (!main.paused) copy.play().catch(() => {});
  };

  return (
    <div
      className={`pointer-events-none absolute inset-y-0 ${
        cropped
          ? "max-md:left-[-16.667%] max-md:w-[133.333%] md:inset-x-0"
          : "inset-x-0"
      }`}
    >
      <a
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={link.label}
        title={link.label}
        onPointerEnter={video ? sync : undefined}
        onFocus={video ? sync : undefined}
        className="scene-link pointer-events-auto absolute block"
        style={{
          left: `${x}%`,
          top: `${y}%`,
          width: `${w}%`,
          height: `${h}%`,
          transform: `rotate(${link.rotate}deg)`,
        }}
      >
        {/* The lifted copy: the whole frame, turned back square and moved so
            the object sits exactly over itself, clipped to the object. */}
        <span
          aria-hidden
          className="scene-lift absolute inset-0 overflow-hidden"
          style={{
            borderRadius: `${link.radius}% / ${link.radius * ratio}%`,
          }}
        >
          {video ? (
            <video
              ref={lift}
              muted
              loop
              playsInline
              preload="none"
              poster={poster}
              className="scene-copy absolute max-w-none"
              style={frame(x, y, w, h, link.rotate)}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={poster}
              alt=""
              className="absolute max-w-none"
              style={frame(x, y, w, h, link.rotate)}
            />
          )}
        </span>
        {/* The sticker: a SoccerFours leaning bar with a drawn arrow, stuck
            on the turf by the object's bottom corner. */}
        <span
          aria-hidden
          className="scene-sticker absolute top-[97%] left-[52%] flex items-center gap-[0.45em] bg-[#0D0D0D] px-[0.55em] py-[0.32em] font-headline text-[clamp(9px,1.05vw,17px)] leading-none font-extrabold tracking-[0.04em] whitespace-nowrap text-[#F5F0E6] uppercase"
        >
          {link.sticker}
          <svg
            viewBox="0 0 12 10"
            className="h-[0.8em] w-auto"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M0 5h10M6.5 1.5 10 5l-3.5 3.5" />
          </svg>
        </span>
      </a>
    </div>
  );
}

/** Places the whole frame inside the turned box so it lines up with itself. */
function frame(
  x: number,
  y: number,
  w: number,
  h: number,
  rotate: number,
): React.CSSProperties {
  return {
    width: `${10000 / w}%`,
    height: `${10000 / h}%`,
    left: `${(-x * 100) / w}%`,
    top: `${(-y * 100) / h}%`,
    objectFit: "cover",
    transformOrigin: `${x + w / 2}% ${y + h / 2}%`,
    transform: `rotate(${-rotate}deg)`,
  };
}
