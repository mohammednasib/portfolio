import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { materialPresets, sceneColors, sceneConfig, stages } from "./config.js";

/* Real-time centrepiece: a modular structure that assembles, bursts, stacks
   into layers and forms a ring as the visitor moves through the home page.
   Framework-free so it can be driven from React, GSAP or anything else. */

const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- Formations: one target position/rotation per block ---------- */
function buildFormations(base, seed) {
  const count = base.length;
  const rand = mulberry(seed);
  const cube = base.map((p) => ({ p: p.clone(), r: new THREE.Euler() }));

  const burst = base.map((p) => {
    const dir = p.lengthSq() > 0.01 ? p.clone().normalize() : new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
    return {
      p: p.clone().add(dir.multiplyScalar(2.6 + rand() * 2.6)),
      r: new THREE.Euler(rand() * Math.PI * 2, rand() * Math.PI * 2, rand() * Math.PI),
    };
  });

  const layers = base.map((p) => {
    const layer = Math.round(p.y);
    const angle = layer * 0.42;
    const x = p.x * Math.cos(angle) - p.z * Math.sin(angle);
    const z = p.x * Math.sin(angle) + p.z * Math.cos(angle);
    return { p: new THREE.Vector3(x * 1.08, p.y * 1.9, z * 1.08), r: new THREE.Euler(0, -angle, 0) };
  });

  const ring = base.map((_, i) => {
    const a = (i / count) * Math.PI * 2;
    const radius = 4.2;
    return {
      p: new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius * 0.62, Math.sin(a * 2) * 0.6),
      r: new THREE.Euler(a, a * 0.5, a),
    };
  });

  return { cube, burst, layers, ring };
}

