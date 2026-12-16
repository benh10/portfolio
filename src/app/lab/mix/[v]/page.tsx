import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeView } from "@/components/home/HomeView";

// Lab (Ben Dec 15): brand work and engineering together, no two buckets.
export const metadata: Metadata = { robots: { index: false } };

export function generateStaticParams() {
  return ["d", "e", "f"].map((v) => ({ v }));
}

export default async function Page(props: PageProps<"/lab/mix/[v]">) {
  const { v } = await props.params;
  if (v !== "d" && v !== "e" && v !== "f") notFound();
  return <HomeView mix={v} />;
}
