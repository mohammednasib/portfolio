import { useRef } from "react";
import Stage from "../components/Stage.jsx";
import { pageDescriptions } from "../data/content.js";
import { usePageMeta } from "../lib/usePageMeta.js";
import { useParallax } from "../lib/smoothScroll.js";
import HeroSection from "../sections/HeroSection.jsx";
import ServicesSection from "../sections/ServicesSection.jsx";
import WorkSection from "../sections/WorkSection.jsx";
import AboutSection from "../sections/AboutSection.jsx";
import TechSection from "../sections/TechSection.jsx";
import ContactSection from "../sections/ContactSection.jsx";

/* Each [data-stage] section below is one state of the 3D centrepiece (see three/config.js). */
export function HomePage() {
  usePageMeta("Software Developer", pageDescriptions.home);
  const scope = useRef(null);
  useParallax(scope);
  return (
    <div className="xp-home" ref={scope}>
      <Stage />
      <HeroSection />
      <ServicesSection />
      <WorkSection />
      <AboutSection />
      <TechSection />
      <ContactSection />
    </div>
  );
}
