"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

type Mode = "mobile" | "desktop";

/** Logical viewport of each mode. The frame is scaled down to fit, never up. */
const VIEWPORT: Record<Mode, { w: number; h: number }> = {
  mobile: { w: 390, h: 844 },
  desktop: { w: 1440, h: 900 },
};

/** A finger-sized dot, like a simulator's touch cursor. */
const TOUCH_CURSOR = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="16" cy="16" r="13" fill="rgba(18,18,18,0.28)" stroke="rgba(255,255,255,0.9)" stroke-width="2"/></svg>',
)}") 16 16, pointer`;

/**
 * Makes a same-origin site in a phone frame feel like a phone: no
 * scrollbar (it still scrolls) and a touch-dot cursor over the screen.
 */
/** Hides the scrollbar of a same-origin framed site (it still scrolls). */
export function noScrollbar(e: React.SyntheticEvent<HTMLIFrameElement>) {
  try {
    const doc = e.currentTarget.contentDocument;
    if (!doc || doc.getElementById("no-scrollbar")) return;
    const style = doc.createElement("style");
    style.id = "no-scrollbar";
    style.textContent =
      "html,body{scrollbar-width:none}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none}";
    doc.head.appendChild(style);
  } catch {
    // Cross-origin site: leave it as it is.
  }
}

export function asPhone(e: React.SyntheticEvent<HTMLIFrameElement>) {
  try {
    const doc = e.currentTarget.contentDocument;
    if (!doc || doc.getElementById("phone-preview")) return;
    const style = doc.createElement("style");
    style.id = "phone-preview";
    style.textContent = `html,body{scrollbar-width:none}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none}*,*::before,*::after{cursor:${TOUCH_CURSOR}!important}`;
    doc.head.appendChild(style);
  } catch {
    // Cross-origin site: leave it as it is.
  }
}

/**
 * Wraps the case study's website image: hovering it (always shown on touch
 * screens) brings up a "View live site" button, and clicking the image or
 * the button opens a full-screen viewer of the coded site where you can
 * switch between the mobile and desktop layouts (Ben Dec 15: the inline
 * phone frame went; the live site hangs off the existing image).
 */
export function LiveSite({
  src,
  title,
  children,
  inline = false,
}: {
  src: string;
  title: string;
  children: React.ReactNode;
  /** The children are live and clickable themselves (the inline site
   *  showcase): only a small round button opens the full-screen viewer. */
  inline?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("desktop");
  /** Opened on a phone: the site takes the whole screen, mobile only. */
  const [small, setSmall] = useState(false);

  const show = () => {
    const isPhone = matchMedia("(max-width: 767px)").matches;
    setSmall(isPhone);
    setMode(window.innerWidth < 900 ? "mobile" : "desktop");
    setOpen(true);
    dialog.current?.showModal();
    // Phones: also hide the browser's own bars where the browser allows
    // it (Android Chrome; iPhone Safari ignores it and keeps h-dvh).
    if (isPhone) dialog.current?.requestFullscreen?.().catch(() => {});
  };
  const close = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    dialog.current?.close();
  };
  const other: Mode = mode === "mobile" ? "desktop" : "mobile";

  // Keep the page behind the viewer from scrolling while it's open.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [open]);

  return (
    <div className="group relative">
      {inline ? (
        <InlineShell title={title} onOpen={show}>
          {children}
        </InlineShell>
      ) : (
        <button
          type="button"
          onClick={show}
          data-track="Live site expand"
          data-track-site={title}
          aria-label={`View live site: ${title}`}
          className="block w-full cursor-pointer"
        >
          {children}
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-ink/0 transition-colors duration-300 group-hover:bg-ink/25">
            <span className="inline-flex items-center gap-[0.5em] rounded-full bg-page px-[1.2em] py-[0.7em] text-[14px] font-medium tracking-[0.02em] text-ink opacity-0 shadow-[0_8px_24px_-8px_rgb(0_0_0/0.4)] transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100">
              View live site
              <ExpandIcon />
            </span>
          </span>
        </button>
      )}

      <dialog
        ref={dialog}
        aria-label={title}
        onClose={() => setOpen(false)}
        className="m-0 h-dvh max-h-none w-dvw max-w-none bg-page p-0 text-ink backdrop:bg-ink/60"
      >
        {open && small && (
          /* On a phone (Ben Dec 16): the real mobile site fills the
             screen, no frame and no desktop switch; close sits at the
             bottom, in thumb reach. */
          <div className="relative h-full">
            <iframe
              src={src}
              title={`${title} (mobile)`}
              onLoad={noScrollbar}
              className="absolute inset-0 block size-full border-0 bg-white"
            />
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              title="Close"
              className={`absolute bottom-[max(16px,env(safe-area-inset-bottom))] left-1/2 z-10 -translate-x-1/2 ${ROUND}`}
            >
              <CloseIcon />
            </button>
          </div>
        )}
        {open && !small && (
          <div className="flex h-full flex-col">
            {/* Two round buttons centered above the site: switch between
                the mobile and desktop layouts, and close (Ben Dec 15). */}
            <div className="flex items-center justify-center gap-3 pt-[clamp(16px,2vw,32px)]">
              <button
                type="button"
                onClick={() => setMode(other)}
                data-track="Live site mode"
                data-track-mode={other}
                aria-label={`Show the ${other} layout`}
                title={`Show the ${other} layout`}
                className={ROUND}
              >
                {other === "mobile" ? <PhoneIcon /> : <DesktopIcon />}
              </button>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                title="Close"
                className={ROUND}
              >
                <CloseIcon />
              </button>
            </div>
            <Stage src={src} title={title} mode={mode} />
          </div>
        )}
      </dialog>
    </div>
  );
}

