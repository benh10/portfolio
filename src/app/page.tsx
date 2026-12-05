import { SlideFooter } from "@/components/SlideFooter";

// Slides in the Figma V5 layout. Update as sections are built.
const SLIDE_TOTAL = 24;

export default function Home() {
  return (
    <main>
      <section className="flex min-h-svh flex-col px-slide-x py-slide-y">
        <h1 className="my-auto -ml-[0.036em] font-headline text-display-2xl font-extrabold uppercase">
          Ben
          <br />
          Holland
        </h1>
        <SlideFooter label="Design Engineer" slide={1} total={SLIDE_TOTAL} />
      </section>
    </main>
  );
}
