/**
 * Landing-page 3D scene: interface tiles in chaos assemble into three stacked
 * product screens as the visitor scrolls. Loaded only when WebGL works and
 * motion is allowed; otherwise the section stays plain HTML.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

type Kind = 'bar' | 'panel' | 'accent' | 'line' | 'chip';
type Rect = [number, number, number, number, Kind]; // gx, gz, gw, gd on a 12 x 8 grid

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const band = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

/* Abstract layouts, one per case study. Shapes only: no real product screens. */
function srpLayout(): Rect[] {
  const r: Rect[] = [[0, 0, 12, 0.9, 'bar'], [0, 0.9, 2.2, 7.1, 'panel']];
  for (let i = 0; i < 6; i++) r.push([0.3, 1.4 + i * 0.7, 1.6, 0.35, 'line']);
  r.push([2.6, 1.2, 6.6, 0.55, 'line'], [9.6, 1.2, 2.1, 0.55, 'accent']);
  for (let i = 0; i < 6; i++) {
    r.push([2.6, 2.1 + i * 0.95, 9.1, 0.75, 'panel']);
    r.push([2.9, 2.3 + i * 0.95, 2.4, 0.35, 'line'], [6, 2.3 + i * 0.95, 1.6, 0.35, 'line'], [10.2, 2.3 + i * 0.95, 1.2, 0.35, i % 3 === 0 ? 'accent' : 'chip']);
  }
  return r;
}

function rxdLayout(): Rect[] {
  const r: Rect[] = [[0, 0, 12, 0.9, 'bar']];
  for (let row = 0; row < 2; row++) {
    for (let c = 0; c < 4; c++) {
      const x = 0.4 + c * 2.9;
      const z = 1.3 + row * 3.35;
      r.push([x, z, 2.6, 3, 'panel']);
      r.push([x + 0.3, z + 0.4, 2, 0.5, (row + c) % 3 === 0 ? 'accent' : 'chip']);
      r.push([x + 0.3, z + 1.2, 1.6, 0.3, 'line'], [x + 0.3, z + 1.7, 1.1, 0.3, 'line']);
    }
  }
  return r;
}

function aiLayout(): Rect[] {
  const r: Rect[] = [[0, 0, 12, 0.9, 'bar']];
  for (let i = 0; i < 5; i++) r.push([0.4, 1.4 + i * 1.25, 1.6, 0.3, 'line'], [0.4, 1.8 + i * 1.25, 6.4, 0.6, 'panel']);
  r.push([0.4, 7.6 - 0.15, 2, 0.4, 'accent']);
  r.push([7.4, 1.2, 4.3, 6.6, 'panel']);
  const bubbles: [number, number, Kind][] = [[3, 0.6, 'chip'], [2.4, 0.6, 'accent'], [3.4, 0.9, 'chip'], [2, 0.6, 'accent']];
  let z = 1.5;
  bubbles.forEach(([w, d, k], i) => {
    r.push([i % 2 ? 11.4 - w : 7.7, z, w, d, k]);
    z += d + 0.35;
  });
  r.push([7.7, 6.9, 3.7, 0.55, 'line']);
  return r;
}

