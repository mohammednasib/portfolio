import { Link } from "react-router-dom";
import { Counter } from "../components/Ui.jsx";
import { insuranceCases, skillGroups, totalTechnologies } from "../data/content.js";

/* Only numbers that already exist in the site's content. */
export default function AboutSection() {
  return (
    <section className="xp-section xp-about" id="about" data-stage aria-labelledby="about-title">
      <div className="shell xp-about-grid">
        {/* Left column is left open for the 3D centrepiece's burst stage. */}
        <div className="xp-about-space" aria-hidden="true" />
        <div>
          <p className="xp-micro" data-reveal>03 — About</p>
          <h2 id="about-title" className="xp-title" data-reveal="mask">
            <span className="ml"><span>Good software starts by</span></span>
            <span className="ml"><span style={{ "--d": 1 }}>understanding the work.</span></span>
          </h2>
          <p className="xp-lead" data-reveal style={{ "--d": 2 }}>
            I’m interested in the space between a person’s task and the system that helps them complete it. Across APIs, interfaces, data, and insurance workflows, I value clear boundaries, reusable building blocks, and experiences that make complicated processes easier to follow.
          </p>
          <div className="xp-stats" role="list" aria-label="Facts drawn from this portfolio">
            <div role="listitem" data-reveal><Counter to={totalTechnologies} label="Skills & tools listed" note="across the skills atlas" /></div>
            <div role="listitem" data-reveal style={{ "--d": 1 }}><Counter to={skillGroups.length} label="Skill groups" note="backend to tooling" /></div>
            <div role="listitem" data-reveal style={{ "--d": 2 }}><Counter to={insuranceCases.length} label="Insurance work areas" note="from DCF" /></div>
            <div role="listitem" data-reveal style={{ "--d": 3 }}><Counter to={3} label="Portal types" note="provider · member · broker" /></div>
          </div>
          <Link className="u-link" to="/about" data-reveal>More about my approach <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
  );
}
