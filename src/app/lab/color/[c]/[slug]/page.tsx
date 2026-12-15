import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  COLOR_OPTIONS,
  ProjectPage,
  type ColorOption,
} from "@/components/project/ProjectPage";
import { PROJECTS } from "@/content/projects";

export const metadata: Metadata = { robots: { index: false } };

export function generateStaticParams() {
  return COLOR_OPTIONS.flatMap((c) =>
    PROJECTS.map((p) => ({ c, slug: p.slug })),
  );
}

export default async function Page(props: PageProps<"/lab/color/[c]/[slug]">) {
  const { c, slug } = await props.params;
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  if (i < 0 || !COLOR_OPTIONS.includes(c as ColorOption)) notFound();
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  return (
    <ProjectPage project={PROJECTS[i]} next={next} color={c as ColorOption} />
  );
}
