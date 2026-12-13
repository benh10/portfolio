import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectPage } from "@/components/project/ProjectPage";
import { PROJECTS } from "@/content/projects";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ project: p.slug }));
}

export async function generateMetadata(
  props: PageProps<"/[project]">,
): Promise<Metadata> {
  const { project: slug } = await props.params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) return {};
  return {
    title: `${project.title} — Ben Holland`,
    description: project.summary,
  };
}

export default async function Page(props: PageProps<"/[project]">) {
  const { project: slug } = await props.params;
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  if (i < 0) notFound();
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  return <ProjectPage project={PROJECTS[i]} next={next} />;
}
