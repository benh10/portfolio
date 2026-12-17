"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HoopsGame } from "./HoopsGame";
import { prefetchHoops } from "./prefetch";

/**
 * "shoot hoops" in Ben's Connect line, with a hidden basketball game
 * behind it (Ben Dec 16). A click or tap opens the court full screen (Ben
 * Dec 17). The small ball after the words, which hops on hover, is the hint.
 */
export function HoopsEasterEgg({
  children = "shoot hoops",
}: {
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  // a <dialog> can't go full screen itself, so its inner panel does
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Ben Dec 17: a click opens the court over the whole window and asks the
  // browser for true full screen too (iPhone has no element full screen, so
  // there it simply fills the window).
  const wantFull = useRef(false);
  const goFull = () => {
    const d = panelRef.current;
    wantFull.current = false;
    if (!d || document.fullscreenElement || !d.requestFullscreen) return;
    d.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
  };
  const show = () => setOpen(true);
  // warm the court once the page is idle (code + models), and the sky loop
  // too as soon as someone reaches for the words
  useEffect(() => {
    const idle =
      window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 2500));
    const id = idle(() => prefetchHoops(false));
    return () => (window.cancelIdleCallback ?? clearTimeout)(id as number);
  }, []);
  const close = () => dialogRef.current?.close();

  // The dialog lives in <body> (the word sits inside a <p>) and only exists
  // while the court is open.
  const mountDialog = useCallback((d: HTMLDialogElement | null) => {
    dialogRef.current = d;
    if (!d) return;
    if (!d.open) d.showModal();
    if (wantFull.current) goFull();
    else wantFull.current = true;
    const onClose = () => {
      wantFull.current = false;
      if (document.fullscreenElement) void document.exitFullscreen();
      setOpen(false);
    };
    d.addEventListener("close", onClose);
    // Ben, Dec 17: Esc must clearly take you back. In full screen the
    // browser spends the first Esc leaving full screen, so leaving full
    // screen closes the court too: one press and you're back on the page.
    let wasFull = false;
    const onFull = () => {
      if (document.fullscreenElement) wasFull = true;
      else if (wasFull && d.open) d.close();
    };
    document.addEventListener("fullscreenchange", onFull);
    return () => {
      d.removeEventListener("close", onClose);
      document.removeEventListener("fullscreenchange", onFull);
    };
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          wantFull.current = true;
          show();
        }}
        onPointerEnter={() => prefetchHoops()}
        onFocus={() => prefetchHoops()}
        onTouchStart={() => prefetchHoops()}
        data-track="Easter egg"
        data-track-link="Hoops"
        aria-haspopup="dialog"
        className="group inline cursor-pointer text-ink underline decoration-[#ef6a2a] decoration-dotted decoration-[0.08em] underline-offset-[0.14em] hover:decoration-solid"
      >
        {children}
        <BallGlyph />
      </button>
      {open &&
        createPortal(
          <dialog
            ref={mountDialog}
            aria-label="Shoot around"
            onPointerDown={() => {
              if (wantFull.current) goFull();
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) close();
            }}
            className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-0 bg-black p-0 text-white backdrop:bg-black"
          >
            <div ref={panelRef} className="size-full bg-black">
              <HoopsGame onClose={close} />
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}

/** The hint: a tiny ball tucked after the word, at text size. */
function BallGlyph() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="ml-[0.06em] inline-block size-[0.5em] -translate-y-[0.5em] align-baseline transition-transform group-hover:-translate-y-[0.65em] group-hover:rotate-45 motion-reduce:transition-none"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="9.5" fill="#ef6a2a" />
      <g fill="none" stroke="#1a1410" strokeWidth="1.1">
        <path d="M0.5 10h19M10 0.5v19" />
        <path d="M3.3 3.3c3 3 3 10.4 0 13.4M16.7 3.3c-3 3-3 10.4 0 13.4" />
      </g>
    </svg>
  );
}
