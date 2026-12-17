"use client";

import { useEffect, useRef } from "react";

/**
 * A silent looping video that starts itself, except under reduced motion,
 * where it stays on its poster frame (Ben Dec 16).
 */
export function LoopVideo(props: React.ComponentProps<"video">) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().catch(() => {});
  }, []);
  return <video ref={ref} muted loop playsInline preload="auto" {...props} />;
}
