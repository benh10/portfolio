"use client";

import { useState } from "react";
import { ReplyArrow } from "@/components/ReplyArrow";

/**
 * The contact email as a button: clicking copies the address to the
 * clipboard (a copy icon shows on hover, a tick once copied).
 */
export function CopyEmail({ email }: { email: string }) {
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
      className="group inline-flex cursor-pointer items-center gap-[0.35em] text-copy-m font-bold underline decoration-from-font underline-offset-[0.12em] hover:decoration-transparent"
      aria-label={copied ? `${email} copied` : `Copy ${email}`}
    >
      <ReplyArrow />
      {email}
      <span
        className={`ml-[0.15em] inline-flex items-center gap-[0.3em] text-[0.7em] font-semibold no-underline transition-opacity ${
          copied
            ? "opacity-100"
            : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
        }`}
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
      <span role="status" className="sr-only">
        {copied ? "Email copied to clipboard" : ""}
      </span>
    </button>
  );
}
