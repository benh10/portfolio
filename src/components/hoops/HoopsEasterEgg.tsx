"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { PeekTrigger } from "../PeekTrigger";
import { prefetchHoops } from "./prefetch";

// The court and three.js load only once someone opens it, not with the page.
const HoopsGame = dynamic(
  () => import("./HoopsGame").then((m) => m.HoopsGame),
  { ssr: false },
);

/**
 * "shoot hoops" in Ben's Connect line, with a hidden basketball game
 * behind it (Ben Dec 16). A click or tap opens the court full screen (Ben
 * Dec 17). Ben Dec 17: just an underline; hover or a first tap previews
 * the court, clicking it (or a second tap) opens the game.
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
      <PeekTrigger
        color="#ef6a2a"
        track="Hoops"
        label="Shoot around 🏀"
        onExpand={() => {
          wantFull.current = true;
          show();
        }}
        // Ben Dec 17: an HD still from the game, hoop and court in view
        preview={() => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/hoops/peek.webp"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 size-full object-cover"
          />
        )}
      >
        {children}
      </PeekTrigger>
      {open &&
        createPortal(
          <dialog
            ref={mountDialog}
            aria-label="Shoot around 🏀"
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
