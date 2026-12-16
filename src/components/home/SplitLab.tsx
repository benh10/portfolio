"use client";

import Image from "next/image";
import { useState } from "react";

/**
 * Lab (Ben Dec 15): ways to make the two kinds of work (Shillington brand
 * coursework, professional engineering) easy to tell apart and find.
 */

/** A: two doors under the intro, one per kind of work. */
export function Doors() {
  const doors = [
    {
      href: "#brand",
      title: "Brand design",
      line: "4 case studies from my Shillington coursework",
      src: "/work/soccer-fours/07-brand-world.webp",
    },
    {
      href: "#engineering",
      title: "Engineering",
      line: "Products I built at Roblox, Meta and Oculus",
      src: "/work/engineering/roblox.webp",
    },
  ];
  return (
    <div className="load-in grid gap-(--bm-gap) md:grid-cols-2">
      {doors.map((d) => (
        <a
          key={d.href}
          href={d.href}
          className="group flex items-center gap-[max(14px,1.4vw)] rounded-[6px] bg-ink/[0.05] p-[max(12px,1.1vw)] transition-colors hover:bg-ink/[0.08]"
        >
          <span className="relative aspect-[4/3] w-[28%] shrink-0 overflow-hidden rounded-[3px]">
            <Image
              src={d.src}
              alt=""
              fill
              sizes="20vw"
              className="object-cover"
            />
          </span>
          <span className="flex flex-col gap-[0.3em]">
            <span className="font-headline text-[clamp(28px,2.8vw,52px)] leading-none font-extrabold">
              {d.title}
            </span>
            <span className="text-(length:--bm-body) text-ink-secondary">
              {d.line}
            </span>
          </span>
          <span className="ml-auto pr-[0.4em] text-[clamp(20px,1.6vw,28px)] transition-transform group-hover:translate-y-[3px]">
            ↓
          </span>
        </a>
      ))}
    </div>
  );
}

/** B: large tabs; one kind of work shows at a time. */
export function Tabs({
  brand,
  engineering,
}: {
  brand: React.ReactNode;
  engineering: React.ReactNode;
}) {
  const [tab, setTab] = useState<"brand" | "engineering">("brand");
  const tabs = [
    { id: "brand", label: "Brand design", count: "Shillington coursework" },
    { id: "engineering", label: "Engineering", count: "Roblox, Meta, Oculus" },
  ] as const;
  return (
    <div className="flex flex-col gap-(--bm-gy)">
      <div
        role="tablist"
        className="flex flex-wrap gap-x-[max(20px,3vw)] gap-y-3 border-b pr-[110px] border-ink/10 pb-[max(12px,1.2vw)]"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`flex flex-col items-start gap-[0.3em] text-left transition-colors ${tab === t.id ? "text-ink" : "text-ink/30 hover:text-ink/60"}`}
          >
            <span className="font-headline text-[clamp(32px,3.4vw,64px)] leading-none font-extrabold">
              {t.label}
            </span>
            <span className="text-(length:--bm-caption)">{t.count}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel">{tab === "brand" ? brand : engineering}</div>
    </div>
  );
}
