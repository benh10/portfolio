"use client";

import { useEffect, useRef, useState } from "react";
import {
  RADIO_MARK,
  RADIO_VIEWBOX,
} from "@/components/project/sfRadioMarkPaths";

/**
 * A real object in a photo that is also a link (Ben Dec 17: the phone in
 * the SoccerFours House Rules scene opens the playlist). No button is drawn
 * on top: on hover the object itself lifts off the ground (a clipped copy of
 * the loop, kept in time with it). A "now listening" pill at the top of the
 * scene, with a moving waveform, says what it is and links there too, so it
 * still reads as a link on touch screens (Ben Dec 17).
 *
 * The box is in percent of the full 16:9 frame. On phones the frame is
 * cropped to 4:3 around its center, so the layer that holds the box is
 * widened to the full frame there and the crop cuts it the same way.
 */
export type SceneLinkSpec = {
  href: string;
  /** Shown after the name on the pill when there are no parts. */
  title?: string;
  color?: string;
  /** What the link does, for screen readers and the tooltip. */
  label: string;
  /** The pill at the top left: a small lead-in, then the name, drawn as
   *  its brandmark when there is one (Ben Dec 17: the SoccerFours Radio
   *  mark from the playlist covers). */
  pill: { lead: string; name: string; mark?: "soccer-fours-radio" };
  /** The object's box in % of the frame: left, top, width, height. */
  box: [number, number, number, number];
  /** The object's turn in the photo, in degrees. */
  rotate: number;
  /** Corner radius of the object, in % of its width. */
  radius: number;
  /** When the loop shows different things over time (the phone cycles
   *  three playlists), where the link goes in each part: a part runs until
   *  `until` seconds into the loop. `href` and `label` above are the
   *  fallback and what a still or paused loop links to. */
  parts?: Part[];
};

type Part = {
  until: number;
  href: string;
  label: string;
  /** Shown after the name on the pill, e.g. the playlist on screen. */
  title?: string;
  /** Color of the pill's waveform while this part shows. */
  color?: string;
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
  const root = useRef<HTMLDivElement>(null);
  const [x, y, w, h] = link.box;
  const ratio = (w * 16) / (h * 9); // the box's width / height
  const main = () =>
    root.current
      ?.closest("[data-scene]")
      ?.querySelector<HTMLVideoElement>("video:not(.scene-copy)");

  // What's on screen now: follows the loop's clock (the phone cycles three
  // playlists), so the pill and both links point at the one showing.
  const at = (t: number): Part =>
    link.parts?.find((p) => t < p.until) ??
    link.parts?.[0] ?? { ...link, until: Infinity };
  const [part, setPart] = useState<Part>(() => at(0));
  useEffect(() => {
    const v = main();
    if (!v || !link.parts) return;
    const tick = () => setPart(at(v.currentTime));
    v.addEventListener("timeupdate", tick);
    return () => v.removeEventListener("timeupdate", tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Read the clock again on the click itself (timeupdate lags ~250ms).
  const aim = (e: React.SyntheticEvent<HTMLAnchorElement>) => {
    const now = at(main()?.currentTime ?? 0);
    e.currentTarget.href = now.href;
  };

  // Start the copy where the loop is, only when it's about to show.
  const sync = (e: React.SyntheticEvent<HTMLAnchorElement>) => {
    aim(e);
    const copy = lift.current;
    const loop = main();
    if (!video || !copy || !loop) return;
    if (!copy.src) copy.src = video;
    copy.currentTime = loop.currentTime;
    if (!loop.paused) copy.play().catch(() => {});
  };

  return (
    <div ref={root} className="contents">
      <a
        href={part.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={part.label}
        onPointerDown={aim}
        className="scene-pill absolute top-[4%] left-[3%] z-10 flex items-center gap-[0.7em] rounded-full py-[0.55em] pr-[1em] pl-[0.8em] text-[clamp(12px,1.15vw,18px)] leading-none whitespace-nowrap text-[#F5F0E6]"
      >
        <span
          aria-hidden
          className="scene-wave flex h-[1em] items-center gap-[0.14em]"
          style={{ color: part.color }}
        >
          {[0.55, 1, 0.7, 0.9, 0.45].map((h, i) => (
            <i
              key={i}
              style={{ height: `${h * 100}%`, animationDelay: `${-i * 0.23}s` }}
            />
          ))}
        </span>
        <span>
          <span className="opacity-70">{link.pill.lead} </span>
          {link.pill.mark === "soccer-fours-radio" ? (
            <svg
              role="img"
              aria-label={link.pill.name}
              viewBox={RADIO_VIEWBOX}
              className="inline-block h-[1.15em] w-auto align-[-0.28em]"
            >
              {RADIO_MARK.map(([fill, d]) => (
                <path key={d.slice(0, 24)} d={d} fill={fill} />
              ))}
            </svg>
          ) : (
            <span className="font-semibold">{link.pill.name}</span>
          )}
          {part.title && (
            <span className="opacity-70 max-md:hidden"> – {part.title}</span>
          )}
        </span>
        <svg
          aria-hidden
          viewBox="0 0 12 10"
          className="h-[0.75em] w-auto opacity-80"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <path d="M0 5h10M6.5 1.5 10 5l-3.5 3.5" />
        </svg>
      </a>
      <div
        className={`pointer-events-none absolute inset-y-0 ${
          cropped
            ? "max-md:left-[-16.667%] max-md:w-[133.333%] md:inset-x-0"
            : "inset-x-0"
        }`}
      >
        <a
          href={part.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={part.label}
          title={part.label}
          onPointerEnter={sync}
          onFocus={sync}
          onPointerDown={aim}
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
        </a>
      </div>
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
