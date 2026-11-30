import { useEffect, useRef } from "react";
import { brandIcons } from "./brandIcons.js";

/* Decorative horizontal "Saturn ring" carousel of tool logos around the hero portrait.
   Cards travel LEFT → RIGHT across the front (below the face, over the lower part of the photo),
   then pass BEHIND the photo on the way back. No orbit line is drawn. */
const order = ["claude", "python", "chatgpt", "postgresql", "gemini", "postman", "vscode", "mysql", "copilot", "mariadb", "github"];
/* Hidden on phones (8 logos remain). */
const phoneHidden = new Set(["github", "postman", "mariadb"]);
const byId = Object.fromEntries(brandIcons.map((icon) => [icon.id, icon]));

const SECONDS_PER_TURN = 36;
/* Ellipse, as fractions of the portrait box. Centre sits low so the front arc stays below the face. */
const RING = { cy: 0.52, rx: 0.74, ry: 0.13, tilt: -20 }; /* tilt in degrees: negative rises to the right */
const TILT_SIN = Math.sin((RING.tilt * Math.PI) / 180);
const TILT_COS = Math.cos((RING.tilt * Math.PI) / 180);

function place(cards, box, angle) {
  const visible = cards.filter((card) => card.offsetParent !== null);
  const n = visible.length;
  visible.forEach((card, index) => {
    const theta = angle + (index / n) * Math.PI * 2;
    const depth = Math.sin(theta); // 1 = nearest the viewer (front), -1 = furthest (behind)
    const dx = Math.cos(theta) * box.width * RING.rx;
    const dy = depth * box.height * RING.ry;
    /* Rotate the ellipse around its centre to give the orbit a slope. */
    const x = box.width / 2 + dx * TILT_COS - dy * TILT_SIN;
    const y = box.height * RING.cy + dx * TILT_SIN + dy * TILT_COS;
    const scale = 0.72 + (depth + 1) * 0.16;
    card.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`;
    card.style.zIndex = depth > 0 ? "3" : "0";
    card.style.opacity = String(0.55 + (depth + 1) * 0.225);
  });
}

export function HeroOrbitFront() {
  const ringRef = useRef(null);

  useEffect(() => {
    const ring = ringRef.current;
    const host = ring?.parentElement;
    if (!ring || !host) return undefined;
    const cards = Array.from(ring.querySelectorAll(".hx-card"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    let box = host.getBoundingClientRect();
    let angle = Math.PI / 2;
    let last = performance.now();
    let frame = 0;
    let hovering = false;

    const measure = () => {
      box = host.getBoundingClientRect();
      place(cards, box, angle);
    };
    const tick = (now) => {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      const paused = hovering || host.classList.contains("hx-offscreen") || reduce.matches;
      /* Decreasing angle moves the front (sin > 0) arc from left to right. */
      if (!paused) angle -= (dt / SECONDS_PER_TURN) * Math.PI * 2;
      place(cards, box, angle);
      frame = requestAnimationFrame(tick);
    };

    const enter = () => { hovering = true; host.classList.add("hx-hover"); };
    const leave = () => { hovering = false; host.classList.remove("hx-hover"); };
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    const resize = new ResizeObserver(measure);
    resize.observe(host);
    measure();
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="hx-ring" ref={ringRef} aria-hidden="true">
      {order.map((id) => {
        const icon = byId[id];
        if (!icon) return null;
        return (
          <span key={id} className={`hx-card${phoneHidden.has(id) ? " hx-phone-hidden" : ""}`} title={icon.name}>
            <svg viewBox="0 0 24 24" fill={icon.color} data-id={id}>
              <path d={icon.path} />
            </svg>
            <span className="hx-name">{icon.name}</span>
          </span>
        );
      })}
    </div>
  );
}

/* Kept for the existing HeroSection markup; the single ring above handles front and back depth. */
export function HeroOrbitBack() {
  return null;
}

/* Pauses the orbit when the hero is off-screen. */
export function useOrbitVisibility() {
  const ref = useRef(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) return undefined;
    const observer = new IntersectionObserver(([entry]) => element.classList.toggle("hx-offscreen", !entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return ref;
}
