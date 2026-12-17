import { notFound } from "next/navigation";
import { PROJECTS } from "@/content/projects";
import { ProjectPage, type Space } from "@/components/project/ProjectPage";

export const metadata = { robots: { index: false } };
const V = ["a", "b", "c", "d"] as const;

export function generateStaticParams() {
  return V.flatMap((v) => PROJECTS.map((p) => ({ v, slug: p.slug })));
}

export default async function Page({
  params,
}: {
  params: Promise<{ v: string; slug: string }>;
}) {
  const { v, slug } = await params;
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  if (i < 0 || !V.includes(v as Space)) notFound();
  return (
    <ProjectPage
      project={PROJECTS[i]}
      next={PROJECTS[(i + 1) % PROJECTS.length]}
      space={v as Space}
    />
  );
}
