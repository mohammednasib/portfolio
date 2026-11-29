import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { setStageVariant } from "../components/Stage.jsx";
import { isFinePointer } from "../hooks/motion.js";
import { services, workspacePhotos } from "../data/content.js";

/* Large typographic rows. Hover: the centrepiece switches material and a
   preview image follows the cursor (fine pointers only). */
export default function ServicesSection() {
  const [active, setActive] = useState(-1);
  const preview = useRef(null);

  useEffect(() => {
    if (!isFinePointer()) return undefined;
    let x = 0; let y = 0; let cx = 0; let cy = 0; let frame = 0;
    const loop = () => {
      cx += (x - cx) * 0.14;
      cy += (y - cy) * 0.14;
      if (preview.current) preview.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      frame = requestAnimationFrame(loop);
    };
    const onMove = (event) => { x = event.clientX; y = event.clientY; };
    window.addEventListener("pointermove", onMove, { passive: true });
    frame = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointermove", onMove); };
  }, []);

  const enter = (index) => { setActive(index); setStageVariant(index + 1); };
  const leave = () => { setActive(-1); setStageVariant(0); };

  return (
    <section className="xp-section xp-services" id="services" data-stage aria-labelledby="services-title">
      <div className="shell">
        <header className="xp-head">
          <p className="xp-micro" data-reveal>01 — What I work across</p>
          <h2 id="services-title" className="xp-title" data-reveal="mask">
            <span className="ml"><span>Systems are more</span></span>
            <span className="ml"><span style={{ "--d": 1 }}>than their screens.</span></span>
          </h2>
        </header>
        <ul className="xp-rows" onMouseLeave={leave}>
          {services.map((service, index) => (
            <li key={service.title} data-reveal style={{ "--d": index }}>
              <Link
                className={`xp-row${active === index ? " is-active" : ""}${active > -1 && active !== index ? " is-dim" : ""}`}
                to="/skills"
                data-cursor-label="View"
                onMouseEnter={() => enter(index)}
                onFocus={() => enter(index)}
                onBlur={leave}
              >
                <span className="xp-micro xp-row-index">{service.index}</span>
                <span className="xp-row-title">{service.title}</span>
                <span className="xp-row-body">
                  <span className="xp-row-text">{service.text}</span>
                  <span className="xp-row-tags">{service.tags.join(" · ")}</span>
                </span>
                <span className="xp-row-arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {/* Portal: the animated page wrapper would otherwise trap position: fixed. */}
      {createPortal(
        <div className="xp-preview" ref={preview} aria-hidden="true">
          {workspacePhotos.map((photo, index) => (
            <figure className={`xp-preview-item${active === index ? " is-on" : ""}`} key={photo.src}>
              <img src={photo.src} alt="" loading="lazy" decoding="async" />
              <figcaption>Photo: {photo.creator} · {photo.license}</figcaption>
            </figure>
          ))}
        </div>,
        document.body,
      )}
    </section>
  );
}
