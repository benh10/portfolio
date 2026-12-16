import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectPage } from "@/components/project/ProjectPage";
import { PROJECTS } from "@/content/projects";

// Lab (Ben Dec 15): the deck's typesetting on case studies.
export const metadata: Metadata = { robots: { index: false } };

export function generateStaticParams() {
  return ["a", "b"].flatMap((v) =>
    PROJECTS.map((p) => ({ v, project: p.slug })),
  );
}

export default async function Page(
  props: PageProps<"/lab/type/[v]/[project]">,
) {
  const { v, project: slug } = await props.params;
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  if ((v !== "a" && v !== "b") || i < 0) notFound();
  return (
    <ProjectPage
      project={PROJECTS[i]}
      next={PROJECTS[(i + 1) % PROJECTS.length]}
      type={v}
    />
  );
}
