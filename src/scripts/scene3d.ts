/**
 * Landing-page 3D scene, palette story.
 * Hundreds of near-duplicate colour chips drift in chaos. On scroll the
 * duplicates merge away and the rest sort into colour families, the families
 * close into a swatch fan, one blue is lifted out as the primary, and three
 * strips carry the case studies.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const band = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

/* Families: hue (deg), peak saturation. Index 1 is the site's blue. */
const FAMILIES: [number, number][] = [
  [220, 0.06], // neutral
  [227, 0.92], // blue
  [182, 0.62], // teal
  [146, 0.5], // green
  [38, 0.88], // amber
  [4, 0.74], // red
  [266, 0.6], // violet
];
const STEPS = 9; // 100 .. 900
const PRIMARY = { family: 1, step: 4 }; // blue 500
const PROJECT_STRIPS = [1, 3, 5];

function shade(f: number, j: number, out: THREE.Color) {
  const [h, s] = FAMILIES[f];
  const l = 0.95 - (j / (STEPS - 1)) * 0.78;
  const sat = s * (1 - Math.abs(j - 4) / 10);
  out.setHSL(h / 360, sat, l, THREE.SRGBColorSpace);
  if (f === PRIMARY.family && j === PRIMARY.step) out.set('#315efb');
  return out;
}

