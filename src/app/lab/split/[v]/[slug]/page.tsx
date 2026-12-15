import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ProjectPage,
  SPLIT_OPTIONS,
  type SplitOption,
} from "@/components/project/ProjectPage";
import { PROJECTS } from "@/content/projects";

export const metadata: Metadata = { robots: { index: false } };

export function generateStaticParams() {
  return SPLIT_OPTIONS.flatMap((v) =>
    PROJECTS.map((p) => ({ v, slug: p.slug })),
  );
}

export default async function Page(props: PageProps<"/lab/split/[v]/[slug]">) {
  const { v, slug } = await props.params;
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  if (i < 0 || !SPLIT_OPTIONS.includes(v as SplitOption)) notFound();
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  return (
    <ProjectPage project={PROJECTS[i]} next={next} split={v as SplitOption} />
  );
}
