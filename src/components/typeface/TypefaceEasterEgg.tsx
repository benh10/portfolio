"use client";

import { useRouter } from "next/navigation";
import { PeekTrigger } from "../PeekTrigger";
import { layout } from "./glyphs";
import { TF_ACCENT as ACCENT, TF_YELLOW, TypeWord } from "./TypeWord";

const WORDS = ["CASE", "STUDY"];
const SPAN = Math.max(...WORDS.map((w) => layout(w).width));

/**
 * "mid-century houses" in Ben's Connect line, with his Shillington display
 * typeface behind it (Ben Dec 17). Underlined; hover or a first tap shows a
 * preview where CASE STUDY builds from the typeface's parts; clicking it (or a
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
        // Ben Dec 17: CASE / STUDY, built line by line
        <span
          className="flex size-full flex-col justify-center gap-[6%] px-[16%] text-[#111]"
          style={{ background: TF_YELLOW }}
        >
          {WORDS.map((w, i) => (
            <TypeWord
              key={`${w}-${round}`}
              word={w}
              span={SPAN}
              delay={WORDS.slice(0, i).reduce(
                (t, x) => t + x.length * 90 + 200,
                0,
              )}
            />
          ))}
        </span>
      )}
    >
      {children}
    </PeekTrigger>
  );
}
