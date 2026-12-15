import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PROJECTS } from "@/content/projects";
import { LAYOUTS, LabPage } from "@/components/lab/Layouts";

// Layout explorations for the case study pages (Ben Dec 15). Not linked
// from the site and not indexed.
export const metadata: Metadata = { robots: { index: false } };

export function generateStaticParams() {
  return LAYOUTS.flatMap((layout) =>
    PROJECTS.map((p) => ({ layout, project: p.slug })),
  );
}

export default async function Page(
  props: PageProps<"/lab/[layout]/[project]">,
) {
  const { layout, project: slug } = await props.params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project || !LAYOUTS.includes(layout)) notFound();
  return <LabPage layout={layout} project={project} />;
}
