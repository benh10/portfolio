import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { TypefaceSpecimen } from "@/components/typeface/TypefaceSpecimen";

// Ben Dec 17: a small page about his Shillington display typeface (DF15),
// with the letters building from their parts. Draft: not indexed or linked
// until Ben signs off on the copy.
export const metadata: Metadata = {
  title: "Case Study typeface · Ben Holland",
  robots: { index: false },
};

export default function TypefacePage() {
  return (
    // Ben Dec 17: the page wears his deck's colors (white, black, orange)
    // in both site themes.
    <div className="tf-page min-h-dvh bg-page text-ink">
      <SiteHeader />
      <main className="px-(--bm-tx) pt-[max(28px,3.2vw)] pb-[max(48px,5vw)]">
        <TypefaceSpecimen />
      </main>
    </div>
  );
}