export function initScene3D() {
  const section = document.querySelector<HTMLElement>('[data-s3]');
  const canvas = section?.querySelector<HTMLCanvasElement>('[data-s3-canvas]');
  if (!section || !canvas) return;

  const probe = document.createElement('canvas');
  if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return;

  section.classList.add('is-3d');
  const stage = section.querySelector<HTMLElement>('.s3-stage')!;
  const heroEl = section.querySelector<HTMLElement>('[data-s3-hero]')!;
  const chapters = [...section.querySelectorAll<HTMLElement>('[data-s3-chapter]')];
  const labels = [...section.querySelectorAll<HTMLAnchorElement>('[data-s3-label]')];
  const isSmall = window.matchMedia('(max-width: 56rem)').matches;

  /* ---------- Renderer, scene, camera ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmall ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(isSmall ? 50 : 38, 1, 0.1, 100);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x444466, 1.4);
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(6, 10, 8);
  const rim = new THREE.DirectionalLight(0x9db0ff, 1.2);
  rim.position.set(-8, 4, -6);
  scene.add(hemi, key, rim);

  const pivot = new THREE.Group();
  scene.add(pivot);

  /* ---------- Colours from the site's tokens ---------- */
  const palette = { paper: new THREE.Color(), ink: new THREE.Color(), accent: new THREE.Color(), surface: new THREE.Color(), rule: new THREE.Color() };
  const readPalette = () => {
    const cs = getComputedStyle(document.documentElement);
    const get = (v: string) => cs.getPropertyValue(v).trim();
    palette.paper.set(get('--color-paper'));
    palette.ink.set(get('--color-ink'));
    palette.accent.set(get('--color-accent'));
    palette.surface.set(get('--color-surface'));
    palette.rule.set(get('--color-rule-strong'));
    scene.fog = new THREE.Fog(palette.paper, 16, 34);
  };

  /* ---------- Tiles ---------- */
  const layers = [srpLayout(), rxdLayout(), aiLayout()];
  const W = 6.4;
  const D = 4.3;
  const toLocal = (gx: number, gz: number, gw: number, gd: number) => ({
    x: (gx + gw / 2) / 12 * W - W / 2,
    z: (gz + gd / 2) / 8 * D - D / 2,
    w: (gw / 12) * W * 0.96,
    d: (gd / 8) * D * 0.92,
  });

  interface Tile { layer: number; kind: Kind; x: number; z: number; w: number; d: number; h: number; lift: number; cx: number; cy: number; cz: number; rx: number; ry: number; rz: number; delay: number; phase: number }
  const tiles: Tile[] = [];
  const rand = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

  layers.forEach((rects, li) => {
    rects.forEach(([gx, gz, gw, gd, kind]) => {
      const l = toLocal(gx, gz, gw, gd);
      const raised = kind !== 'panel' && kind !== 'bar';
      const spreadX = isSmall ? 6 : 11;
      tiles.push({
        layer: li, kind, ...l,
        h: kind === 'panel' ? 0.07 : kind === 'bar' ? 0.09 : 0.06,
        lift: raised ? 0.09 : 0.04,
        // Desktop keeps most of the chaos clear of the name on the left; a few drift far behind it
        ...(isSmall
          ? { cx: (rand() - 0.5) * spreadX * 2, cy: (rand() - 0.5) * 11 + 1.5, cz: (rand() - 0.5) * 8 - 3 }
          : rand() < 0.85
            ? { cx: -1.5 + rand() * 13, cy: (rand() - 0.5) * 10 + 0.5, cz: (rand() - 0.5) * 9 - 2 }
            : { cx: (rand() - 0.5) * 22, cy: (rand() - 0.5) * 10, cz: -8 - rand() * 5 }),
        rx: (rand() - 0.5) * Math.PI * 1.6,
        ry: (rand() - 0.5) * Math.PI * 1.6,
        rz: (rand() - 0.5) * Math.PI * 1.6,
        delay: rand(),
        phase: rand() * Math.PI * 2,
      });
    });
  });

  const geo = new RoundedBoxGeometry(1, 1, 1, 2, 0.12);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.05 });
  const mesh = new THREE.InstancedMesh(geo, mat, tiles.length);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  pivot.add(mesh);

  // One translucent plate per layer: the "screen" the tiles land on
  const plateMat = layers.map(() => new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.1, transparent: true, opacity: 0 }));
  const plates = layers.map((_, i) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(W + 0.35, 0.05, D + 0.35, 3, 0.12), plateMat[i]);
    m.userData.index = i;
    pivot.add(m);
    return m;
  });

  const colourTiles = () => {
    const c = new THREE.Color();
    tiles.forEach((t, i) => {
      if (t.kind === 'bar') c.copy(palette.ink);
      else if (t.kind === 'accent') c.copy(palette.accent);
      else if (t.kind === 'panel') c.copy(palette.surface).lerp(palette.paper, 0.35);
      else if (t.kind === 'chip') c.copy(palette.rule);
      else c.copy(palette.rule).lerp(palette.ink, 0.25);
      mesh.setColorAt(i, c);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    plateMat.forEach((m) => m.color.copy(palette.paper).lerp(palette.surface, 0.5));
  };
  readPalette();
  colourTiles();
  new MutationObserver(() => { readPalette(); colourTiles(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- Layout ---------- */
  const resize = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  /* ---------- Input ---------- */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hot = -1;
  let labelsOn = false;
  canvas.style.pointerEvents = 'auto';
  canvas.addEventListener('pointermove', (e) => {
    if (!labelsOn) return;
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(plates)[0];
    hot = hit ? (hit.object.userData.index as number) : -1;
    canvas.style.cursor = hot >= 0 ? 'pointer' : '';
    labels.forEach((l, i) => l.classList.toggle('hot', i === hot));
  });
  canvas.addEventListener('click', () => {
    if (labelsOn && hot >= 0) window.location.href = labels[hot].href;
  });

  /* ---------- Frame ---------- */
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const qChaos = new THREE.Quaternion();
  const e3 = new THREE.Euler();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const identity = new THREE.Quaternion();

  const camFrom = new THREE.Vector3(0, 1.5, isSmall ? 20 : 17);
  const camTo = isSmall ? new THREE.Vector3(8.6, 12.2, 16.2) : new THREE.Vector3(7.8, 7.4, 10);
  // Where the camera aims: as the screens assemble, they slide right on desktop
  // (chapter copy sits bottom-left) and up on mobile (copy sits below).
  const lookFrom = new THREE.Vector3(0, 0.4, 0);
  const lookTo = isSmall ? new THREE.Vector3(0.6, -2.4, 0) : new THREE.Vector3(-1.7, -0.2, 0);
  const look = new THREE.Vector3();

  const progress = () => {
    const r = section.getBoundingClientRect();
    return clamp01(-r.top / (r.height - window.innerHeight));
  };

  let running = false;
  let raf = 0;
  let t0 = 0;
  let smoothP = 0;

  const frame = () => {
    raf = requestAnimationFrame(frame);
    const time = (performance.now() - t0) / 1000;
    const p = progress();
    smoothP += (p - smoothP) * 0.12;
    const sp = smoothP;

    // HTML layers
    const heroFade = 1 - band(sp, 0.03, 0.12);
    heroEl.style.opacity = String(heroFade);
    heroEl.style.transform = `translateY(${-40 * (1 - heroFade)}px)`;
    heroEl.style.visibility = heroFade < 0.02 ? 'hidden' : 'visible';
    const ch = sp < 0.12 ? -1 : sp < 0.36 ? 0 : sp < 0.56 ? 1 : sp < 0.76 ? 2 : 3;
    chapters.forEach((c, i) => c.classList.toggle('on', i === ch));

    // Camera and pivot
    const camT = ease(band(sp, 0.1, 0.7));
    camera.position.lerpVectors(camFrom, camTo, camT);
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    camera.position.x += pointer.x * 0.8;
    camera.position.y += -pointer.y * 0.5;
    look.lerpVectors(lookFrom, lookTo, camT);
    camera.lookAt(look);
    const orbit = band(sp, 0.78, 1);
    pivot.rotation.y = (1 - camT) * time * 0.06 + orbit * 0.5;

    // Layers: tight stack once assembled, then pulled apart
    const spread = 0.35 + 1.45 * ease(band(sp, 0.6, 0.8));
    const plateOpacity = band(sp, 0.42, 0.62);

    plates.forEach((pl, i) => {
      pl.position.set(0, (i - 1) * -spread, 0);
      (pl.material as THREE.MeshStandardMaterial).opacity = plateOpacity * 0.92;
      pl.visible = plateOpacity > 0.01;
    });

    tiles.forEach((t, i) => {
      const a = ease(band(sp, 0.12 + t.delay * 0.18, 0.4 + t.delay * 0.18));
      const drift = 1 - a;
      const fy = (t.layer - 1) * -spread + t.lift + t.h / 2;
      pos.set(
        t.cx + Math.sin(time * 0.4 + t.phase) * 0.35 * drift,
        t.cy + Math.cos(time * 0.35 + t.phase) * 0.35 * drift,
        t.cz,
      );
      tmp.set(t.x, fy, t.z);
      pos.lerp(tmp, a);
      e3.set(t.rx + time * 0.1 * drift, t.ry + time * 0.08 * drift, t.rz);
      qChaos.setFromEuler(e3);
      q.slerpQuaternions(qChaos, identity, a);
      scl.set(t.w, t.h, t.d);
      m4.compose(pos, q, scl);
      mesh.setMatrixAt(i, m4);
    });
    mesh.instanceMatrix.needsUpdate = true;

    // Labels pinned to each layer's right edge
    labelsOn = sp > 0.8;
    labels.forEach((l, i) => {
      tmp.set(W / 2 + 0.2, (i - 1) * -spread, D / 2 - 0.4);
      pivot.localToWorld(tmp);
      tmp.project(camera);
      const x = (tmp.x * 0.5 + 0.5) * stage.clientWidth;
      const y = (-tmp.y * 0.5 + 0.5) * stage.clientHeight;
      const leftSide = Math.min(isSmall ? x : x + 12, stage.clientWidth - l.offsetWidth - 16);
      l.style.transform = `translate(${leftSide}px, ${y - l.offsetHeight / 2}px)`;
      l.classList.toggle('on', labelsOn);
      l.tabIndex = labelsOn ? 0 : -1;
    });

    renderer.render(scene, camera);
  };

  const start = () => { if (!running) { running = true; if (!t0) t0 = performance.now(); frame(); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? start() : stop())).observe(section);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : progress() < 1 && start()));
  start();
}
