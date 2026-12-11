import { Deck, type Slide } from "@/components/Deck";
import { AboutSlide } from "@/components/slides/AboutSlide";
import { AiSlide } from "@/components/slides/AiSlide";
import { ContactSlide } from "@/components/slides/ContactSlide";
import { IndexSlide } from "@/components/slides/IndexSlide";
import { ProjectSlideView } from "@/components/slides/ProjectSlides";
import { PROJECTS } from "@/content/projects";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

// Each project's first slide has the project's slug as its id, so
// benholland.io/#keen opens Keen; later slides are #keen-concept etc.
const projectSlides: Slide[] = PROJECTS.flatMap((project, p) => {
  const used = new Set<string>();
  return project.slides.map((slide, i) => {
    let id = i === 0 ? project.slug : `${project.slug}-${slugify(slide.step)}`;
    for (let n = 2; used.has(id); n++) id = `${project.slug}-${slugify(slide.step)}-${n}`;
    used.add(id);
    return {
      id,
      label: `Shillington / ${project.title} / ${slide.step}`,
      content: <ProjectSlideView project={project} slide={slide} first={p === 0 && i === 0} />,
      bleed: slide.kind === "bleed",
      dark: slide.kind === "bleed" && !!slide.dark,
    };
  });
});

// Slides in the order of the Figma deck (Portfolio Playground).
const slides: Slide[] = [
  { id: "about", label: "About", content: <AboutSlide /> },
  { id: "ai", label: "AI in this portfolio", content: <AiSlide /> },
  { id: "index", label: "Index", content: <IndexSlide /> },
  ...projectSlides,
  { id: "contact", label: "Contact", content: <ContactSlide /> },
];

export default function Home() {
  return <Deck slides={slides} indexSlideId="index" />;
}
