import { Deck, type Slide } from "@/components/Deck";
import { AboutSlide } from "@/components/slides/AboutSlide";
import { IndexSlide } from "@/components/slides/IndexSlide";
import { IntroSlide } from "@/components/slides/IntroSlide";

// Slides in the Figma V5 order. Add project slides here as they're built.
const slides: Slide[] = [
  { id: "intro", label: "Design Engineer", content: <IntroSlide /> },
  { id: "about", label: "About", content: <AboutSlide /> },
  { id: "index", label: "Index", content: <IndexSlide /> },
];

export default function Home() {
  return <Deck slides={slides} indexSlideId="index" />;
}
