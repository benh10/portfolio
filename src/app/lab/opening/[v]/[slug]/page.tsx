import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ProjectPage,
  type OpeningType,
} from "@/components/project/ProjectPage";
import { PROJECTS } from "@/content/projects";

export const metadata: Metadata = { robots: { index: false } };

const TYPES: OpeningType[] = ["a", "b", "c"];

export function generateStaticParams() {
  return TYPES.flatMap((v) => PROJECTS.map((p) => ({ v, slug: p.slug })));
}

export default async function Page(
  props: PageProps<"/lab/opening/[v]/[slug]">,
) {
  const { v, slug } = await props.params;
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  if (i < 0 || !TYPES.includes(v as OpeningType)) notFound();
  return (
    <ProjectPage
      project={PROJECTS[i]}
      next={PROJECTS[(i + 1) % PROJECTS.length]}
      type={v as OpeningType}
    />
  );
}
