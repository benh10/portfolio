"use client";

import { useEffect, useRef, useState } from "react";

/**
 * True once the element is well inside the viewport, and it stays true.
 * Ben Dec 17: examples build one at a time as you scroll to each one,
 * not all together, and only once.
 */
export function useScrollBuild<T extends Element>() {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      // start once it is a fifth of the way up from the bottom edge
      { threshold: 0.5, rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  return [ref, seen] as const;
}
