import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { CropLab } from "@/components/typeface/CropLab";

export const metadata: Metadata = {
  title: "Typeface crops (lab) · Ben Holland",
  robots: { index: false },
};

export default function Page() {
  return (
    <div className="tf-page min-h-dvh bg-page text-ink">
      <SiteHeader />
      <main className="px-(--bm-tx) pb-[max(80px,8vw)] pt-[max(32px,3vw)]">
        <CropLab />
      </main>
    </div>
  );
}
