import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  OPENINGS,
  ProjectPage,
  type Opening,
} from "@/components/project/ProjectPage";
import { PROJECTS } from "@/content/projects";

// Unlinked lab pages for comparing case study openings (Ben Dec 15).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export function generateStaticParams() {
  return OPENINGS.flatMap((v) => PROJECTS.map((p) => ({ v, slug: p.slug })));
}

export default async function Page(props: PageProps<"/lab/opening/[v]/[slug]">) {
  const { v, slug } = await props.params;
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  if (i < 0 || !OPENINGS.includes(v as Opening)) notFound();
  return (
    <ProjectPage
      project={PROJECTS[i]}
      next={PROJECTS[(i + 1) % PROJECTS.length]}
      opening={v as Opening}
    />
  );
}
