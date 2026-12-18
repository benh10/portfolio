"use client";

import { useId, useState } from "react";
import type { AiPrompt } from "@/content/ai-credits";

/**
 * The AI star (Ben Dec 18): a small indigo star in the corner of every AI
 * image. Hover (or tap) opens it into a one-line credit, "AI Imagery ·
 * Midjourney V9", with an Expand button; Expand opens the full Midjourney
 * prompt under the image.
 */
export function AiTag({
  credits,
  children,
  style,
}: {
  credits: AiPrompt[];
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  const [hover, setHover] = useState(false);
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const showPill = hover || open;
  const model = credits[0].model;

  return (
    <div style={style}>
      <div
        className="relative"
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setHover(false);
        }}
      >
        {children}
        <div
          className={`absolute top-[max(10px,0.8vw)] right-[max(10px,0.8vw)] z-10 flex h-[36px] items-center rounded-full transition-colors duration-150 ${showPill ? "bg-ai" : ""}`}
        >
          {showPill && (
            <>
              <span className="pr-[6px] pl-[14px] font-mono text-[11px] tracking-[0.04em] whitespace-nowrap text-white">
                AI Imagery · {model}
              </span>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen((o) => !o)}
                className="mr-[2px] h-[28px] cursor-pointer rounded-full bg-white px-[10px] font-mono text-[11px] whitespace-nowrap text-ai"
              >
                {open ? "Close ×" : "Expand ↓"}
              </button>
            </>
          )}
          <button
            type="button"
            aria-label={showPill ? "AI imagery" : "AI imagery: show the credit"}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setHover(true);
            }}
            onClick={() => setHover((h) => !h || open)}
            className="mr-[2px] ml-[2px] flex size-[32px] cursor-pointer items-center justify-center rounded-full bg-ai"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5C11.4 16.9 7.1 12.6 1.5 12 7.1 11.4 11.4 7.1 12 1.5z"
                fill="#fff"
              />
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <section
          id={panelId}
          aria-label="How this image was made"
          className="imm-px flex flex-col gap-[28px] py-[max(20px,1.8vw)]"
        >
          {credits.map((c) => (
            <div
              key={c.title}
              className="flex max-w-[60em] flex-col gap-[10px] border-l-2 border-ai pl-[18px]"
            >
              <span className="font-mono text-[11px] tracking-[0.08em] text-ink-label uppercase">
                {credits.length > 1 ? `${c.title} · ` : "Prompt · "}
                {c.model}
              </span>
              <p className="bg-ink/[0.05] px-[12px] py-[10px] font-mono text-[12px] leading-[1.55] text-ink">
                {c.prompt}
              </p>
              {c.edits && c.edits.length > 0 && (
                <div className="flex flex-col gap-[6px]">
                  <span className="font-mono text-[11px] tracking-[0.08em] text-ink-label uppercase">
                    Midjourney edits
                  </span>
                  <ol className="flex list-decimal flex-col gap-[4px] pl-[18px] font-mono text-[12px] leading-[1.5] text-ink-secondary">
                    {c.edits.map((e) => (
                      <li key={e}>{e}</li>
                    ))}
                  </ol>
                </div>
              )}
              {c.note && (
                <p className="text-[13px] leading-[1.45] text-ink-secondary">
                  After: {c.note}
                </p>
              )}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
