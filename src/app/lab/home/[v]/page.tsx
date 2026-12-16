import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeView } from "@/components/home/HomeView";

// Lab (Ben Dec 15): brand coursework vs engineering on the home page.
export const metadata: Metadata = { robots: { index: false } };

export function generateStaticParams() {
  return ["a", "b", "c"].map((v) => ({ v }));
}

export default async function Page(props: PageProps<"/lab/home/[v]">) {
  const { v } = await props.params;
  if (v !== "a" && v !== "b" && v !== "c") notFound();
  return <HomeView split={v} />;
}
