/* Centrepiece settings. See README → "Replacing the 3D model". */
export const sceneConfig = {
  /* Path to a GLB in /public (e.g. "/models/centrepiece.glb"). null = built-in modular cube. */
  modelUrl: null,
  /* Draco decoder folder, needed only for Draco-compressed GLBs. */
  dracoPath: "/draco/",
  /* Replace the GLB's own materials with the switchable studio materials. */
  overrideMaterial: true,
};

/* Brand colours (match the CSS tokens). */
export const sceneColors = {
  accent: "#5b9bff",
  background: "#050b18",
};

/* One state per home section (in order of [data-stage] sections).
   formation: cube | burst | layers | ring · x/y in world units (≈95px each on a 900px-tall desktop)
   burst = particle release 0–1 · dim = canvas opacity 0–1, lowered where text sits over the object */
export const stages = [
  /* Hero: anchored to the portrait so the cube peeks out from behind a top corner.
     anchor.x / anchor.y are offsets from the element's centre, as a fraction of its width / height. */
  { formation: "cube", x: 3.5, y: 0.3, scale: 0.55, burst: 0.15, dim: 1,
    anchor: { selector: "[data-hero-portrait]", x: -0.47, y: -0.42 },
    mobile: { scale: 0.34, anchor: { selector: "[data-hero-portrait]", x: 0.48, y: -0.4 } } },
  { formation: "layers", x: 4.3, y: 2.3, scale: 0.6, burst: 0.25, dim: 1, mobile: { x: 0, y: 3.6, scale: 0.45, dim: 0.5 } },
  { formation: "ring", x: 0, y: 0, scale: 1.15, burst: 0.5, dim: 0.4, mobile: { x: 0, y: 0, scale: 0.7, dim: 0.3 } },
  { formation: "burst", x: -4.1, y: 0, scale: 0.45, burst: 1, dim: 0.85, mobile: { x: 0, y: 2, scale: 0.5, dim: 0.4 } },
  { formation: "layers", x: 4.5, y: 2.4, scale: 0.55, burst: 0.4, dim: 1, mobile: { x: 0, y: 3.6, scale: 0.45, dim: 0.5 } },
  { formation: "cube", x: 4.6, y: 2.7, scale: 0.5, burst: 0.1, dim: 1, mobile: { x: 0, y: 3.8, scale: 0.42, dim: 0.5 } },
];

/* Material looks; hovering a service row switches between them. */
export const materialPresets = [
  { name: "chrome", color: "#d9e1f2", metalness: 1, roughness: 0.14, transmission: 0, thickness: 0, clearcoat: 1 },
  { name: "glass", color: "#ffffff", metalness: 0, roughness: 0.04, transmission: 1, thickness: 1.4, clearcoat: 1 },
  { name: "accent", color: "#5b9bff", metalness: 0.25, roughness: 0.22, transmission: 0, thickness: 0, clearcoat: 1 },
  { name: "frosted", color: "#c9d6ff", metalness: 0, roughness: 0.38, transmission: 1, thickness: 1.8, clearcoat: 0.4 },
  { name: "obsidian", color: "#1a2440", metalness: 0.6, roughness: 0.18, transmission: 0, thickness: 0, clearcoat: 1 },
];
