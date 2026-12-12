import { Deck, type Slide } from "@/components/Deck";
import { AboutSlide } from "@/components/slides/AboutSlide";
import { AboutPortfolioSlide } from "@/components/slides/AboutPortfolioSlide";
import { AiSlide } from "@/components/slides/AiSlide";
import { ContactSlide } from "@/components/slides/ContactSlide";
import { IndexSlide } from "@/components/slides/IndexSlide";

// Home is a short deck; each project is its own scrolling page (/keen etc.),
// linked from the Index.
const slides: Slide[] = [
  { id: "about", label: "About", content: <AboutSlide /> },
  { id: "about-this-portfolio", label: "About this portfolio", content: <AboutPortfolioSlide /> },
  { id: "index", label: "Index", content: <IndexSlide /> },
  { id: "ai", label: "AI in this portfolio", content: <AiSlide /> },
  { id: "contact", label: "Contact", content: <ContactSlide /> },
];

export default function Home() {
  return <Deck slides={slides} indexSlideId="index" />;
}
