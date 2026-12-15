import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false } };

const A = "I’m Ben, a design engineer in San Francisco.";
const B = "I design and build products, from the brand to the code.";

/** Lab (Ben Dec 15): typesetting options for the bio line. */
export default function Page() {
  const row = "border-t border-ink/15 py-[72px]";
  const tag = "mb-6 block text-[13px] font-medium text-ink-secondary";
  return (
    <main className="px-(--bm-px) pb-24">
      <section className={row}>
        <span className={tag}>Now</span>
        <p className="max-w-[24em] text-(length:--bm-bio) leading-[1.3] tracking-[-0.01em]">
          {A} {B}
        </p>
      </section>
      <section className={row}>
        <span className={tag}>A · Heavier and tighter</span>
        <p className="max-w-[22em] text-(length:--bm-bio) leading-[1.18] font-medium tracking-[-0.025em] text-balance">
          {A} {B}
        </p>
      </section>
      <section className={row}>
        <span className={tag}>B · Two tone</span>
        <p className="max-w-[22em] text-(length:--bm-bio) leading-[1.18] font-medium tracking-[-0.025em] text-balance">
          {A} <span className="text-ink-secondary">{B}</span>
        </p>
      </section>
      <section className={row}>
        <span className={tag}>C · Large statement</span>
        <p className="max-w-[16em] text-[clamp(34px,4.4vw,72px)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance">
          {A} <span className="text-ink-secondary">{B}</span>
        </p>
      </section>
      <section className={row}>
        <span className={tag}>D · Display name, quiet line</span>
        <p className="max-w-[18em] font-headline text-[clamp(40px,5.2vw,88px)] leading-[0.95] font-extrabold uppercase">
          {A}
        </p>
        <p className="mt-5 max-w-[26em] text-(length:--bm-bio) leading-[1.25] tracking-[-0.015em] text-ink-secondary">
          {B}
        </p>
      </section>
    </main>
  );
}
