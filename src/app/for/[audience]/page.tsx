import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeView } from "@/components/home/HomeView";
import { AUDIENCES } from "@/content/audiences";

// Tailored home pages: /for/brand etc. (see src/content/audiences.ts).
export function generateStaticParams() {
  return AUDIENCES.map((a) => ({ audience: a.slug }));
}

// Same title as home; kept out of search results.
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default async function Page(props: PageProps<"/for/[audience]">) {
  const { audience: slug } = await props.params;
  const audience = AUDIENCES.find((a) => a.slug === slug);
  if (!audience) notFound();
  return <HomeView audience={audience} />;
}