export function initWorld() {
  const host = document.querySelector<HTMLElement>('[data-world]');
  const canvas = host?.querySelector<HTMLCanvasElement>('[data-world-canvas]');
  const sortSec = document.querySelector<HTMLElement>('[data-p-sort]');
  const primSec = document.querySelector<HTMLElement>('[data-p-primary]');
  if (!host || !canvas || !sortSec || !primSec) return;
  const probe = document.createElement('canvas');
  if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return;

  host.classList.add('is-3d');
  const stage = host;
  const tag = document.querySelector<HTMLElement>('[data-p-tag]');
  const chapters = [...document.querySelectorAll<HTMLElement>('[data-p-step]')];
  const labels: HTMLAnchorElement[] = [];
  const isSmall = window.matchMedia('(max-width: 56rem)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmall ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(isSmall ? 50 : 38, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a90, 2.1));
  const key = new THREE.DirectionalLight(0xffffff, 1.1);
  key.position.set(4, 8, 10);
  scene.add(key);
  const pivot = new THREE.Group();
  scene.add(pivot);

  /* ---------- Chips ---------- */
  interface Chip { f: number; j: number; extra: boolean; base: THREE.Color; cx: number; cy: number; cz: number; rx: number; ry: number; rz: number; delay: number; phase: number }
  const chips: Chip[] = [];
  const rand = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const chaos = () =>
    isSmall
      ? { cx: (rand() - 0.5) * 12, cy: (rand() - 0.5) * 13 + 1.5, cz: (rand() - 0.5) * 8 - 3 }
      : rand() < 0.85
        ? { cx: -1.5 + rand() * 13, cy: (rand() - 0.5) * 10 + 0.5, cz: (rand() - 0.5) * 9 - 2 }
        : { cx: (rand() - 0.5) * 22, cy: (rand() - 0.5) * 10, cz: -8 - rand() * 5 };
  const spin = () => ({ rx: (rand() - 0.5) * Math.PI * 1.8, ry: (rand() - 0.5) * Math.PI * 1.8, rz: (rand() - 0.5) * Math.PI * 1.8 });

  FAMILIES.forEach((_, f) => {
    for (let j = 0; j < STEPS; j++) {
      chips.push({ f, j, extra: false, base: shade(f, j, new THREE.Color()), ...chaos(), ...spin(), delay: rand(), phase: rand() * 6.28 });
    }
  });
  // Near-duplicates: the mismatched tokens that get merged away
  const extras = isSmall ? 70 : 150;
  for (let k = 0; k < extras; k++) {
    const f = Math.floor(rand() * FAMILIES.length);
    const j = Math.floor(rand() * STEPS);
    const c = shade(f, j, new THREE.Color());
    const hsl = { h: 0, s: 0, l: 0 };
    c.getHSL(hsl);
    c.setHSL(hsl.h + (rand() - 0.5) * 0.04, clamp01(hsl.s + (rand() - 0.5) * 0.2), clamp01(hsl.l + (rand() - 0.5) * 0.08));
    chips.push({ f, j, extra: true, base: c, ...chaos(), ...spin(), delay: rand(), phase: rand() * 6.28 });
  }
  const primaryIndex = PRIMARY.family * STEPS + PRIMARY.step;

  const geo = new RoundedBoxGeometry(1, 1, 1, 2, 0.08);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0 });
  const mesh = new THREE.InstancedMesh(geo, mat, chips.length);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  pivot.add(mesh);

  /* ---------- Layout targets ---------- */
  const CHIP_W = 1.0;
  const CHIP_H = 0.56;
  const GAP_Y = 0.6;
  const FAN_PIVOT = new THREE.Vector3(0, -3.3, 0);
  const gridPos = (f: number, j: number, v: THREE.Vector3) => v.set((f - 3) * 1.18, 2.4 - j * 0.66, 0);
  const fanAngle = (f: number, open: number) => -(f - 3) * 0.19 * open;
  const fanPos = (f: number, j: number, open: number, lift: number, v: THREE.Vector3) => {
    const a = fanAngle(f, open);
    const ly = 0.9 + (STEPS - 1 - j) * GAP_Y;
    return v.set(FAN_PIVOT.x - Math.sin(a) * ly, FAN_PIVOT.y + Math.cos(a) * ly, f * 0.05 + lift);
  };

  /* ---------- Resize, input ---------- */
  const resize = () => {
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    camera.aspect = stage.clientWidth / stage.clientHeight;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  /* ---------- Frame ---------- */
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const qa = new THREE.Quaternion();
  const qb = new THREE.Quaternion();
  const e3 = new THREE.Euler();
  const pos = new THREE.Vector3();
  const tA = new THREE.Vector3();
  const tB = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const col = new THREE.Color();
  const grey = new THREE.Color();
  const zAxis = new THREE.Vector3(0, 0, 1);

  const camFrom = new THREE.Vector3(0, 0.6, isSmall ? 21 : 16);
  const camTo = isSmall ? new THREE.Vector3(1.0, 1.4, 21.5) : new THREE.Vector3(2.4, 1.0, 14.8);
  const lookFrom = new THREE.Vector3(0, 0.3, 0);
  const lookTo = isSmall ? new THREE.Vector3(0, -2.6, 0) : new THREE.Vector3(-2.7, -0.5, 0);
  const look = new THREE.Vector3();
  const primaryAt = isSmall ? new THREE.Vector3(0.2, 1.6, 4) : new THREE.Vector3(1.6, 1.4, 4.5);

  const progress = () => {
    const y = window.scrollY;
    const a = sortSec.getBoundingClientRect().top + y;
    const b = primSec.getBoundingClientRect().top + y;
    const end = primSec.getBoundingClientRect().bottom + y - window.innerHeight;
    if (y < a) return 0.12 * clamp01(y / Math.max(1, a));
    if (y < b) return 0.12 + 0.36 * clamp01((y - a) / Math.max(1, b - a));
    return 0.48 + 0.52 * clamp01((y - b) / Math.max(1, end - b));
  };
  const visible = () => primSec.getBoundingClientRect().bottom > 0;
  const place = (el: HTMLElement, v: THREE.Vector3, dx: number) => {
    v.project(camera);
    const x = (v.x * 0.5 + 0.5) * stage.clientWidth + dx;
    const y = (-v.y * 0.5 + 0.5) * stage.clientHeight;
    const cx = Math.max(12, Math.min(x, stage.clientWidth - el.offsetWidth - 16));
    el.style.transform = `translate(${cx}px, ${y - el.offsetHeight / 2}px)`;
  };

  let running = false;
  let raf = 0;
  let t0 = 0;
  let sp = 0;

  const frame = () => {
    raf = requestAnimationFrame(frame);
    const time = (performance.now() - t0) / 1000;
    sp += (progress() - sp) * 0.12;

    const shown = visible();
    host.style.opacity = shown ? '1' : '0';
    if (!shown) return;
    const ch = sp < 0.3 ? 0 : sp < 0.58 ? 1 : sp < 0.8 ? 2 : 3;
    chapters.forEach((c, i) => c.classList.toggle('on', i === ch));

    const camT = ease(band(sp, 0.1, 0.62));
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    camera.position.lerpVectors(camFrom, camTo, camT);
    camera.position.x += pointer.x * 0.9;
    camera.position.y += -pointer.y * 0.5;
    look.lerpVectors(lookFrom, lookTo, camT);
    camera.lookAt(look);
    pivot.rotation.y = (1 - camT) * Math.sin(time * 0.2) * 0.25 + Math.sin(time * 0.5) * 0.04 * camT;

    const fan = ease(band(sp, 0.46, 0.62));
    const lift = ease(band(sp, 0.6, 0.74)) * (1 - ease(band(sp, 0.8, 0.92)));
    const final = ease(band(sp, 0.8, 0.94));
    const open = 1 + final * 0.55;

    chips.forEach((c, i) => {
      const a = ease(band(sp, 0.13 + c.delay * 0.14, 0.32 + c.delay * 0.14));
      const drift = 1 - a;

      // chaos
      pos.set(
        c.cx + Math.sin(time * 0.4 + c.phase) * 0.4 * drift,
        c.cy + Math.cos(time * 0.33 + c.phase) * 0.4 * drift,
        c.cz,
      );
      e3.set(c.rx + time * 0.15 * drift, c.ry + time * 0.12 * drift, c.rz);
      qa.setFromEuler(e3);

      // grid then fan
      gridPos(c.f, c.j, tA);
      const projectStrip = PROJECT_STRIPS.includes(c.f);
      fanPos(c.f, c.j, open, projectStrip ? final * 0.5 : 0, tB);
      tA.lerp(tB, fan);
      pos.lerp(tA, a);
      qb.setFromAxisAngle(zAxis, fanAngle(c.f, open) * fan);
      q.slerpQuaternions(qa, qb, a);

      let sx = CHIP_W;
      let sy = CHIP_H;
      let sz = 0.08;
      const s0 = 0.62 + 0.38 * a;
      if (c.extra) {
        const gone = 1 - band(sp, 0.26 + c.delay * 0.16, 0.36 + c.delay * 0.16);
        sx *= s0 * gone; sy *= s0 * gone; sz *= gone;
      } else {
        sx *= s0; sy *= s0;
      }

      // the primary chip lifts out, turns to face you and grows
      if (i === primaryIndex) {
        pos.lerp(primaryAt, lift);
        q.slerp(qb.identity(), lift);
        const g = 1 + lift * 1.6;
        sx *= g; sy *= g * 1.5; sz *= 1 + lift;
      }

      // dim everything but the blue family while the primary is chosen,
      // then everything but the three project strips
      col.copy(c.base);
      const dimPrimary = c.f === PRIMARY.family ? 0 : lift * 0.75;
      const dimFinal = projectStrip ? 0 : final * 0.6;
      const dim = Math.max(dimPrimary, dimFinal);
      if (dim > 0) {
        const hsl = { h: 0, s: 0, l: 0 };
        c.base.getHSL(hsl);
        grey.setHSL(hsl.h, hsl.s * 0.12, 0.5 + hsl.l * 0.42);
        col.lerp(grey, dim);
      }
      mesh.setColorAt(i, col);

      scl.set(sx, sy, sz);
      m4.compose(pos, q, scl);
      mesh.setMatrixAt(i, m4);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    // HTML: primary tag beside the lifted chip, project labels at strip tips
    if (tag) {
      tag.classList.toggle('on', lift > 0.6);
      tA.copy(primaryAt).add(tB.set(1.5, 0.3, 0));
      pivot.localToWorld(tA);
      place(tag, tA, 8);
    }
    const labelsOn = final > 0.6;
    labels.forEach((l, i) => {
      const f = PROJECT_STRIPS[i];
      if (isSmall) {
        // phones: a tidy list under the fan instead of crowded strip tips
        tA.copy(FAN_PIVOT);
        pivot.localToWorld(tA);
        tA.project(camera);
        const y = (-tA.y * 0.5 + 0.5) * stage.clientHeight + 28 + i * (l.offsetHeight + 8);
        l.style.transform = `translate(${(stage.clientWidth - l.offsetWidth) / 2}px, ${y}px)`;
      } else {
        fanPos(f, -0.6, open, 0.5, tA);
        pivot.localToWorld(tA);
        place(l, tA, -l.offsetWidth / 2);
      }
      l.classList.toggle('on', labelsOn);
      l.tabIndex = labelsOn ? 0 : -1;
    });

    renderer.render(scene, camera);
  };

  const start = () => { if (!running) { running = true; if (!t0) t0 = performance.now(); frame(); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();
}
