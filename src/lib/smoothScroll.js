import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isFinePointer, prefersReducedMotion } from "../hooks/motion.js";

gsap.registerPlugin(ScrollTrigger);

/* Lenis inertia scrolling driven by GSAP's ticker so ScrollTrigger stays in sync.
   Skipped for reduced motion and touch-only devices (native scrolling there). */
export function useSmoothScroll() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (prefersReducedMotion() || !isFinePointer()) return undefined;
    let lenis;
    let cancelled = false;
    let tick;
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), anchors: { offset: -80 } });
      window.__lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    });
    return () => {
      cancelled = true;
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      delete window.__lenis;
    };
  }, []);

  useEffect(() => {
    window.__lenis?.resize();
    // New page content: let ScrollTrigger re-measure once layout settles.
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(id);
  }, [pathname]);
}

/* Slight parallax for [data-speed] elements inside `scope` (e.g. 0.1 = drifts up 10%). */
export function useParallax(scopeRef) {
  useEffect(() => {
    if (prefersReducedMotion() || !scopeRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.utils.toArray("[data-speed]").forEach((el) => {
        const speed = Number(el.dataset.speed) || 0.1;
        gsap.fromTo(el, { yPercent: speed * 50 }, {
          yPercent: -speed * 50,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
    }, scopeRef);
    return () => ctx.revert();
  }, [scopeRef]);
}

export { gsap, ScrollTrigger };
