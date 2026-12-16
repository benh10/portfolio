import type { Metadata } from "next";
import { HomeView } from "@/components/home/HomeView";

// Lab (Ben Dec 15): project names on the home page set like the deck.
export const metadata: Metadata = { robots: { index: false } };

export default function Page() {
  return <HomeView deckType />;
}
