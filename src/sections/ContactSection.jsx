import ContactForm from "../components/ContactForm.jsx";
import SplitText from "../components/SplitText.jsx";
import { person } from "../data/content.js";

/* WhatsApp link is derived from the existing phone number.
   TODO(whatsapp): confirm this number is on WhatsApp, or remove the button. */
const whatsapp = `https://wa.me/${person.phoneHref.replace(/[^\d]/g, "")}`;

export default function ContactSection() {
  return (
    <section className="xp-section xp-contact" id="contact" data-stage aria-labelledby="contact-heading">
      <div className="shell">
        <p className="xp-micro" data-reveal>05 — Contact · {person.location}</p>
        <h2 id="contact-heading" className="xp-contact-title" data-reveal>
          <SplitText text="Let’s talk." step={0.04} />
        </h2>
        <div className="xp-contact-grid">
          <div className="xp-contact-details">
            <p className="xp-lead" data-reveal>For software development conversations and Frappe / ERPNext opportunities.</p>
            <dl className="xp-dl">
              <div data-reveal><dt className="xp-micro">Email</dt><dd><a className="u-link" href={`mailto:${person.email}`}>{person.email}</a></dd></div>
              <div data-reveal style={{ "--d": 1 }}><dt className="xp-micro">Phone</dt><dd><a className="u-link" href={person.phoneHref}>{person.phone}</a></dd></div>
              <div data-reveal style={{ "--d": 2 }}><dt className="xp-micro">Location</dt><dd>{person.location}</dd></div>
            </dl>
            <div className="xp-contact-actions" data-reveal style={{ "--d": 3 }}>
              <a className="lx-pill lx-pill-light" href={whatsapp} target="_blank" rel="noreferrer" data-magnetic="0.3">
                <span className="lx-pill-dot" aria-hidden="true" />WhatsApp
              </a>
              <a className="lx-pill lx-pill-ghost" href={person.linkedin} target="_blank" rel="noreferrer" data-magnetic="0.3">LinkedIn ↗</a>
              <a className="lx-pill lx-pill-ghost" href={person.github} target="_blank" rel="noreferrer" data-magnetic="0.3">GitHub ↗</a>
            </div>
          </div>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
