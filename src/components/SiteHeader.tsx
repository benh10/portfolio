"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { HOME_KEY } from "@/components/home/HomeMemory";
import { BriefTracker } from "@/components/project/BriefTracker";

const NAV = [
  { label: "Work", hash: "#work" },
  { label: "About", hash: "#about" },
  { label: "Contact", hash: "#contact" },
];

/**
 * Beaumont-style header: the name on the left (back to whichever home page
 * this visitor came in on), Work / About / Contact on the right. On the home
 * page it scrolls away with the page.
 *
 * With `chapters` (case studies) it carries the section tracker between the
 * name and the nav (under them on phones) and stays pinned to the top.
 */
export function SiteHeader({ chapters }: { chapters?: string[] }) {
  const home = useSyncExternalStore(noop, savedHome, () => "/");
  return (
    <>
      <header
        className={`flex flex-wrap items-baseline justify-between gap-x-6 gap-y-4 px-(--bm-px) pt-[max(20px,2.4vw)] pb-[max(16px,1.6vw)] text-ink ${
          chapters ? "sticky top-0 z-30 bg-page" : ""
        }`}
      >
        <Link
          href={home}
          className="font-headline text-(length:--bm-name) leading-none font-extrabold uppercase transition-opacity hover:opacity-60"
          aria-label="Ben Holland, home"
        >
          Ben Holland
        </Link>
        {chapters && (
          <BriefTracker
            chapters={chapters}
            className="order-last basis-full md:basis-0 md:order-none md:mx-[2vw] md:w-auto md:max-w-[40vw]"
          />
        )}
        <nav aria-label="Site">
          <ul className="flex gap-[max(16px,2vw)] text-[14px] font-medium tracking-[0.04em]">
            {NAV.map((n) => (
              <li key={n.label}>
                <Link
                  href={`${home}${n.hash}`}
                  className="transition-opacity hover:opacity-60"
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
    </>
  );
}

const noop = () => () => {};
function savedHome() {
  try {
    return sessionStorage.getItem(HOME_KEY) || "/";
  } catch {
    return "/";
  }
}
