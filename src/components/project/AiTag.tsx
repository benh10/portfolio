"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { AiPrompt } from "@/content/ai-credits";

const STAR =
  "M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5C11.4 16.9 7.1 12.6 1.5 12 7.1 11.4 11.4 7.1 12 1.5z";

function Star({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d={STAR} fill="currentColor" />
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
    </svg>
  );
}

const LABEL =
  "font-mono text-[11px] tracking-[0.08em] text-ink-label uppercase";

/**
 * The AI star (Ben Dec 18): a small indigo star in the corner of every AI
 * image (Ben Dec 18: translucent white, smaller on phones). Hover (or tap) opens it into a one-line credit, "AI Imagery ·
 * Midjourney V9", with an Expand button. Expand opens a modal with the
 * image, the full Midjourney prompt and its version notes.
 */
export function AiTag({
  credits,
  image,
  children,
  style,
}: {
  credits: AiPrompt[];
  /** The still shown beside the prompt in the modal. */
  image: { src: string; alt: string };
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  const [hover, setHover] = useState(false);
  const [open, setOpen] = useState(false);
  // Plays the close animation before the dialog goes (Ben Dec 18: smoother
  // on phones).
  const [closing, setClosing] = useState(false);
  const close = () => {
    if (closing) return;
    setClosing(true);
    setTimeout(() => {
      setOpen(false);
      setClosing(false);
    }, 240);
  };
  // Ben Dec 18: full strength for a moment as the image scrolls in, then
  // settle to a subtle star.
  const [fresh, setFresh] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });
  const model = credits[0].model;

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    // Keep the page behind still while the modal is open (iOS scrolls it).
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  // A modal left open makes the rest of the page inert, and Next keeps a
  // visited case study in the DOM (hidden) after navigating away, so close
  // it whenever this page is hidden or unmounted.
  useEffect(() => {
    const d = dialog.current;
    return () => d?.close();
  }, []);

  // Phones (Ben Dec 18): the sheet follows a finger pulled down from the
  // header, or from the content when it is scrolled to the top, and
  // closes past a distance or on a quick flick; otherwise it springs back.
  useEffect(() => {
    const d = dialog.current;
    if (!open || !d || !window.matchMedia("(max-width: 767px)").matches) return;
    let startY = 0;
    let startT = 0;
    let dy = 0;
    let armed = false;
    let dragging = false;
    const onStart = (e: TouchEvent) => {
      const s = scroller.current;
      const inScroller = s?.contains(e.target as Node);
      armed = !inScroller || (s?.scrollTop ?? 0) <= 0;
      dragging = false;
      dy = 0;
      startY = e.touches[0].clientY;
      startT = performance.now();
    };
    const onMove = (e: TouchEvent) => {
      if (!armed) return;
      const delta = e.touches[0].clientY - startY;
      if (!dragging) {
        if (delta < 6) {
          // Pulling up scrolls the content as usual.
          if (delta < -6) armed = false;
          return;
        }
        dragging = true;
        d.style.transition = "none";
      }
      e.preventDefault();
      dy = Math.max(0, delta);
      d.style.transform = `translateY(${dy}px)`;
    };
    const onEnd = () => {
      if (!dragging) return;
      dragging = false;
      const speed = dy / Math.max(1, performance.now() - startT);
      if (dy > 110 || (dy > 30 && speed > 0.6)) {
        // The close animation runs on from where the finger let go.
        d.style.transition = "";
        closeRef.current();
      } else {
        d.style.transition = "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)";
        d.style.transform = "";
      }
    };
    d.addEventListener("touchstart", onStart, { passive: true });
    d.addEventListener("touchmove", onMove, { passive: false });
    d.addEventListener("touchend", onEnd);
    d.addEventListener("touchcancel", onEnd);
    return () => {
      d.removeEventListener("touchstart", onStart);
      d.removeEventListener("touchmove", onMove);
      d.removeEventListener("touchend", onEnd);
      d.removeEventListener("touchcancel", onEnd);
      d.style.transform = "";
      d.style.transition = "";
    };
  }, [open]);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer);
        if (entry.isIntersecting) {
          setFresh(true);
          timer = setTimeout(() => setFresh(false), 1200);
        } else setFresh(false);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, []);

  return (
    <div style={style}>
      <div
        ref={frame}
        className="relative"
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setHover(false);
        }}
      >
        {children}
        {/* One button (Ben Dec 18: no second layer of buttons): hover
            opens the star into the credit, a click or tap opens the modal. */}
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`Contains AI-generated media (${model}): how it was made`}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setHover(true);
          }}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          onClick={() => setOpen(true)}
          className={`absolute bottom-[6px] left-[6px] z-10 flex h-[28px] cursor-pointer items-center rounded-full transition-[opacity,background-color,color] duration-500 md:bottom-[max(8px,0.6vw)] md:left-[max(8px,0.6vw)] md:h-[36px] ${hover ? "bg-white/75 text-[#121212] opacity-100 backdrop-blur-md" : `text-white ${fresh ? "opacity-100" : "opacity-45"}`}`}
        >
          {/* No circle behind the star (Ben Dec 18); on hover the star turns
              into the expand icon and the credit opens beside it. */}
          <span
            className={`pointer-events-none flex size-[28px] items-center justify-center md:size-[36px] [&_svg]:size-[16px] md:[&_svg]:size-[22px] ${hover ? "" : "drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]"}`}
          >
            {hover ? <ExpandIcon /> : <Star />}
          </span>
          {hover && (
            <span className="pr-[12px] pl-[1px] font-mono text-[10px] tracking-[0.04em] whitespace-nowrap md:pr-[14px] md:text-[11px]">
              {/* Ben Dec 18: "Contains AI-generated media" (the model is in the modal). */}
              Contains AI-generated media
            </span>
          )}
        </button>
      </div>

      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          // A click on the backdrop (the dialog box itself) closes it.
          if (e.target === e.currentTarget) close();
        }}
        aria-label="How this image was made"
        className={`ai-modal mx-0 mt-auto mb-0 h-[92dvh] max-h-none w-full max-w-none overflow-hidden rounded-t-[16px] bg-page p-0 text-ink backdrop:bg-black/70 backdrop:backdrop-blur-[6px] md:m-auto md:h-[min(88vh,900px)] md:w-[min(92vw,1240px)] md:rounded-[10px] ${closing ? "is-closing" : ""}`}
      >
        {open && (
          <div className="flex h-full flex-col md:flex-row">
            {/* Desktop: the image in its own column. */}
            <div className="hidden items-center justify-center bg-ink/[0.06] p-[28px] md:flex md:w-[46%]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.src}
                alt={image.alt}
                className="max-h-full w-auto max-w-full object-contain"
              />
            </div>
            <div className="flex min-h-0 flex-1 flex-col">
              <header className="relative flex shrink-0 items-center justify-between gap-[12px] border-b border-hairline pt-[20px] pr-[16px] pb-[12px] pl-[16px] md:py-[14px] md:pr-[20px] md:pl-[28px]">
                {/* Phones: a grab bar, like a sheet. */}
                <span
                  aria-hidden
                  className="absolute top-[6px] left-1/2 h-[4px] w-[36px] -translate-x-1/2 rounded-full bg-ink/20 md:hidden"
                />
                {/* Ben Dec 18: the label in the minor (label) type. */}
                <span className={`flex items-center gap-[8px] ${LABEL}`}>
                  <span className="flex size-[22px] items-center justify-center rounded-full bg-ai text-white md:size-[24px]">
                    <Star size={11} />
                  </span>
                  Contains AI-generated media
                </span>
                {/* Ben Dec 18: a bigger close icon, no text, no ring. Phones have
                    none: the sheet closes by swiping down (or the backdrop). */}
                <button
                  type="button"
                  aria-label="Close"
                  onClick={close}
                  className="hidden size-[44px] cursor-pointer items-center justify-center rounded-full text-ink outline-none md:flex hover:bg-ink/[0.08] focus-visible:bg-ink/[0.12]"
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </header>
              <div
                // Focus lands here on open, not on the close button.
                ref={scroller}
                autoFocus
                tabIndex={-1}
                className="flex flex-1 flex-col gap-[24px] overflow-y-auto overscroll-contain px-[16px] pt-[16px] pb-[max(24px,env(safe-area-inset-bottom))] outline-none md:gap-[36px] md:px-[28px] md:py-[22px]"
              >
                {/* Phones: the image scrolls with the prompt. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.src}
                  alt={image.alt}
                  className="block max-h-[34vh] w-full rounded-[6px] bg-ink/[0.06] object-contain md:hidden"
                />
                {/* Ben Dec 18: a note on top of every prompt, linking to the
                    AI statement. */}
                <p className="rounded-[4px] border border-ai/40 bg-ai/[0.08] px-[12px] py-[10px] text-[14px] leading-[1.45]">
                  <Link
                    href="/ai"
                    onClick={() => setOpen(false)}
                    className="font-medium underline decoration-ai underline-offset-[3px]"
                  >
                    Read more about how I use AI →
                  </Link>
                </p>
                {credits.length === 1 ? (
                  <Credit credit={credits[0]} />
                ) : (
                  // Several prompts (Ben Dec 18): each one collapsed to its
                  // title; open one to read it.
                  <div className="-mt-[14px] flex flex-col">
                    {credits.map((c) => (
                      <details
                        key={c.title}
                        className="group border-b border-hairline"
                      >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-[12px] py-[14px] [&::-webkit-details-marker]:hidden">
                          <span className="text-[16px] leading-tight font-medium">
                            {c.title}
                            <span className="ml-[8px] font-mono text-[11px] font-normal text-ink-label">
                              {c.model}
                            </span>
                          </span>
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            className="shrink-0 text-ink-secondary transition-transform group-open:rotate-180"
                          >
                            <path d="M6 9l6 6 6-6" />
                          </svg>
                        </summary>
                        <div className="pb-[22px]">
                          <Credit credit={c} />
                        </div>
                      </details>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}

function Credit({ credit }: { credit: AiPrompt }) {
  // Ben Dec 18: the versions come first, then the full prompt.
  return (
    <section className="flex flex-col gap-[14px]">
      <div className="flex flex-col gap-[10px]">
        <span className={LABEL}>Versions</span>
        <ol className="flex flex-col">
          {credit.versions.map((v, i) => {
            const last = i === credit.versions.length - 1;
            return (
              <li key={i} className="relative flex gap-[12px] pb-[14px]">
                {!last && (
                  <span
                    aria-hidden
                    className="absolute top-[22px] bottom-0 left-[11px] w-px bg-hairline"
                  />
                )}
                <span
                  className={`flex size-[23px] shrink-0 items-center justify-center rounded-full font-mono text-[10px] ${last ? "bg-ai text-white" : "border border-hairline bg-page text-ink-secondary"}`}
                >
                  v{i + 1}
                </span>
                <div className="flex min-w-0 flex-col gap-[4px] pt-[2px]">
                  <p className="text-[14px] leading-[1.35]">
                    {v.what}
                    <span className="text-ink-label"> · {v.tool}</span>
                  </p>
                  {v.prompt && (
                    <p className="font-mono text-[11.5px] leading-[1.5] text-ink-secondary">
                      “{v.prompt}”
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="flex flex-col gap-[8px]">
        <span className={LABEL}>Prompt · {credit.model}</span>
        <p className="rounded-[4px] bg-ink/[0.05] px-[12px] py-[10px] font-mono text-[12px] leading-[1.55]">
          {credit.prompt}
        </p>
      </div>
    </section>
  );
}
