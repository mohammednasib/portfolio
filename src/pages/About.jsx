import { useState } from "react";
import { Counter, Mask, PageIntro, SectionHead } from "../components/Ui.jsx";
import {
  insuranceCases,
  interests,
  pageDescriptions,
  principles,
  services,
  skillGroups,
  totalTechnologies,
  workspacePhotos,
} from "../data/content.js";
import { usePageMeta } from "../lib/usePageMeta.js";

function About() {
  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="shell">
        <SectionHead
          n="01"
          label="About / Approach"
          eyebrow="A PRACTICAL POINT OF VIEW"
          titleId="about-title"
          title={<>Good software starts by understanding the <em>work.</em></>}
        />
        <div className="about-grid">
          <div className="about-sticky">
            <p className="about-lead" data-reveal>I’m interested in the space between a person’s task and the system that helps them complete it.</p>
            <p className="about-body" data-reveal style={{ "--d": 1 }}>Across APIs, interfaces, data, and insurance workflows, I value clear boundaries, reusable building blocks, and experiences that make complicated processes easier to follow.</p>
            <div data-reveal style={{ "--d": 2 }}>
              <p className="mini-label">Technical interests</p>
              <ul className="chip-list" aria-label="Technical interests">
                {interests.map((interest) => <li key={interest}>{interest}</li>)}
              </ul>
            </div>
          </div>
          <div className="principles" aria-label="Development philosophy">
            {principles.map((principle, index) => (
              <article className="principle" key={principle.label} style={{ "--n": index }}>
                <span className="principle-label">{principle.label}</span>
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
                <span className="principle-num" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              </article>
            ))}
          </div>
        </div>
        <div className="stats" role="list" aria-label="Facts drawn from this portfolio">
          <div role="listitem" data-reveal><Counter to={totalTechnologies} label="Skills & tools listed" note="across the skills atlas" /></div>
          <div role="listitem" data-reveal style={{ "--d": 1 }}><Counter to={skillGroups.length} label="Skill groups" note="backend to tooling" /></div>
          <div role="listitem" data-reveal style={{ "--d": 2 }}><Counter to={insuranceCases.length} label="Insurance work areas" note="from DCF" /></div>
          <div role="listitem" data-reveal style={{ "--d": 3 }}><Counter to={3} label="Portal types" note="provider · member · broker" /></div>
        </div>
      </div>
    </section>
  );
}

function ServiceDiagram({ active }) {
  const order = [3, 2, 1, 0];
  return (
    <svg className="service-diagram" viewBox="0 0 340 330" role="img" aria-label="Diagram of four stacked layers: server, interface, data and domain">
      {order.map((serviceIndex, row) => {
        const y = 28 + row * 70;
        const isActive = serviceIndex === active;
        const names = ["SERVER", "INTERFACE", "DATA", "DOMAIN"];
        return (
          <g key={serviceIndex} className={`slab${isActive ? " is-active" : ""}`}>
            <path className="slab-side" d={`M40 ${y + 34}L170 ${y + 64}L300 ${y + 34}V${y + 46}L170 ${y + 76}L40 ${y + 46}Z`} />
            <path className="slab-top" d={`M40 ${y + 34}L170 ${y + 4}L300 ${y + 34}L170 ${y + 64}Z`} />
            <text className="slab-text" x="170" y={y + 38} textAnchor="middle">{names[serviceIndex]}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Capabilities() {
  const [active, setActive] = useState(0);
  return (
    <section className="section capabilities" aria-labelledby="services-title">
      <div className="shell">
        <SectionHead
          n="02"
          label="Capabilities"
          eyebrow="WHAT I WORK ACROSS"
          titleId="services-title"
          title={<>Systems are more than their <em>screens.</em></>}
        />
        <div className="capabilities-grid">
          <div className="accordion" data-reveal>
            {services.map((service, index) => {
              const open = active === index;
              return (
                <div className={`acc-item${open ? " is-open" : ""}`} key={service.title} onMouseEnter={() => setActive(index)}>
                  <h3 className="acc-heading">
                    <button
                      type="button"
                      className="acc-trigger"
                      aria-expanded={open}
                      aria-controls={`service-panel-${index}`}
                      id={`service-trigger-${index}`}
                      onClick={() => setActive(index)}
                      onFocus={() => setActive(index)}
                    >
                      <span className="acc-index">{service.index}</span>
                      <span className="acc-title">{service.title}</span>
                      <span className="acc-icon" aria-hidden="true" />
                    </button>
                  </h3>
                  <div className="acc-panel" id={`service-panel-${index}`} role="region" aria-labelledby={`service-trigger-${index}`}>
                    <div className="acc-panel-inner">
                      <p>{service.text}</p>
                      <ul className="chip-list" aria-label={`${service.title} keywords`}>
                        {service.tags.map((tag) => <li key={tag}>{tag}</li>)}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="service-figure" data-reveal style={{ "--d": 2 }}>
            <ServiceDiagram active={active} />
            <p className="figure-caption">FIG. 02 / LAYERS OF A SYSTEM</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function WorkspaceInterlude() {
  return (
    <section className="section interlude" aria-labelledby="photo-interlude-title">
      <div className="shell">
        <header className="interlude-head">
          <div>
            <p className="eyebrow" data-reveal>WORKSPACES &amp; PRACTICE</p>
            <h2 id="photo-interlude-title" className="section-title" data-reveal="mask"><Mask>A little room for <em>the work.</em></Mask></h2>
          </div>
          <p data-reveal style={{ "--d": 2 }}>Representative workspace photography for atmosphere only—not Mohammed’s workplace, client work, or product screenshots.</p>
        </header>
        <div className="collage">
          {workspacePhotos.map((photo, index) => (
            <figure className={`collage-item collage-item-${index + 1}`} key={photo.src} data-reveal style={{ "--d": index }}>
              <div className="collage-frame">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  width={Number(photo.dimensions.split(" ")[0])}
                  height={Number(photo.dimensions.split(" ")[1])}
                  loading="lazy"
                  decoding="async"
                  data-parallax={index % 2 ? "0.05" : "-0.05"}
                />
              </div>
              <figcaption>
                <span>{photo.title}</span>
                <small>
                  Photo: {photo.creator} · <a href={photo.source} target="_blank" rel="noreferrer">Source</a> · <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a>
                </small>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AboutPage() {
  usePageMeta("About", pageDescriptions.about);
  return (
    <>
      <PageIntro
        label="ABOUT · APPROACH"
        title="About me"
        summary="How I think about software, the layers I work across, and the space I work in."
      />
      <About />
      <Capabilities />
      <WorkspaceInterlude />
    </>
  );
}
