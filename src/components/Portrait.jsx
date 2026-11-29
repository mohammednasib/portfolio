import { usePointerVars } from "../hooks/motion.js";

export default function Portrait() {
  const ref = usePointerVars();
  return (
    <figure className="portrait" ref={ref}>
      <div className="portrait-card">
        <span className="portrait-halo" aria-hidden="true" />
        <img src="/assets/mohammed-nasib.png" alt="Portrait of Mohammed Nasib K N" width="768" height="768" loading="eager" fetchpriority="high" decoding="async" />
        <figcaption className="portrait-caption">
          <strong>Mohammed Nasib K N</strong>
          <span>Software Developer · Doha, Qatar</span>
        </figcaption>
      </div>
    </figure>
  );
}