function mulberry(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Soft round sprite used for particles and bokeh. */
function softDot(size = 64) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.55)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export class Centrepiece {
  constructor(host, { mobile = false, reduced = false } = {}) {
    this.host = host;
    this.mobile = mobile;
    this.reduced = reduced;
    this.stagePos = 0;
    this.stageTarget = 0;
    this.pointer = new THREE.Vector2();
    this.pointerEased = new THREE.Vector2();
    this.variant = mobile ? 0 : 0;
    this.clock = new THREE.Clock();
    this.disposables = [];
    this.running = false;
    this.frame = 0;

    const renderer = new THREE.WebGLRenderer({ antialias: !mobile, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    host.appendChild(renderer.domElement);
    this.renderer = renderer;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 120);
    this.camera.position.set(0, 0, 15);

    const pmrem = new THREE.PMREMGenerator(renderer);
    this.envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envMap;
    pmrem.dispose();

    this.addLights();
    this.addBokeh();
    this.root = new THREE.Group(); // scroll placement
    this.pivot = new THREE.Group(); // mouse follow
    this.spin = new THREE.Group(); // idle rotation
    this.root.add(this.pivot);
    this.pivot.add(this.spin);
    this.scene.add(this.root);

    this.material = new THREE.MeshPhysicalMaterial({ envMapIntensity: 1.2 });
    this.materialTarget = { ...materialPresets[0] };
    this.applyPreset(materialPresets[0], 1);
    this.disposables.push(this.material);

    this.addParticles();
    this.buildBlocks();
    if (sceneConfig.modelUrl) this.loadModel(sceneConfig.modelUrl);

    this.resize();
  }

  addLights() {
    const key = new THREE.DirectionalLight("#ffffff", 2.2);
    key.position.set(5, 6, 8);
    const fill = new THREE.DirectionalLight("#9fb4dd", 0.6);
    fill.position.set(-6, -2, 4);
    // Rim lights in the brand colour, from behind.
    const rimA = new THREE.DirectionalLight(sceneColors.accent, 5);
    rimA.position.set(-5, 4, -7);
    const rimB = new THREE.DirectionalLight(sceneColors.accent, 3);
    rimB.position.set(6, -3, -6);
    this.scene.add(key, fill, rimA, rimB, new THREE.AmbientLight("#ffffff", 0.15));
  }

  /* Out-of-focus light field far behind the object (fake depth of field). */
  addBokeh() {
    const count = this.mobile ? 18 : 42;
    const rand = mulberry(7);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const accent = new THREE.Color(sceneColors.accent);
    const white = new THREE.Color("#cfd9f0");
    for (let i = 0; i < count; i += 1) {
      positions.set([(rand() - 0.5) * 46, (rand() - 0.5) * 28, -14 - rand() * 22], i * 3);
      const c = rand() > 0.55 ? accent : white;
      colors.set([c.r, c.g, c.b], i * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const texture = softDot(128);
    const material = new THREE.PointsMaterial({
      size: 3.2, map: texture, vertexColors: true, transparent: true, opacity: 0.22,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
    });
    this.bokeh = new THREE.Points(geometry, material);
    this.scene.add(this.bokeh);
    this.disposables.push(geometry, material, texture);
  }

  /* Glowing particles released when the structure opens up. */
  addParticles() {
    const count = this.mobile ? 380 : 1400;
    const rand = mulberry(21);
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const r = 1.2 + Math.pow(rand(), 0.6) * 6.5;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      positions.set([r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi)], i * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const texture = softDot(64);
    this.particleMaterial = new THREE.PointsMaterial({
      color: sceneColors.accent, size: 0.09, map: texture, transparent: true, opacity: 0,
      depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.particles = new THREE.Points(geometry, this.particleMaterial);
    this.spin.add(this.particles);
    this.disposables.push(geometry, this.particleMaterial, texture);
  }

  /* Built-in model: 3 × 3 × 3 rounded blocks in one instanced draw call. */
  buildBlocks() {
    const base = [];
    for (let x = -1; x <= 1; x += 1) for (let y = -1; y <= 1; y += 1) for (let z = -1; z <= 1; z += 1) base.push(new THREE.Vector3(x, y, z).multiplyScalar(1.02));
    const geometry = new RoundedBoxGeometry(0.94, 0.94, 0.94, this.mobile ? 2 : 4, 0.16);
    const mesh = new THREE.InstancedMesh(geometry, this.material, base.length);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.spin.add(mesh);
    this.disposables.push(geometry);
    const dummy = new THREE.Object3D();
    this.blocks = {
      count: base.length,
      formations: buildFormations(base, 11),
      apply: (i, position, rotation, scale) => {
        dummy.position.copy(position);
        dummy.rotation.copy(rotation);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      },
      commit: () => { mesh.instanceMatrix.needsUpdate = true; },
      dispose: () => { this.spin.remove(mesh); mesh.dispose(); },
    };
  }

  /* Optional custom GLB: every mesh in the file becomes a "block". */
  async loadModel(url) {
    try {
      const [{ GLTFLoader }, { DRACOLoader }] = await Promise.all([
        import("three/examples/jsm/loaders/GLTFLoader.js"),
        import("three/examples/jsm/loaders/DRACOLoader.js"),
      ]);
      const loader = new GLTFLoader();
      const draco = new DRACOLoader();
      draco.setDecoderPath(sceneConfig.dracoPath);
      loader.setDRACOLoader(draco);
      const gltf = await loader.loadAsync(url);
      draco.dispose();
      if (this.disposed) return;

      const model = gltf.scene;
      // Normalise size to roughly the built-in cube (≈ 3 units).
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3()).length() || 1;
      model.scale.setScalar(5 / size);
      model.position.sub(box.getCenter(new THREE.Vector3()).multiplyScalar(5 / size));
      model.updateMatrixWorld(true);

      const meshes = [];
      model.traverse((child) => { if (child.isMesh) meshes.push(child); });
      if (!meshes.length) return;
      const base = meshes.map((m) => m.getWorldPosition(new THREE.Vector3()));
      const holder = new THREE.Group();
      meshes.forEach((m, i) => {
        const world = m.matrixWorld.clone();
        world.decompose(m.position, m.quaternion, m.scale);
        m.position.copy(base[i]);
        if (sceneConfig.overrideMaterial) m.material = this.material;
        holder.add(m);
      });
      const scales = meshes.map((m) => m.scale.clone());
      const quats = meshes.map((m) => m.quaternion.clone());
      const q = new THREE.Quaternion();

      this.blocks.dispose();
      this.spin.add(holder);
      this.blocks = {
        count: meshes.length,
        formations: buildFormations(base, 11),
        apply: (i, position, rotation, scale) => {
          meshes[i].position.copy(position);
          meshes[i].quaternion.copy(quats[i]).multiply(q.setFromEuler(rotation));
          meshes[i].scale.copy(scales[i]).multiplyScalar(scale);
        },
        commit: () => {},
        dispose: () => { this.spin.remove(holder); },
      };
      this.renderOnce();
    } catch (error) {
      console.warn("Centrepiece: could not load model, using the built-in one.", error);
    }
  }

  applyPreset(preset, t) {
    const m = this.material;
    const transmission = this.mobile ? 0 : preset.transmission; // transmission is costly on phones
    m.color.lerp(new THREE.Color(preset.color), t);
    m.metalness = lerp(m.metalness, this.mobile && preset.transmission ? 0.9 : preset.metalness, t);
    m.roughness = lerp(m.roughness, preset.roughness, t);
    m.transmission = t === 1 ? transmission : lerp(m.transmission, transmission, t);
    if (m.transmission < 0.01 && transmission === 0) m.transmission = 0;
    m.thickness = lerp(m.thickness, preset.thickness, t);
    m.clearcoat = lerp(m.clearcoat, preset.clearcoat, t);
    m.clearcoatRoughness = 0.08;
    m.ior = 1.45;
  }

  /* Glow (additive light) disappears on a light page, so light mode uses normal blending. */
  setTheme(theme) {
    const light = theme !== "dark";
    const blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    [this.particleMaterial, this.bokeh.material].forEach((m) => { m.blending = blending; m.needsUpdate = true; });
    this.bokeh.material.opacity = light ? 0.12 : 0.22;
    this.particleBase = light ? 0.15 : 0.08;
    this.renderOnce();
  }

  /* ---------- Public API ---------- */
  setStage(position) { this.stageTarget = Math.max(0, Math.min(position, stages.length - 1)); this.wake(); }
  setPointer(x, y) { this.pointer.set(x, y); this.wake(); }
  setVariant(index) {
    this.variant = index ?? 0;
    this.materialTarget = materialPresets[this.variant % materialPresets.length];
    this.wake();
  }

  resize() {
    const w = this.host.clientWidth || window.innerWidth;
    const h = this.host.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / Math.max(h, 1);
    this.camera.position.z = this.camera.aspect < 0.8 ? 21 : 15;
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
    this.measureAnchors();
    this.renderOnce();
  }

  /* Stages with an `anchor` sit relative to a DOM element (e.g. the hero portrait).
     The element is measured as it appears when its section is at the top of the screen,
     then projected onto the z = 0 plane the object moves in. */
  measureAnchors() {
    this.anchorPos = new Map();
    const w = this.host.clientWidth || window.innerWidth;
    const h = this.host.clientHeight || window.innerHeight;
    const ndc = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hit = new THREE.Vector3();
    stages.forEach((stage) => {
      // Below 1000px the hero stacks (photo on top, left-aligned), so use the mobile anchor.
      const stacked = window.innerWidth < 1000;
      const anchor = (stacked && stage.mobile?.anchor) || stage.anchor;
      const el = anchor && document.querySelector(anchor.selector);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width) return;
      const section = el.closest("[data-stage]");
      const top = section ? section.getBoundingClientRect().top : 0;
      const px = rect.left + rect.width * (0.5 + anchor.x);
      const py = rect.top - top + rect.height * (0.5 + anchor.y);
      ndc.set((px / w) * 2 - 1, -(py / h) * 2 + 1);
      raycaster.setFromCamera(ndc, this.camera);
      if (raycaster.ray.intersectPlane(plane, hit)) this.anchorPos.set(stage, { x: hit.x, y: hit.y });
    });
  }

  start() {
    if (this.reduced) { this.update(1 / 60, true); this.renderOnce(); return; }
    this.running = true;
    this.wake();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  wake() {
    if (this.reduced) { this.update(1 / 60, true); this.renderOnce(); return; }
    if (this.running && !this.frame && !document.hidden) {
      this.clock.getDelta();
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  tick = () => {
    this.frame = 0;
    if (!this.running || document.hidden) return;
    this.update(Math.min(this.clock.getDelta(), 1 / 30), false);
    this.renderer.render(this.scene, this.camera);
    this.frame = requestAnimationFrame(this.tick);
  };

  renderOnce() { this.renderer.render(this.scene, this.camera); }

  update(dt, snap) {
    const k = snap ? 1 : 1 - Math.exp(-dt * 4);
    this.stagePos = lerp(this.stagePos, this.stageTarget, snap ? 1 : 1 - Math.exp(-dt * 5));
    this.pointerEased.lerp(this.pointer, snap ? 1 : 1 - Math.exp(-dt * 3));

    // Stage interpolation.
    const i0 = Math.floor(this.stagePos);
    const i1 = Math.min(i0 + 1, stages.length - 1);
    const t = smooth(this.stagePos - i0);
    const a = this.resolve(stages[i0]);
    const b = this.resolve(stages[i1]);

    this.root.position.set(lerp(a.x, b.x, t), lerp(a.y, b.y, t), 0);
    this.root.scale.setScalar(lerp(a.scale, b.scale, t));
    const dim = lerp(a.dim ?? 1, b.dim ?? 1, t);
    if (Math.abs(dim - (this.lastDim ?? -1)) > 0.005) { this.host.style.opacity = dim.toFixed(3); this.lastDim = dim; }

    // Mouse follow (eased rotation + slight parallax) and idle spin.
    this.pivot.rotation.y = this.pointerEased.x * 0.55;
    this.pivot.rotation.x = -this.pointerEased.y * 0.35;
    this.pivot.position.set(this.pointerEased.x * 0.25, this.pointerEased.y * 0.18, 0);
    if (!this.reduced) {
      this.spin.rotation.y += dt * 0.18;
      this.spin.rotation.x = Math.sin(this.clock.elapsedTime * 0.3) * 0.12 + 0.35;
    } else {
      this.spin.rotation.set(0.45, 0.65, 0);
    }

    // Blocks between two formations.
    const fa = this.blocks.formations[a.formation];
    const fb = this.blocks.formations[b.formation];
    const pos = this.tmpPos || (this.tmpPos = new THREE.Vector3());
    const rot = this.tmpRot || (this.tmpRot = new THREE.Euler());
    const wobble = this.reduced ? 0 : this.clock.elapsedTime;
    for (let i = 0; i < this.blocks.count; i += 1) {
      pos.copy(fa[i].p).lerp(fb[i].p, t);
      pos.y += Math.sin(wobble * 0.9 + i) * 0.04 * (a.burst + b.burst);
      rot.set(lerp(fa[i].r.x, fb[i].r.x, t), lerp(fa[i].r.y, fb[i].r.y, t), lerp(fa[i].r.z, fb[i].r.z, t));
      this.blocks.apply(i, pos, rot, 1);
    }
    this.blocks.commit();

    // Particles follow the burst amount.
    const burst = lerp(a.burst, b.burst, t);
    this.particleMaterial.opacity = (this.particleBase ?? 0.08) + burst * 0.85;
    this.particles.scale.setScalar(0.55 + burst * 0.75);
    this.particles.rotation.y -= dt * 0.05;

    // Bokeh drift.
    this.bokeh.rotation.z += dt * 0.004;
    this.bokeh.position.x = -this.pointerEased.x * 0.8;
    this.bokeh.position.y = -this.pointerEased.y * 0.5;

    // Material easing toward the current preset.
    this.applyPreset(this.materialTarget, k);
  }

  resolve(stage) {
    const merged = this.mobile && stage.mobile ? { ...stage, ...stage.mobile } : stage;
    const anchored = this.anchorPos?.get(stage);
    return anchored ? { ...merged, ...anchored } : merged;
  }

  dispose() {
    this.disposed = true;
    this.stop();
    this.blocks?.dispose();
    this.disposables.forEach((d) => d.dispose());
    this.envMap?.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
