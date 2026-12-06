import { Deck, type Slide } from "@/components/Deck";
import { AboutSlide } from "@/components/slides/AboutSlide";
import { ContactSlide } from "@/components/slides/ContactSlide";
import { IndexSlide } from "@/components/slides/IndexSlide";

// Slides in the Figma V5 order. Add project slides here as they're built.
const slides: Slide[] = [
  { id: "about", label: "About", content: <AboutSlide /> },
  { id: "index", label: "Index", content: <IndexSlide /> },
  { id: "contact", label: "Contact", content: <ContactSlide /> },
];

export default function Home() {
  return <Deck slides={slides} indexSlideId="index" />;
}
