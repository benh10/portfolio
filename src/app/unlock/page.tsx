import type { Metadata } from "next";
import { Suspense } from "react";
import { NdaLabel } from "@/components/NdaLabel";

export const metadata: Metadata = {
  title: "Ben Holland",
  robots: { index: false, follow: false },
};

// The NDA password page the engineering pages land on (see src/proxy.ts).
type Params = Promise<{ next?: string; wrong?: string; gate?: string }>;

export default function Unlock({ searchParams }: { searchParams: Params }) {
  return (
    <main className="grid min-h-svh place-items-center px-(--bm-tx)">
      <Suspense>
        <Gate searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Gate({ searchParams }: { searchParams: Params }) {
  const { next = "/", wrong } = await searchParams;
  // Only the NDA lock (src/nda.ts) for the engineering pages is left; the
  // site-wide gate was removed (Ben Dec 17).
  return (
    <form
      action="/api/unlock"
      method="post"
      data-gate={`nda-${wrong ? "wrong" : "view"}`}
      className="flex w-full max-w-[22rem] flex-col gap-[14px]"
    >
      <h1 className="font-headline text-[40px] leading-none font-extrabold uppercase">
        Ben Holland
      </h1>
      <NdaLabel />
      <label htmlFor="password" className="text-ink-secondary">
        Password
      </label>
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="gate" value="nda" />
      <div className="flex gap-[8px]">
        <input
          id="password"
          name="password"
          type="password"
          inputMode="text"
          autoComplete="current-password"
          autoFocus
          required
          className="min-w-0 flex-1 rounded-[8px] border border-hairline bg-transparent px-[12px] py-[10px] text-ink outline-none focus:border-ink"
        />
        <button
          type="submit"
          className="rounded-[8px] bg-ink px-[16px] py-[10px] font-medium text-page"
        >
          Enter
        </button>
      </div>
      {wrong ? (
        <p className="text-ink-secondary" role="alert">
          That password didn’t work.
        </p>
      ) : null}
    </form>
  );
}
