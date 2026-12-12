import Link from "next/link";
import { IndexIcon } from "@/components/IndexIcon";

/** Wordmark (home) and menu icon (the index), in brand black. */
export function SiteHeader() {
  return (
    <header className="flex items-center justify-between px-slide-x pt-slide-y pb-[max(24px,calc(48*var(--px)))] text-ink">
      <Link
        href="/"
        className="-ml-[0.036em] font-headline text-wordmark font-extrabold uppercase transition-opacity hover:opacity-60"
        aria-label="Ben Holland, home"
      >
        Ben Holland
      </Link>
      <Link href="/#index" className="-m-2 flex p-2 transition-opacity hover:opacity-60" aria-label="Index of work">
        <IndexIcon />
      </Link>
    </header>
  );
}
