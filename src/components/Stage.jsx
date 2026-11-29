import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { prefersReducedMotion } from "../hooks/motion.js";
import { ScrollTrigger } from "../lib/smoothScroll.js";

/* Fixed full-screen WebGL layer behind the home page.
   - Section progress: each [data-stage] section is one stage of the centrepiece.
   - Pointer: eased rotation toward the cursor.
   - "stage:variant" events (from service rows) switch the material. */
export default function Stage() {
  const host = useRef(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return undefined;
    let piece;
    let cancelled = false;
    const cleanups = [];

    (async () => {
      let Centrepiece;
      try {
        ({ Centrepiece } = await import("../three/Centrepiece.js"));
        if (cancelled) return;
        piece = new Centrepiece(el, { mobile: window.innerWidth < 760, reduced: prefersReducedMotion() });
      } catch (error) {
        console.warn("WebGL unavailable; showing the static backdrop.", error);
        return;
      }
      el.classList.add("is-live");

      // Stage i → i+1 morphs while section i+1 scrolls in (its top from the bottom of the
      // screen up to 35%), then holds while that section is being read.
      const sections = [...document.querySelectorAll("[data-stage]")];
      const triggers = sections.slice(1).map((section, k) => {
        const index = k + 1;
        return ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          end: "top 35%",
          onUpdate: (self) => piece.setStage(index - 1 + self.progress),
          onLeave: () => piece.setStage(index),
          onLeaveBack: () => piece.setStage(index - 1),
        });
      });
      // Page opened (or restored) part-way down: start from the right stage.
      let initial = 0;
      triggers.forEach((t, k) => {
        if (t.progress >= 1) initial = k + 1;
        else if (t.isActive) initial = k + t.progress;
      });
      piece.setStage(initial);
      cleanups.push(() => triggers.forEach((t) => t.kill()));

      const onPointer = (event) => piece.setPointer((event.clientX / window.innerWidth) * 2 - 1, -((event.clientY / window.innerHeight) * 2 - 1));
      const onVariant = (event) => piece.setVariant(event.detail);
      const onResize = () => piece.resize();
      const onVisibility = () => (document.hidden ? piece.stop() : piece.start());
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("stage:variant", onVariant);
      window.addEventListener("resize", onResize);
      document.addEventListener("visibilitychange", onVisibility);
      cleanups.push(() => {
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("stage:variant", onVariant);
        window.removeEventListener("resize", onResize);
        document.removeEventListener("visibilitychange", onVisibility);
      });

      // Follow the light / dark theme.
      const root = document.documentElement;
      piece.setTheme(root.dataset.theme);
      const themeObserver = new MutationObserver(() => piece.setTheme(root.dataset.theme));
      themeObserver.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
      cleanups.push(() => themeObserver.disconnect());

      // Anchored stages depend on layout: re-measure once fonts and images have settled.
      document.fonts?.ready?.then(() => !cancelled && piece.resize());
      window.addEventListener("load", onResize);
      cleanups.push(() => window.removeEventListener("load", onResize));

      piece.start();
    })();

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
      piece?.dispose();
      el.classList.remove("is-live");
    };
  }, []);

  // Portal to <body>: the animated .page wrapper would otherwise trap position: fixed.
  return createPortal(
    <div className="stage" aria-hidden="true">
      <div className="stage-canvas" ref={host} />
      <div className="stage-vignette" />
    </div>,
    document.body,
  );
}

/* Helper for components that want to change the centrepiece's material. */
export function setStageVariant(index) {
  window.dispatchEvent(new CustomEvent("stage:variant", { detail: index }));
}
