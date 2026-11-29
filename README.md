# Mohammed Nasib K N — Portfolio

A dark, motion-driven React portfolio built with Vite, React Router, Three.js, GSAP ScrollTrigger and Lenis. The pages are available at `/`, `/about`, `/experience`, `/skills`, `/insurance`, `/erpnext`, `/resume`, and `/contact`.

## Run on your computer

1. Install the current **Node.js LTS** release from [nodejs.org](https://nodejs.org/) if Node.js and npm are not already installed. The installer includes both tools.
2. Open PowerShell and go to the project folder:

   ```powershell
   cd C:\solo\portfolio
   ```

3. Check that Node.js and npm are available:

   ```powershell
   node --version
   npm --version
   ```

4. Install the project packages:

   ```powershell
   npm install
   ```

5. Start the development server:

   ```powershell
   npm run dev
   ```

6. Open the **Local** URL printed by Vite (usually `http://localhost:5173/`). Leave the PowerShell window running while you use the site; press `Ctrl+C` to stop the server.

The root `index.html` is the Vite app entry point. Opening it directly as a file in a browser does not run the React application or its routes.

## Production build

Create an optimized production build:

```powershell
npm run build
```

Vite writes the generated site to `dist`. To preview that build locally, run:

```powershell
npm run preview
```

## Deploy to Vercel

1. Import the repository in Vercel and set the project root to the repository root.
2. Select **Vite** as the Framework Preset.
3. Use `npm run build` as the Build Command and `dist` as the Output Directory.
4. Deploy. The included `vercel.json` sends app routes to the React entry point, so opening or refreshing any page route (for example `/about` or `/contact`) works.

Before publishing, confirm contact details, public profile URLs, employer and project details, the DCF experience dates, and approval to publish the portrait. Frappe / ERPNext is described as an emerging learning direction, not professional implementation experience.

## How the site is built

| Folder / file | What it holds |
|---|---|
| `src/data/content.js` | All text, contact details, skills, services and work areas. Edit content here. |
| `src/pages/` | One component per route. `Home.jsx` assembles the home sections. |
| `src/sections/` | Home sections: hero, services, work, about, technologies, contact. |
| `src/three/Centrepiece.js` | The real-time 3D centrepiece (plain Three.js, no React). |
| `src/three/config.js` | 3D settings: model path, brand colours, per-section stages and material looks. |
| `src/components/Stage.jsx` | Fixed WebGL layer on the home page; links scroll, pointer and hover to the 3D scene. |
| `src/lib/smoothScroll.js` | Lenis smooth scrolling synced with GSAP ScrollTrigger, plus `data-speed` parallax. |
| `src/styles/immersive.css` | Dark theme tokens, typography, header/menu, loader, page transitions and home styles. |

### How the 3D centrepiece behaves

- Every home section marked `data-stage` is one stage of the centrepiece. As you scroll, the
  27-block structure moves between formations (`cube` → `layers` → `ring` → `burst` …), releases
  glowing particles, and moves to the side so it sits next to the text.
- Hovering a row in **What I work across** switches the material (chrome, glass, accent, frosted, obsidian).
- The object eases toward the mouse. Behind it, blurred light points give a depth-of-field effect.
- To change positions, sizes, dimming or formations per section, edit `stages` in `src/three/config.js`.
- Phones get a lighter scene: fewer particles, a lower pixel ratio and no glass transmission.
- With **reduced motion** turned on, the scene renders one still frame and the scroll animations are turned off.

## Replacing the 3D model

1. Export your model as **GLB** (Draco compression recommended). Each separate mesh in the file
   becomes one "block" that flies apart and re-assembles on scroll, so a model made of several
   parts works best.
2. Put it in `public/models/`, for example `public/models/centrepiece.glb`.
3. If the file is Draco-compressed, copy the decoder once:

   ```powershell
   New-Item -ItemType Directory -Force public/draco
   Copy-Item node_modules/three/examples/jsm/libs/draco/gltf/* public/draco/
   ```

4. In `src/three/config.js`, set `modelUrl: "/models/centrepiece.glb"`. Set `overrideMaterial`
   to `false` to keep the model's own materials instead of the switchable studio materials.

The model is loaded lazily, scaled to fit, and the built-in cube is used if loading fails.

## Content still missing (TODO)

These parts of the design need assets that are not in the project yet. Nothing was made up to fill them.

- **Showreel video:** the hero has no "Watch showreel" button because no video exists. See `TODO(showreel)` in `src/sections/HeroSection.jsx`.
- **Ambient sound toggle:** not added because there is no audio file.
- **Partner / technology logos:** the technologies marquee uses text because no logo files exist. See `TODO(logos)` in `src/sections/TechSection.jsx`.
- **WhatsApp:** the button uses the existing phone number. Confirm the number is on WhatsApp. See `TODO(whatsapp)` in `src/sections/ContactSection.jsx`.
- **Project years:** the work cards show `2025 — 2026`, taken from the DCF dates on the Experience page. Individual work areas have no separate dates.
- **Address:** only "Doha, Qatar" is known, so no street address is shown.
