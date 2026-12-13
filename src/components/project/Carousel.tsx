"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Img } from "@/content/projects";

/**
 * A row of images that starts at the content column's left edge and runs
 * off the right edge of the screen (after Collins' case studies). Every
 * card is the same height and keeps its image's own ratio, so nothing is
 * cropped. Scroll or swipe sideways, or use the arrows.
 */
export function Carousel({ images, label }: { images: Img[]; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft < 4,
      end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  // Step to the next card whose left edge is past the current position.
  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const lefts = Array.from(el.children).map(
      (c) => (c as HTMLElement).offsetLeft - pad,
    );
    const now = el.scrollLeft;
    const target =
      dir === 1
        ? lefts.find((l) => l > now + 4)
        : [...lefts].reverse().find((l) => l < now - 4);
    el.scrollTo({
      left: target ?? (dir === 1 ? el.scrollWidth : 0),
      behavior: "smooth",
    });
  };

  return (
    <>
      <MobileGallery images={images} label={label} />
      <div
        className="flex flex-col gap-gutter max-md:hidden"
        role="group"
        aria-roledescription="carousel"
        aria-label={label}
      >
        <div
          ref={track}
          className="flex snap-x snap-mandatory gap-gutter overflow-x-auto overscroll-x-contain scroll-pl-slide-x px-slide-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          tabIndex={0}
        >
          {images.map((image) => (
            <div
              key={image.src}
              className="relative h-(--carousel-h) shrink-0 snap-start overflow-hidden rounded-[8px] bg-placeholder"
              style={{ aspectRatio: `${image.w} / ${image.h}` }}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(min-width: 1100px) 900px, 90vw"
                className="object-contain"
              />
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-2 px-slide-x">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => step(dir)}
              disabled={dir === -1 ? edges.start : edges.end}
              aria-label={dir === -1 ? "Previous" : "Next"}
              className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-hairline text-ink transition-opacity hover:opacity-60 disabled:cursor-default disabled:opacity-25"
            >
              <svg
                viewBox="0 0 16 16"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d={dir === -1 ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"} />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

/**
 * Phones: the carousel folds into a card that shows the first images
 * stacked (the last one cut off) with "Explore the gallery", which opens
 * every image full screen in a scrolling list.
 */
function MobileGallery({ images, label }: { images: Img[]; label: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [open]);

  const show = () => {
    setOpen(true);
    dialog.current?.showModal();
  };

  return (
    <div className="px-slide-x md:hidden">
      <button
        type="button"
        onClick={show}
        data-track="Gallery open"
        data-track-gallery={label}
        className="block w-full cursor-pointer rounded-[24px] bg-white p-3 text-left shadow-[0_12px_32px_-12px_rgb(0_0_0/0.25)]"
        aria-label={`Explore the gallery: ${label}`}
      >
        <span className="relative block max-h-[min(130vw,560px)] overflow-hidden">
          <span className="flex flex-col gap-3">
            {images.slice(0, 2).map((image) => (
              <span
                key={image.src}
                className="relative block w-full overflow-hidden rounded-[14px] bg-placeholder"
                style={{ aspectRatio: `${image.w} / ${image.h}` }}
              >
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="90vw"
                  className="object-contain"
                />
              </span>
            ))}
          </span>
        </span>
        <span className="flex items-center justify-between px-2 pt-4 pb-1 text-body">
          Explore the gallery
          <svg
            viewBox="0 0 16 16"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M9.5 2.5h4v4M6.5 13.5h-4v-4" />
          </svg>
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-label={label}
        onClose={() => setOpen(false)}
        className="m-0 h-dvh max-h-none w-dvw max-w-none bg-page p-0 text-ink backdrop:bg-ink/60"
      >
        {open && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-hairline px-slide-x py-3">
              <span className="truncate font-mono text-tag uppercase text-ink-label">
                {label}
              </span>
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                aria-label="Close"
                className="cursor-pointer p-1 text-ink"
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
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-slide-x py-4">
              {images.map((image) => (
                <div
                  key={image.src}
                  className="relative w-full shrink-0 overflow-hidden rounded-[14px] bg-placeholder"
                  style={{ aspectRatio: `${image.w} / ${image.h}` }}
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="100vw"
                    className="object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
