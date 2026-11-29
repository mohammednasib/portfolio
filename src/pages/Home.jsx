import { lazy, Suspense, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Portrait from "../components/Portrait.jsx";
import { prefersReducedMotion } from "../hooks/motion.js";
import { marqueeTech, pageDescriptions, person } from "../data/content.js";
import { usePageMeta } from "../lib/usePageMeta.js";

const HeroScene = lazy(() => import("../components/HeroScene.jsx"));

function Marquee({ items, label }) {
  return (
    <div className="marquee" role="group" aria-label={label}>
      <div className="marquee-track">
        <ul className="marquee-list">
          {items.map((item) => <li key={item}>{item}<i aria-hidden="true" /></li>)}
        </ul>
        <ul className="marquee-list" aria-hidden="true">
          {items.map((item) => <li key={item}>{item}<i aria-hidden="true" /></li>)}
        </ul>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="lx-hero" aria-labelledby="hero-title">
      <Suspense fallback={<div className="lx-scene" aria-hidden="true" />}>
        <HeroScene />
      </Suspense>
      <div className="shell lx-hero-inner">
        <div className="lx-hero-copy">
        <p className="lx-kicker" data-reveal>
          <span className="availability-dot" aria-hidden="true" />
          Software Developer · {person.employer} · {person.location}
        </p>
        <h1 id="hero-title" className="lx-hero-title" data-reveal="mask">
          <span className="ml"><span style={{ "--d": 0 }}>Careful Systems,</span></span>
          <span className="ml"><span style={{ "--d": 1 }}>From API</span></span>
          <span className="ml"><span style={{ "--d": 2 }}>to Interface.</span></span>
        </h1>
        <p className="lx-hero-lede" data-reveal style={{ "--d": 3 }}>
          I’m {person.name}. I build .NET APIs, React interfaces and the insurance-domain workflows that connect them.
        </p>
        <div className="lx-hero-actions" data-reveal style={{ "--d": 4 }}>
          <a className="lx-pill lx-pill-dark" href="#explore" data-magnetic="0.25">
            <span className="lx-pill-dot" aria-hidden="true" />Explore my work
          </a>
          <Link className="lx-pill" to="/resume" data-magnetic="0.25">Résumé <span aria-hidden="true">↗</span></Link>
        </div>
        </div>
        <div className="lx-hero-portrait" data-scene-anchor data-reveal style={{ "--d": 2 }}>
          <Portrait />
        </div>
      </div>
      <a className="lx-scroll-cue" href="#statement">
        <span>Scroll to explore</span>
        <i aria-hidden="true" />
      </a>
    </section>
  );
}

const statementText = "Good software starts by understanding the work — the person, the task, and the system that should make it easier.";

/* Words light up one by one as the block scrolls through the viewport. */
function Statement() {
  const ref = useRef(null);
  const words = statementText.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const spans = [...el.querySelectorAll(".lx-word")];
    if (prefersReducedMotion()) {
      spans.forEach((span) => span.classList.add("is-lit"));
      return undefined;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(Math.max((vh * 0.85 - rect.top) / (rect.height + vh * 0.35), 0), 1);
      const lit = Math.round(progress * spans.length);
      spans.forEach((span, index) => span.classList.toggle("is-lit", index < lit));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section className="lx-statement" id="statement" aria-label="Approach">
      <div className="shell">
        <p className="lx-label">[ Approach ]</p>
        <p className="lx-statement-text" ref={ref}>
          {words.map((word, index) => <span className="lx-word" key={`${word}-${index}`}>{word} </span>)}
        </p>
      </div>
    </section>
  );
}

function Proof() {
  return (
    <section className="proof" aria-label="Professional snapshot">
      <Marquee items={marqueeTech} label="Technologies from my work" />
    </section>
  );
}

const explore = [
  { to: "/about", tags: ["Approach", "Capabilities"], title: "About me", text: "How I think about software and the layers I work across." },
  { to: "/experience", tags: ["Blaze", "DCF"], title: "Experience", text: "My current role and previous insurance-domain work." },
  { to: "/insurance", tags: ["Portals", "CMS", "Identity"], title: "Insurance work", text: "Dashboards, portals and integrations from my DCF years." },
  { to: "/skills", tags: [".NET", "React", "Data"], title: "Skills", text: "The full atlas of tools, frameworks and practices." },
  { to: "/erpnext", tags: ["Frappe", "Learning"], title: "ERPNext direction", text: "Where I’m heading next, and what I know so far." },
  { to: "/resume", tags: ["Print", "PDF"], title: "Résumé", text: "Everything on one page, ready to save or print." },
];

/* Index of the site's pages as large rounded cards. */
function Explore() {
  return (
    <section className="lx-explore" id="explore" aria-labelledby="explore-title">
      <div className="shell">
        <header className="lx-explore-head">
          <p className="lx-label">[ Explore ]</p>
          <h2 id="explore-title" className="lx-explore-title" data-reveal>Pick a page,<br />go deeper.</h2>
        </header>
        <ul className="lx-cards">
          {explore.map((item, index) => (
            <li key={item.to} data-reveal style={{ "--d": index % 3 }}>
              <Link className="lx-card" to={item.to}>
                <span className="lx-card-top">
                  <span className="lx-card-index">{String(index + 1).padStart(2, "0")}</span>
                  <span className="lx-card-arrow" aria-hidden="true">↗</span>
                </span>
                <span className="lx-card-tags">{item.tags.join(" • ")}</span>
                <span className="lx-card-title">{item.title}</span>
                <span className="lx-card-text">{item.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ContactCta() {
  return (
    <section className="lx-cta" aria-labelledby="cta-title">
      <div className="shell">
        <div className="lx-cta-panel" data-reveal>
          <p className="lx-label">[ Next step ]</p>
          <h2 id="cta-title" className="lx-cta-title">Got a system worth<br />building well?</h2>
          <div className="lx-cta-actions">
            <Link className="lx-pill lx-pill-light" to="/contact" data-magnetic="0.3">
              <span className="lx-pill-dot" aria-hidden="true" />Let’s work together
            </Link>
            <a className="lx-cta-mail" href={`mailto:${person.email}`}>{person.email}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  usePageMeta("Software Developer", pageDescriptions.home);
  return (
    <>
      <Hero />
      <Proof />
      <Statement />
      <Explore />
      <ContactCta />
    </>
  );
}
