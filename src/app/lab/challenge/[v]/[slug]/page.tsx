import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectPage } from "@/components/project/ProjectPage";
import { PROJECTS } from "@/content/projects";

/** Challenge-slide intro options for Ben (Dec 16). Not linked. */
export const metadata: Metadata = {
  title: "Challenge intro options",
  robots: { index: false },
};

export function generateStaticParams() {
  return ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k"].flatMap((v) =>
    PROJECTS.map((p) => ({ v, slug: p.slug })),
  );
}

export default async function Page({
  params,
}: {
  params: Promise<{ v: string; slug: string }>;
}) {
  const { v, slug } = await params;
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  if (
    i < 0 ||
    !["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k"].includes(v)
  )
    notFound();
  return (
    <ProjectPage
      project={PROJECTS[i]}
      next={PROJECTS[(i + 1) % PROJECTS.length]}
      opening={
        v as "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k"
      }
    />
  );
}
