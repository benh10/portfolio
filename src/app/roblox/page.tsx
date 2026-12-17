import type { Metadata } from "next";
import { EngineeringPage } from "@/components/engineering/EngineeringPage";
import { engCompany } from "@/content/engineering";

const company = engCompany("roblox")!;

export const metadata: Metadata = {
  title: `${company.name} — Ben Holland`,
  robots: { index: false },
};

export default function Page() {
  return <EngineeringPage company={company} />;
}
