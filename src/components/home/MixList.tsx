"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { PROJECTS } from "@/content/projects";
import { ENGINEERING } from "./WorkList";

// Lab (Ben Dec 15, "don't love the coursework vs professional breakdown"):
// ways to show brand work and engineering together without two buckets.
//  d: one mixed list, a small tag on each item says what kind of work it is.
//  e: the same mixed list with All / Brand / Product chips above it.
//  f: brand work first, but the engineering shows right under the intro as
//     a compact row, so both are seen on load.
type Item = {
  key: string;
  kind: "brand" | "product";
  href?: string;
  src: string;
  alt: string;
  title: string;
  line: string;
  tag: string;
};

const brand: Item[] = PROJECTS.map((p) => ({
  key: p.slug,
  kind: "brand",
  href: `/${p.slug}`,
  src: p.cover.src,
  alt: p.cover.alt,
  title: p.title,
  line: p.blurb,
  tag: "Brand identity",
}));
const product: Item[] = ENGINEERING.map((e) => ({
  key: e.name,
  kind: "product",
  src: e.src,
  alt: `${e.name} work`,
  title: e.name,
  line: e.summary,
  tag: "Product engineering",
}));
// Brand, product, brand, product… so both kinds show in the first rows.
const mixed: Item[] = brand.flatMap((b, i) =>
  product[i] ? [b, product[i]] : [b],
);

const gridClass =
  "grid grid-cols-2 gap-x-[max(10px,1.1vw)] gap-y-[max(20px,2.4vw)] lg:grid-cols-3 group-data-[view=slides]/view:grid-cols-1 group-data-[view=slides]/view:gap-y-(--bm-gy) lg:group-data-[view=slides]/view:grid-cols-1";

export function MixList({ v }: { v: "d" | "e" | "f" }) {
  const [filter, setFilter] = useState<"all" | "brand" | "product">("all");
  if (v === "f") {
    return (
      <div className="flex flex-col gap-(--bm-gy)">
        <div
          aria-hidden
          className="-mb-[calc(var(--bm-gy)-max(16px,1.6vw))] h-10"
        />
        <ul className={gridClass}>
          {brand.map((it, i) => (
            <Card key={it.key} it={it} priority={i < 2} />
          ))}
        </ul>
        <div id="engineering" className="scroll-mt-20">
          <ul className={gridClass}>
            {product.map((it) => (
              <Card key={it.key} it={it} />
            ))}
          </ul>
        </div>
      </div>
    );
  }
  const shown =
    v === "e" && filter !== "all"
      ? mixed.filter((it) => it.kind === filter)
      : mixed;
  return (
    <div className="flex flex-col gap-[max(16px,1.6vw)]">
      {v === "d" && <div aria-hidden className="h-10" />}
      {v === "e" && (
        <div role="tablist" className="flex gap-2">
          {(
            [
              ["all", "All work"],
              ["brand", "Brand identity"],
              ["product", "Product engineering"],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              role="tab"
              aria-selected={filter === k}
              onClick={() => setFilter(k)}
              className={`rounded-full px-4 py-2 text-(length:--bm-caption) font-medium transition-colors ${
                filter === k
                  ? "bg-ink text-page"
                  : "bg-ink/5 text-ink hover:bg-ink/10"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <ul className={gridClass}>
        {shown.map((it, i) => (
          <Card key={it.key} it={it} priority={i < 2} tagged />
        ))}
      </ul>
    </div>
  );
}

function Card({
  it,
  priority = false,
  tagged = false,
}: {
  it: Item;
  priority?: boolean;
  tagged?: boolean;
}) {
  const body = (
    <>
      <span className="relative block aspect-[4/3] overflow-hidden bg-placeholder group-data-[view=slides]/view:aspect-video">
        <Image
          src={it.src}
          alt={it.alt}
          fill
          sizes="92vw"
          priority={priority}
          className="object-cover transition-opacity duration-300 group-hover:opacity-85"
        />
      </span>
      <span className="flex flex-col gap-[0.2em] text-(length:--bm-caption) leading-snug group-data-[view=slides]/view:text-(length:--bm-body)">
        <span className="font-medium">
          {it.title}
          {tagged && (
            <span className="font-normal text-ink-secondary"> · {it.tag}</span>
          )}
        </span>
        <span className="text-ink-secondary">{it.line}</span>
      </span>
    </>
  );
  return (
    <li>
      {it.href ? (
        <Link
          href={it.href}
          className="group flex flex-col gap-[max(8px,0.7vw)]"
        >
          {body}
        </Link>
      ) : (
        <div className="flex flex-col gap-[max(8px,0.7vw)]">{body}</div>
      )}
    </li>
  );
}

/** f: the engineering as a compact row right under the intro. */
export function ProductStrip() {
  return (
    <div className="flex flex-col gap-[max(10px,0.9vw)]">
      <p className="text-(length:--bm-caption) text-ink-secondary">
        Before design, I built products at
      </p>
      <ul className="grid grid-cols-3 gap-[max(10px,1.1vw)] md:max-w-[50%]">
        {product.map((it) => (
          <li key={it.key}>
            <a href="#engineering" className="group flex flex-col gap-2">
              <span className="relative block aspect-video overflow-hidden bg-placeholder">
                <Image
                  src={it.src}
                  alt={it.alt}
                  fill
                  sizes="20vw"
                  className="object-cover transition-opacity duration-300 group-hover:opacity-85"
                />
              </span>
              <span className="text-(length:--bm-caption) font-medium">
                {it.title}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
