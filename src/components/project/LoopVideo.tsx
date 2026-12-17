"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A silent looping video that starts itself, except under reduced motion,
 * where it stays on its poster frame (Ben Dec 16).
 *
 * No skipping (Ben Dec 17): it only starts once the browser says it can play
 * through without stalling, and only while it is on screen, so a reader sees
 * it from its first frame instead of joining mid-loop. Off screen it pauses.
 *
 * Speed: the video file only starts downloading when it comes near the
 * screen (preload "none" until then), and a local poster is served through
 * the image optimizer at 1920 wide (AVIF/WebP) instead of the full master.
 *
 * `loader` (Ben Dec 17, engineering pages): until the video plays, a very
 * faint bar slides along its bottom edge so the still reads as "loading", not
 * as the finished picture. It needs a wrapper, so `wrapClassName` styles that.
 */
/** A local poster image through the image optimizer (AVIF/WebP, 1920w). */
export function posterUrl(src: string | undefined) {
  if (!src || !src.startsWith("/") || src.startsWith("/_next/")) return src;
  return `/_next/image?url=${encodeURIComponent(src)}&w=1920&q=90`;
}

export function LoopVideo({
  loader = false,
  wrapClassName = "",
  poster,
  ...props
}: React.ComponentProps<"video"> & {
  loader?: boolean;
  wrapClassName?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let visible = false;
    let ready = v.readyState >= 4; // HAVE_ENOUGH_DATA
    let started = false;
    const sync = () => {
      if (visible && ready) {
        if (!started) {
          started = true;
          v.currentTime = 0;
        }
        v.play().catch(() => {});
      } else if (!visible && !v.paused) {
        v.pause();
      }
    };
    const onReady = () => {
      ready = true;
      sync();
    };
    const onPlaying = () => setPlaying(true);
    const onWaiting = () => setPlaying(false);
    v.addEventListener("canplaythrough", onReady);
    v.addEventListener("playing", onPlaying);
    v.addEventListener("waiting", onWaiting);
    // Some browsers (iOS Safari) hold back canplaythrough until play() is
    // called, so fall back to playing once enough is buffered to start.
    const fallback = window.setTimeout(() => {
      if (!ready && v.readyState >= 3) onReady();
    }, 2500);

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        sync();
      },
      { threshold: 0.25 },
    );
    io.observe(v);
    // Start downloading about a screen before it scrolls into view.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        v.preload = "auto";
        if (v.readyState === 0) v.load();
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(v);
    return () => {
      io.disconnect();
      near.disconnect();
      window.clearTimeout(fallback);
      v.removeEventListener("canplaythrough", onReady);
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("waiting", onWaiting);
    };
  }, []);

  const video = (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      poster={posterUrl(poster)}
      {...props}
    />
  );
  if (!loader) return video;
  return (
    <div className={`relative ${wrapClassName}`}>
      {video}
      <span
        aria-hidden="true"
        className={`video-loading pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden transition-opacity duration-500 ${
          playing ? "opacity-0" : "opacity-100"
        }`}
      />
    </div>
  );
}
