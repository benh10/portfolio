import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeView } from "@/components/home/HomeView";

// Lab (Ben Dec 15): dark, immersive home.
export const metadata: Metadata = { robots: { index: false } };

export function generateStaticParams() {
  return ["a", "b"].map((v) => ({ v }));
}

export default async function Page(props: PageProps<"/lab/dark/[v]">) {
  const { v } = await props.params;
  if (v !== "a" && v !== "b") notFound();
  return <HomeView immersive={v} />;
}
