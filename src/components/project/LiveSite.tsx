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
function asPhone(e: React.SyntheticEvent<HTMLIFrameElement>) {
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
}: {
  src: string;
  title: string;
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("desktop");

  const show = () => {
    setMode(window.innerWidth < 900 ? "mobile" : "desktop");
    setOpen(true);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();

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

      <dialog
        ref={dialog}
        aria-label={title}
        onClose={() => setOpen(false)}
        className="m-0 h-dvh max-h-none w-dvw max-w-none bg-page p-0 text-ink backdrop:bg-ink/60"
      >
        {open && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-hairline px-slide-x py-3">
              <span className="hidden truncate font-mono text-tag uppercase text-ink-label sm:block">
                {title}
              </span>
              <div
                role="radiogroup"
                aria-label="View as"
                className="flex rounded-full border border-hairline p-1"
              >
                {(["mobile", "desktop"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={mode === m}
                    onClick={() => setMode(m)}
                    data-track="Live site mode"
                    data-track-mode={m}
                    className={`cursor-pointer rounded-full px-4 py-2 font-mono text-tag uppercase transition-colors ${
                      mode === m
                        ? "bg-ink text-page"
                        : "text-ink-label hover:text-ink"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-5">
                <a
                  href={src}
                  target="_blank"
                  rel="noreferrer"
                  className="hidden font-mono text-tag uppercase text-ink-label transition-colors hover:text-ink sm:inline"
                >
                  New tab
                </a>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="cursor-pointer p-1 text-ink-label transition-colors hover:text-ink"
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="size-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M3 3l10 10M13 3 3 13" />
                  </svg>
                </button>
              </div>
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
  const bar = phone ? 0 : 36;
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
                : "overflow-hidden rounded-[12px] border border-hairline bg-white shadow-[0_24px_64px_-24px_rgb(0_0_0/0.35)]"
            }
          >
            {!phone && (
              <div
                className="flex h-[36px] items-center gap-2 border-b border-hairline bg-page px-4"
                aria-hidden="true"
              >
                <span className="size-3 rounded-full bg-ink/15" />
                <span className="size-3 rounded-full bg-ink/15" />
                <span className="size-3 rounded-full bg-ink/15" />
              </div>
            )}
            <iframe
              key={mode}
              src={src}
              title={`${title} (${mode})`}
              onLoad={phone ? asPhone : undefined}
              style={{ width: vp.w, height: vp.h }}
              className={`block bg-white ${phone ? "rounded-[44px]" : ""}`}
            />
          </div>
        </div>
      </div>
    </div>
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
