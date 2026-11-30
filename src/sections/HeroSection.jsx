import { Link } from "react-router-dom";
import Portrait from "../components/Portrait.jsx";
import { HeroOrbitBack, HeroOrbitFront, useOrbitVisibility } from "../components/HeroOrbit.jsx";
import SplitText from "../components/SplitText.jsx";
import { person } from "../data/content.js";

/* TODO(showreel): no video exists in /public. To add one, drop it in /public/assets/
   and render a "Watch showreel" button here that opens a full-screen <video> modal. */
export default function HeroSection() {
  const orbitRef = useOrbitVisibility();
  return (
    <section className="xp-hero" data-stage aria-labelledby="hero-title">
      <div className="shell xp-hero-inner">
        <div className="xp-hero-copy">
          <p className="xp-micro xp-hero-kicker" data-reveal>
            <span className="xp-live-dot" aria-hidden="true" />
            {person.role} · {person.employer} · {person.location}
          </p>
          <h1 id="hero-title" className="xp-hero-title">
            <SplitText text={["Mohammed", "Nasib"]} startDelay={0.15} />
          </h1>
          <p className="xp-hero-role" data-reveal style={{ "--d": 4 }}>Full Stack Developer</p>
          <p className="xp-hero-sub" data-reveal style={{ "--d": 5 }}>
            My work spans application layers, insurance systems, portals, and the details that connect them.
          </p>
          <div className="xp-hero-actions" data-reveal style={{ "--d": 6 }}>
            <a className="lx-pill lx-pill-light" href="#work" data-magnetic="0.25">
              <span className="lx-pill-dot" aria-hidden="true" />View selected work
            </a>
            <Link className="lx-pill lx-pill-ghost" to="/resume" data-magnetic="0.25">Résumé / Save as PDF <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
        {/* The 3D centrepiece anchors itself to this element in the hero (see three/config.js). */}
        <div className="xp-hero-portrait" data-hero-portrait ref={orbitRef}>
          <HeroOrbitBack />
          <div data-reveal style={{ "--d": 2 }}><Portrait /></div>
          <HeroOrbitFront />
        </div>
      </div>
      <a className="xp-scroll" href="#services">
        <span className="xp-micro">Scroll to explore</span>
        <i aria-hidden="true" />
      </a>
    </section>
  );
}