/** Fits the chosen viewport into the space left under the toolbar. */
function Stage({
  src,
  title,
  mode,
}: {
  src: string;
  title: string;
  mode: Mode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [space, setSpace] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) =>
      setSpace({ w: e.contentRect.width, h: e.contentRect.height }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const vp = VIEWPORT[mode];
  const phone = mode === "mobile";
  const bezel = phone ? 20 : 0;
  const bar = 0; // Ben Dec 16: no fake browser bar.
  const scale = space.w
    ? Math.min(1, space.w / (vp.w + bezel), space.h / (vp.h + bezel + bar))
    : 0;

  return (
    <div
      ref={box}
      className="relative min-h-0 flex-1 p-[clamp(16px,2.5vw,48px)]"
    >
      <div className="absolute inset-[clamp(16px,2.5vw,48px)] flex items-center justify-center">
        <div
          style={{
            width: (vp.w + bezel) * scale,
            height: (vp.h + bezel + bar) * scale,
            visibility: scale ? "visible" : "hidden",
          }}
        >
          <div
            style={{
              width: vp.w + bezel,
              height: vp.h + bezel + bar,
              transform: `scale(${scale})`,
              transformOrigin: "0 0",
            }}
            className={
              phone
                ? "overflow-hidden rounded-[54px] border-[10px] border-ink bg-ink shadow-[0_24px_64px_-24px_rgb(0_0_0/0.45)]"
                : "overflow-hidden rounded-[12px] bg-white shadow-[0_24px_64px_-24px_rgb(0_0_0/0.35)]"
            }
          >
            <iframe
              key={mode}
              src={src}
              title={`${title} (${mode})`}
              onLoad={phone ? asPhone : noScrollbar}
              style={{ width: vp.w, height: vp.h }}
              className={`block bg-white ${phone ? "rounded-[44px]" : ""}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

const ROUND =
  "flex size-14 cursor-pointer items-center justify-center rounded-full bg-ink text-page shadow-[0_8px_24px_-8px_rgb(0_0_0/0.4)] transition-opacity hover:opacity-80";

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
    >
      <rect x="7" y="3" width="10" height="18" rx="2.5" />
      <path d="M11 18h2" strokeLinecap="round" />
    </svg>
  );
}

function DesktopIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4.5" width="18" height="12" rx="1.5" />
      <path d="M9 20h6M12 16.5V20" strokeLinecap="round" />
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-[1.1em]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M9.5 2.5h4v4M13.5 2.5 8 8M6.5 13.5h-4v-4M2.5 13.5 8 8" />
    </svg>
  );
}

/**
 * The inline showcase is a picture you can't scroll (Ben Dec 16: people
 * scrolling the page got stuck in the framed site). Scrolling over it
 * scrolls the page and calls out the full-screen button with a hint; a
 * click anywhere opens the viewer.
 */
function InlineShell({
  title,
  onOpen,
  children,
}: {
  title: string;
  onOpen: () => void;
  children: React.ReactNode;
}) {
  const [hint, setHint] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const nudge = () => {
    setHint(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setHint(false), 2200);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <>
      <div
        onWheel={nudge}
        onTouchMove={nudge}
        onClick={onOpen}
        className="cursor-pointer [&_iframe]:pointer-events-none"
      >
        {children}
      </div>
      {/* The hint sits in the middle, where the eye is while scrolling. */}
      <span
        aria-hidden
        className={`pointer-events-none absolute top-1/2 left-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-[0.6em] rounded-full bg-page px-[1.2em] py-[0.75em] text-[15px] font-medium tracking-[0.02em] whitespace-nowrap text-ink shadow-[0_12px_32px_-10px_rgb(0_0_0/0.5)] transition-[opacity,translate] duration-300 ${hint ? "-translate-y-1/2 opacity-100" : "-translate-y-[40%] opacity-0"}`}
      >
        <ExpandIcon />
        Open full screen to explore
      </span>
      <button
        type="button"
        onClick={onOpen}
        data-track="Live site expand"
        data-track-site={title}
        aria-label={`Open full screen: ${title}`}
        title="Open full screen"
        className={`absolute top-[max(12px,1.2vw)] right-[max(12px,1.2vw)] z-10 transition-transform duration-300 ${hint ? "scale-110" : ""} ${ROUND}`}
      >
        <ExpandIcon />
      </button>
    </>
  );
}
