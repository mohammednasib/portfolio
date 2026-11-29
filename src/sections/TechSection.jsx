import { aggregateTech, marqueeTech } from "../data/content.js";

/* TODO(logos): no partner or technology logo files exist in /public, so the marquee
   is typographic. Add monochrome SVGs to /public/assets/logos/ and render <img>s here. */
function Row({ items, reverse }) {
  return (
    <div className={`xp-marquee${reverse ? " is-reverse" : ""}`}>
      <div className="xp-marquee-track">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1 || undefined}>
            {items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        ))}
      </div>
    </div>
  );
}

export default function TechSection() {
  return (
    <section className="xp-section xp-tech" data-stage aria-labelledby="tech-title">
      <div className="shell">
        <p className="xp-micro" data-reveal>04 — Technologies</p>
        <h2 id="tech-title" className="xp-title xp-title-sm" data-reveal="mask">
          <span className="ml"><span>A stack for shaping the whole experience.</span></span>
        </h2>
      </div>
      <div role="group" aria-label="Technologies from my work">
        <Row items={marqueeTech} />
        <Row items={aggregateTech} reverse />
      </div>
    </section>
  );
}
