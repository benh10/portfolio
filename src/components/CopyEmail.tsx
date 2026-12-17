"use client";

import { useState } from "react";
import { ReplyArrow } from "@/components/ReplyArrow";

/**
 * The contact email as a button: clicking copies the address to the
 * clipboard (a copy icon shows on hover, a tick once copied).
 */
export function CopyEmail({
  email,
  arrow = true,
  label,
}: {
  email: string;
  /** Text to show instead of the address (it is still what gets copied). */
  label?: string;
  /** The long reply arrow before the address. */
  arrow?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      data-track="Contact click"
      data-track-link="Email copy"
      className="group inline-flex cursor-pointer items-center gap-[0.35em] font-semibold underline decoration-from-font underline-offset-[0.12em] hover:decoration-transparent"
      // The name starts with the visible word ("Email"), so voice control
      // users can say what they see.
      aria-label={
        label
          ? `${label}: ${copied ? `${email} copied` : `copy ${email}`}`
          : copied
            ? `${email} copied`
            : `Copy ${email}`
      }
    >
      {arrow && <ReplyArrow />}
      {label ?? email}
      <span
        className="ml-[0.15em] inline-flex items-center gap-[0.3em] text-[0.7em] font-semibold no-underline"
        aria-hidden="true"
      >
        {copied ? (
          <>
            <svg
              viewBox="0 0 24 24"
              className="size-[1.1em]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            Copied
          </>
        ) : (
          <svg
            viewBox="0 0 24 24"
            className="size-[1.1em]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="8.5" y="8.5" width="12" height="12" rx="2" />
            <path d="M15.5 8.5V5.5a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3" />
          </svg>
        )}
      </span>
      {/* Phones: a small toast at the bottom of the screen instead of the inline tick. */}
      <span
        className={`pointer-events-none fixed bottom-[max(24px,env(safe-area-inset-bottom))] left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[15px] font-semibold whitespace-nowrap text-page no-underline shadow-lg transition-[opacity,translate] duration-200 sm:hidden ${
          copied ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
        Copied to clipboard
      </span>
      <span role="status" className="sr-only">
        {copied ? "Email copied to clipboard" : ""}
      </span>
    </button>
  );
}
