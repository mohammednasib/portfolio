import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { prefersReducedMotion } from "../hooks/motion.js";

/* Interactive hero: glossy bodies drift toward the centre, collide softly with each
   other and get pushed away by the pointer. Pauses when off-screen or tab hidden. */

const PALETTE = {
  light: { accent: "#2563eb", base: "#ffffff", deep: "#0b1220" },
  dark: { accent: "#5b9bff", base: "#dfe6f3", deep: "#1a2438" },
};

function makeBodies(isMobile) {
  const count = isMobile ? 8 : 13;
  const bodies = [];
  for (let i = 0; i < count; i += 1) {
    const r = 0.4 + Math.random() * 0.45;
    bodies.push({
      r,
      kind: i % 5 === 0 ? "box" : i % 4 === 0 ? "torus" : "sphere",
      tone: i % 3 === 0 ? "accent" : i % 3 === 1 ? "base" : "deep",
      pos: new THREE.Vector3((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 2),
      vel: new THREE.Vector3(),
      spin: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, 0).multiplyScalar(0.6),
    });
  }
  return bodies;
}

export default function HeroScene() {
  const host = useRef(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return undefined; // No WebGL: the CSS gradient fallback stays visible.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);
    el.classList.add("is-live");

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 18);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const key = new THREE.DirectionalLight("#ffffff", 1.6);
    key.position.set(4, 6, 8);
    scene.add(key, new THREE.AmbientLight("#ffffff", 0.35));

    const theme = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    const materials = {
      accent: new THREE.MeshPhysicalMaterial({ roughness: 0.18, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08 }),
      base: new THREE.MeshPhysicalMaterial({ roughness: 0.25, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1 }),
      deep: new THREE.MeshPhysicalMaterial({ roughness: 0.3, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15 }),
    };
    const applyTheme = () => {
      const colors = PALETTE[theme()];
      Object.entries(materials).forEach(([tone, material]) => material.color.set(colors[tone]));
    };
    applyTheme();
    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const geometries = {
      sphere: new THREE.SphereGeometry(1, 48, 48),
      box: new RoundedBoxGeometry(1.5, 1.5, 1.5, 6, 0.35),
      torus: new THREE.TorusGeometry(0.75, 0.32, 32, 72),
    };

    const isMobile = window.innerWidth < 720;
    const pointer = new THREE.Vector3(999, 999, 0);
    const ndc = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    let pointerActive = false;

    /* Screen point (relative to the scene box) -> point on the z = 0 plane. */
    const toWorld = (x, y, rect, out) => {
      ndc.set(((x - rect.left) / rect.width) * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      return raycaster.ray.intersectPlane(plane, out);
    };

    const onPointer = (event) => {
      const rect = el.getBoundingClientRect();
      if (event.clientY > rect.bottom || event.clientY < rect.top) { pointerActive = false; return; }
      toWorld(event.clientX, event.clientY, rect, pointer);
      pointerActive = true;
    };
    const onLeave = () => { pointerActive = false; };

    /* The shapes orbit an anchor element (the portrait) when one is present. */
    const anchor = el.parentElement?.querySelector("[data-scene-anchor]");
    const centre = new THREE.Vector3(isMobile ? 0 : 4.6, isMobile ? -3.2 : 0, 0);
    const edge = new THREE.Vector3();
    let ringRadius = 0;

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(h, 1);
      camera.position.z = camera.aspect < 1 ? 24 : 18;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(); // needed before raycasting, which can run ahead of the first render
      if (!anchor) return;
      const box = el.getBoundingClientRect();
      const a = anchor.getBoundingClientRect();
      if (!a.width) return;
      toWorld(a.left + a.width / 2, a.top + a.height / 2, box, centre);
      toWorld(a.left + a.width / 2 + Math.max(a.width, a.height) / 2, a.top + a.height / 2, box, edge);
      ringRadius = edge.distanceTo(centre) * 0.88; // shapes tuck partly behind the card edges
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(el);
    if (anchor) resizeObserver.observe(anchor);
    // The anchor's reveal animation moves it without resizing; re-measure once it settles.
    anchor?.addEventListener("transitionend", resize);

    const bodies = makeBodies(isMobile);
    bodies.forEach((body, index) => {
      const angle = (index / bodies.length) * Math.PI * 2;
      const spread = ringRadius || 1.5;
      body.pos.set(Math.cos(angle) * spread * 1.6, Math.sin(angle) * spread * 1.6, 0).add(centre);
      body.mesh = new THREE.Mesh(geometries[body.kind], materials[body.tone]);
      body.mesh.scale.setScalar(body.r);
      body.mesh.position.copy(body.pos);
      scene.add(body.mesh);
    });

    const reduced = prefersReducedMotion();
    const tmp = new THREE.Vector3();
    const clock = new THREE.Clock();
    let frame = 0;
    let visible = true;

    const step = (dt) => {
      bodies.forEach((body) => {
        // Spring toward a ring around the anchor (or toward the centre when there is none),
        // plus a gentle swirl so the ring keeps drifting.
        tmp.copy(body.pos).sub(centre);
        const dist = tmp.length() || 0.001;
        body.vel.addScaledVector(tmp, ((ringRadius - dist) / dist) * 2.4 * dt);
        if (ringRadius) {
          body.vel.x += (-tmp.y / dist) * 0.9 * dt;
          body.vel.y += (tmp.x / dist) * 0.9 * dt;
        }
        // Push away from the pointer.
        if (pointerActive) {
          tmp.copy(body.pos).sub(pointer);
          const d = tmp.length();
          const reach = 2.6 + body.r;
          if (d < reach) body.vel.addScaledVector(tmp.normalize(), (reach - d) * 28 * dt);
        }
      });
      // Soft collisions between bodies.
      for (let i = 0; i < bodies.length; i += 1) {
        for (let j = i + 1; j < bodies.length; j += 1) {
          const a = bodies[i];
          const b = bodies[j];
          tmp.copy(a.pos).sub(b.pos);
          const d = tmp.length() || 0.001;
          const min = (a.r + b.r) * 1.02;
          if (d < min) {
            const push = (min - d) * 0.5;
            tmp.divideScalar(d);
            a.pos.addScaledVector(tmp, push);
            b.pos.addScaledVector(tmp, -push);
            a.vel.addScaledVector(tmp, push * 6);
            b.vel.addScaledVector(tmp, -push * 6);
          }
        }
      }
      bodies.forEach((body) => {
        body.vel.multiplyScalar(Math.pow(0.12, dt)); // damping
        body.vel.z -= body.pos.z * 2 * dt; // keep them near the plane
        body.pos.addScaledVector(body.vel, dt);
        body.mesh.position.copy(body.pos);
        body.mesh.rotation.x += (body.spin.x + body.vel.y * 0.15) * dt;
        body.mesh.rotation.y += (body.spin.y + body.vel.x * 0.15) * dt;
      });
    };

    const loop = () => {
      frame = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(clock.getDelta(), 1 / 30);
      step(dt);
      renderer.render(scene, camera);
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!frame && visible && !document.hidden) { clock.getDelta(); frame = requestAnimationFrame(loop); }
    };

    if (reduced) {
      for (let i = 0; i < 240; i += 1) step(1 / 60); // settle once, then render a still
      renderer.render(scene, camera);
      themeObserver.disconnect();
      const rerender = new MutationObserver(() => { applyTheme(); renderer.render(scene, camera); });
      rerender.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      return () => {
        rerender.disconnect();
        resizeObserver.disconnect();
        renderer.dispose();
        renderer.domElement.remove();
      };
    }

    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; start(); });
    io.observe(el);
    const onVisibility = () => start();
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      resizeObserver.disconnect();
      anchor?.removeEventListener("transitionend", resize);
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      Object.values(geometries).forEach((g) => g.dispose());
      Object.values(materials).forEach((m) => m.dispose());
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      el.classList.remove("is-live");
    };
  }, []);

  return <div className="lx-scene" ref={host} aria-hidden="true" />;
}
