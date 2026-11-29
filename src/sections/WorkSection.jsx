import { Link } from "react-router-dom";
import { insuranceCases } from "../data/content.js";

/* Dates come from the DCF entry on the Experience page (December 2025 — November 2026). */
const DCF_YEARS = "2025 — 2026";

export default function WorkSection() {
  return (
    <section className="xp-section xp-work" id="work" data-stage aria-labelledby="work-title">
      <div className="shell">
        <header className="xp-head xp-head-split">
          <div>
            <p className="xp-micro" data-reveal>02 — Selected work · DCF</p>
            <h2 id="work-title" className="xp-title" data-reveal="mask">
              <span className="ml"><span>A closer look at</span></span>
              <span className="ml"><span style={{ "--d": 1 }}>connected work.</span></span>
            </h2>
          </div>
          <p className="xp-head-note" data-reveal style={{ "--d": 2 }}>
            Four areas from my previous DCF insurance experience. Details describe the work; they are not product screenshots or named products.
          </p>
        </header>
        <ul className="xp-cards">
          {insuranceCases.map((item, index) => (
            <li key={item.number} data-reveal style={{ "--d": index % 2 }}>
              <div className="xp-card-wrap" data-speed={index % 2 ? "0.12" : "0.04"}>
              <Link className="xp-card" to={`/insurance#case-${item.number}-title`} data-cursor-label="View">
                <span className="xp-card-top">
                  <span className="xp-micro">{DCF_YEARS}</span>
                  <span className="xp-tag">{item.focus}</span>
                </span>
                <span className="xp-card-number" aria-hidden="true">{item.number}</span>
                <span className="xp-card-title">{item.title}</span>
                <span className="xp-card-text">{item.contribution}</span>
                <span className="xp-card-link">Discover <span aria-hidden="true">→</span></span>
              </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
