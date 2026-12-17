"use client";

import { useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HoopsGame } from "./HoopsGame";

/**
 * "shoot hoops" in Ben's Connect line, with a hidden basketball game
 * behind it (Ben Dec 16). Desktop: resting the mouse on the word opens the
 * court; phones: a tap. Click, Enter and Space open it everywhere. A small
 * static ball after the words and a cheeky line below are the hints.
 */
export function HoopsEasterEgg({
  children = "shoot hoops",
}: {
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const hover = useRef<number | null>(null);
  // after closing, the mouse has to leave the word before hover reopens it
  const armed = useRef(true);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  // a <dialog> can't go full screen itself, so its inner panel does
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Ben Dec 16: clicking goes full screen. Browsers only allow it from a
  // click or key press, so a hover-open stays windowed until the first click
  // inside the court. Phones without element fullscreen (iPhone) just skip it.
  const wantFull = useRef(false);
  const goFull = () => {
    const d = panelRef.current;
    wantFull.current = false;
    if (!d || document.fullscreenElement || !d.requestFullscreen) return;
    d.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
  };
  const show = () => setOpen(true);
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
      armed.current = false;
      wantFull.current = false;
      if (document.fullscreenElement) void document.exitFullscreen();
      setOpen(false);
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          wantFull.current = true;
          show();
        }}
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse" || !armed.current) return;
          hover.current = window.setTimeout(show, 350);
        }}
        onPointerLeave={() => {
          if (hover.current) window.clearTimeout(hover.current);
          hover.current = null;
          armed.current = true;
        }}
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
            className="m-auto h-[min(680px,calc(100svh-24px))] w-[min(1120px,calc(100vw-24px))] max-w-none max-h-none overflow-hidden rounded-[6px] border border-hairline bg-page p-[max(16px,1.6vw)] text-ink backdrop:bg-black/60 max-sm:h-[min(540px,calc(100svh-16px))] max-sm:w-[calc(100vw-16px)]"
          >
            <div
              ref={panelRef}
              className="flex h-full flex-col bg-page [&:fullscreen]:p-[max(16px,1.6vw)]"
            >
              <div className="flex items-start justify-between gap-4 pb-2">
                <h2 className="font-headline text-[clamp(36px,4.4vw,72px)] leading-[0.85] font-extrabold uppercase">
                  Shoot around
                </h2>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-ink text-page"
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="size-4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    aria-hidden="true"
                  >
                    <path d="M3 3l10 10M13 3 3 13" />
                  </svg>
                </button>
              </div>
              <div className="min-h-0 flex-1">
                <HoopsGame />
              </div>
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
