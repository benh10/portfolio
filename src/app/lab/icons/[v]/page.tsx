import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeView } from "@/components/home/HomeView";
import type { IconPlace } from "@/components/home/WorkView";

export const metadata: Metadata = { robots: { index: false } };

const PLACES: IconPlace[] = ["a", "b", "c"];

export function generateStaticParams() {
  return PLACES.map((v) => ({ v }));
}

export default async function Page(props: PageProps<"/lab/icons/[v]">) {
  const { v } = await props.params;
  if (!PLACES.includes(v as IconPlace)) notFound();
  return <HomeView iconPlace={v as IconPlace} />;
}
