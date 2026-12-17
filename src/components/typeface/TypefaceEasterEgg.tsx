"use client";

import { useRouter } from "next/navigation";
import { PeekTrigger } from "../PeekTrigger";
import { TF_ACCENT as ACCENT, TypeWord } from "./TypeWord";

/**
 * "mid-century houses" in Ben's Connect line, with his Shillington display
 * typeface behind it (Ben Dec 17). Underlined; hover or a first tap shows a
 * preview where HOUSE builds from the typeface's parts; clicking it (or a
 * second tap) opens /typeface.
 */
export function TypefaceEasterEgg({
  children = "mid\u2011century houses",
}: {
  children?: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <PeekTrigger
      color={ACCENT}
      track="Typeface"
      label="See the typeface"
      onExpand={() => router.push("/typeface")}
      preview={(round) => (
        <span className="flex size-full items-center px-[12%]">
          <TypeWord key={round} word="HOUSE" />
        </span>
      )}
    >
      {children}
    </PeekTrigger>
  );
}
