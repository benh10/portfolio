import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectPage } from "@/components/project/ProjectPage";
import { PROJECTS, type Img, type ProjectSlide } from "@/content/projects";

// Lab (Ben Dec 15): quieter first image options. Not linked, not indexed.
export const metadata: Metadata = { robots: { index: false } };

const DETAIL: Record<string, [number, number]> = {
  "soccer-fours": [1360, 765],
  keen: [1360, 765],
  "spil-expo": [1440, 810],
  "positive-space": [1536, 864],
};
const CONCEPT: Record<string, string> = {
  "soccer-fours": "soccer-fours/concept-photo",
  keen: "keen/first-concept",
  "spil-expo": "spil-expo/concept-tape",
  "positive-space": "positive-space/first-concept",
};

export function generateStaticParams() {
  return ["a", "b", "c"].flatMap((v) =>
    PROJECTS.map((p) => ({ v, slug: p.slug })),
  );
}

export default async function Page(props: PageProps<"/lab/first/[v]/[slug]">) {
  const { v, slug } = await props.params;
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  if (i < 0 || !["a", "b", "c"].includes(v)) notFound();
  const project = PROJECTS[i];
  const concept = project.slides.find(
    (s): s is Extract<ProjectSlide, { kind: "concept" }> =>
      s.kind === "concept",
  );
  const alt = concept ? `${concept.name}: the concept` : project.title;
  const opening: Img | "logo" =
    v === "a"
      ? { src: `/work/${CONCEPT[slug]}.webp`, w: 3200, h: 1800, alt }
      : v === "b"
        ? {
            src: `/work/${slug}/first-detail.webp`,
            w: DETAIL[slug][0],
            h: DETAIL[slug][1],
            alt,
          }
        : "logo";
  return (
    <ProjectPage
      project={project}
      next={PROJECTS[(i + 1) % PROJECTS.length]}
      opening={opening}
    />
  );
}
