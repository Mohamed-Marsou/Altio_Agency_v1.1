import { getHero, getWhatsAppUrl } from "@/lib/content";
import MorphButton from "@/components/ui/MorphButton/MorphButton";
import { DashboardArt, ManagedArt, SearchArt } from "./HeroArt";
import HeroCarousel from "./HeroCarousel";
import HeroVisual from "./HeroVisual";

// The first section of the Home page: one slide per offer. Each has its own
// headline, button and picture; the texts are in hero.json.
// A SERVER component: only HeroCarousel needs JavaScript.
export default function Hero() {
  const hero = getHero();

  const arts = [
    <HeroVisual key="design" {...hero.visual} />,
    <ManagedArt key="managed" content={hero.managed} />,
    <DashboardArt key="dashboard" content={hero.dashboard} />,
    <SearchArt key="seo" content={hero.search} />,
  ];

  const slides = hero.slides.map((slide, i) => ({
    id: slide.id,
    name: slide.name,
    title: slide.title,
    lead: slide.lead,
    cta: <MorphButton href={getWhatsAppUrl(slide.message, `home-top-${slide.id}`)} label={slide.cta} hoverLabel={slide.hoverLabel} size="large" />,
    art: arts[i],
  }));

  return <HeroCarousel slides={slides} note={hero.microcopy} mark={hero.microcopyMark} dotsLabel={hero.dotsLabel} />;
}
