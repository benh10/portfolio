"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A real object in a photo that is also a link (Ben Dec 17: the phone in
 * the SoccerFours House Rules scene opens the playlist). No button is drawn
 * on top: on hover the object itself is picked up (a clipped copy of the
 * loop, kept in time with it): it rises, turns square to you and grows,
 * while rings in the playing cover's color pulse out from under it like
 * sound from a speaker (Ben Dec 17: no pill, animate the phone).
 *
 * The box is in percent of the full 16:9 frame. On phones the frame is
 * cropped to 4:3 around its center, so the layer that holds the box is
 * widened to the full frame there and the crop cuts it the same way.
 */
export type SceneLinkSpec = {
  href: string;
  /** Color of the ripples while it's lifted, when there are no parts. */
  color?: string;
  /** What the link does, for screen readers and the tooltip. */
  label: string;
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
  /** Color of the ripples while this part shows (the cover's color). */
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
  // playlists), so the link and the ripples follow the one showing.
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

  // Start the copy where the loop is, only when it's about to show. A copy
  // that hasn't loaded yet takes the loop's time once it knows its length,
  // and keeps matching it while it shows, so the covers never disagree.
  const sync = (e: React.SyntheticEvent<HTMLAnchorElement>) => {
    aim(e);
    const copy = lift.current;
    const loop = main();
    if (!video || !copy || !loop) return;
    const match = () => {
      if (Math.abs(copy.currentTime - loop.currentTime) > 0.25)
        copy.currentTime = loop.currentTime;
      if (!loop.paused) copy.play().catch(() => {});
    };
    if (!copy.src) {
      copy.src = video;
      copy.addEventListener("loadedmetadata", match, { once: true });
    } else if (copy.readyState >= 1) match();
    loop.addEventListener("timeupdate", match);
    const stop = () => loop.removeEventListener("timeupdate", match);
    e.currentTarget.addEventListener("pointerleave", stop, { once: true });
    e.currentTarget.addEventListener("blur", stop, { once: true });
  };

  return (
    <div ref={root} className="contents">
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
            // Lifted, it turns square to the viewer.
            ["--scene-unturn" as string]: `${-link.rotate}deg`,
          }}
        >
          {/* Rings pulsing out from under the phone while it's lifted. */}
          <span aria-hidden className="scene-rings absolute inset-0">
            {[0, 1, 2].map((i) => (
              <i
                key={i}
                style={{
                  borderColor: part.color,
                  borderRadius: `${link.radius}% / ${link.radius * ratio}%`,
                  animationDelay: `${i * 0.5}s`,
                }}
              />
            ))}
          </span>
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
