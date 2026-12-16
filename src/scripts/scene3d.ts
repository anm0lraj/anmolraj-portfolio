/**
 * Landing-page 3D scene, journey story.
 * A miniature map. On scroll a traveller moves along a route like a travel
 * film: the accent line draws behind it, landmarks rise at each stop
 * (joining Ramco, going full time, SRP, RXD, AI-assisted ERP, now), and the
 * camera follows, then pulls up to show the whole route.
 */
import * as THREE from 'three';

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (t: number) => t * t * (3 - 2 * t);
const band = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

const STOPS = [
  new THREE.Vector3(-15, 0, 9),
  new THREE.Vector3(-8, 0, 2.5),
  new THREE.Vector3(-1.5, 0, 7),
  new THREE.Vector3(4.5, 0, -0.5),
  new THREE.Vector3(11, 0, 4),
  new THREE.Vector3(15, 0, -6),
];
const PROJECT_STOPS = [2, 3, 4];
const TRAVEL_FROM = 0.1;
const TRAVEL_TO = 0.88;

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

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmall ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !isSmall;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(isSmall ? 55 : 40, 1, 0.1, 200);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x9a9aa0, 1.7);
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-12, 22, 14);
  sun.castShadow = !isSmall;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 22, bottom: -22, near: 1, far: 70 });
  sun.shadow.radius = 4;
  sun.shadow.bias = -0.0005;
  scene.add(hemi, sun);

  /* ---------- Colours from the site's tokens ---------- */
  const C = { paper: new THREE.Color(), surface: new THREE.Color(), rule: new THREE.Color(), ruleStrong: new THREE.Color(), ink: new THREE.Color(), accent: new THREE.Color(), muted: new THREE.Color() };
  const readPalette = () => {
    const cs = getComputedStyle(document.documentElement);
    const g = (v: string) => cs.getPropertyValue(v).trim();
    C.paper.set(g('--color-paper'));
    C.surface.set(g('--color-surface'));
    C.rule.set(g('--color-rule'));
    C.ruleStrong.set(g('--color-rule-strong'));
    C.ink.set(g('--color-ink'));
    C.accent.set(g('--color-accent'));
    C.muted.set(g('--color-muted'));
  };
  readPalette();

  /* ---------- Ground and grid ---------- */
  const groundMat = new THREE.MeshStandardMaterial({ roughness: 1 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const grid = new THREE.GridHelper(140, 70);
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.55;
  grid.position.y = 0.01;
  scene.add(grid);

  /* ---------- Route ---------- */
  const curve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-22, 0, 12),
      STOPS[0],
      new THREE.Vector3(-12, 0, 7),
      STOPS[1],
      new THREE.Vector3(-5.5, 0, 0),
      STOPS[2],
      new THREE.Vector3(2, 0, 7),
      STOPS[3],
      new THREE.Vector3(8, 0, -3),
      STOPS[4],
      new THREE.Vector3(15, 0, 3),
      STOPS[5],
    ],
    false,
    'catmullrom',
    0.4,
  );
  // u (0..1 along the route) at each stop
  const SAMPLES = 600;
  const pts = curve.getSpacedPoints(SAMPLES);
  const stopU = STOPS.map((s) => {
    let best = 0;
    let bd = Infinity;
    pts.forEach((p, i) => { const d = p.distanceToSquared(s); if (d < bd) { bd = d; best = i; } });
    return best / SAMPLES;
  });

  const dashed = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map((p) => p.clone().setY(0.03))), new THREE.LineDashedMaterial({ dashSize: 0.35, gapSize: 0.3, transparent: true, opacity: 0.8 }));
  dashed.computeLineDistances();
  scene.add(dashed);

  const TUBE_SEG = 500;
  const RAD_SEG = 8;
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, TUBE_SEG, 0.09, RAD_SEG, false), new THREE.MeshStandardMaterial({ roughness: 0.4, emissiveIntensity: 0.25 }));
  tube.position.y = 0.12;
  tube.castShadow = true;
  scene.add(tube);

  /* ---------- City blocks ---------- */
  const rand = (() => { let s = 21; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const blockCount = isSmall ? 260 : 520;
  const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.85 }), blockCount);
  blocks.castShadow = true;
  blocks.receiveShadow = true;
  const blockH: number[] = [];
  {
    const m = new THREE.Matrix4();
    const v = new THREE.Vector3();
    let n = 0;
    let guard = 0;
    while (n < blockCount && guard++ < 20000) {
      v.set((rand() - 0.5) * 70, 0, (rand() - 0.5) * 50);
      v.x = Math.round(v.x);
      v.z = Math.round(v.z);
      let near = Infinity;
      for (let i = 0; i < pts.length; i += 4) near = Math.min(near, pts[i].distanceToSquared(v));
      if (near < 3.6 * 3.6) continue;
      if (STOPS.some((s) => s.distanceToSquared(v) < 3.2 * 3.2)) continue;
      const h = 0.2 + Math.pow(rand(), 2.4) * (near > 64 ? 3.4 : 1.6);
      const w = 0.5 + rand() * 0.4;
      blockH.push(h);
      m.compose(v.clone().setY(h / 2), new THREE.Quaternion(), new THREE.Vector3(w, h, 0.5 + rand() * 0.4));
      blocks.setMatrixAt(n++, m);
    }
    blocks.count = n;
  }
  scene.add(blocks);

  /* ---------- Stops: rings + landmarks ---------- */
  const ringGeo = new THREE.RingGeometry(0.55, 0.72, 48);
  const rings = STOPS.map((s) => {
    const r = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true }));
    r.rotation.x = -Math.PI / 2;
    r.position.copy(s).setY(0.04);
    scene.add(r);
    return r;
  });

  const lmMat = new THREE.MeshStandardMaterial({ roughness: 0.55 });
  const lmAccent = new THREE.MeshStandardMaterial({ roughness: 0.45 });
  const box = new THREE.BoxGeometry(1, 1, 1);
  const addBox = (g: THREE.Group, x: number, y: number, z: number, w: number, h: number, d: number, accent = false) => {
    const m = new THREE.Mesh(box, accent ? lmAccent : lmMat);
    m.position.set(x, y + h / 2, z);
    m.scale.set(w, h, d);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };
  let plane: THREE.Group | null = null;
  const landmarks = STOPS.map((s, i) => {
    const g = new THREE.Group();
    g.position.copy(s).add(new THREE.Vector3(0, 0, -2.2));
    if (i === 0) {
      // the office: a tower with a lit floor
      addBox(g, 0, 0, 0, 1.6, 3.2, 1.6);
      addBox(g, 0, 2.2, 0, 1.64, 0.25, 1.64, true);
      addBox(g, 1.4, 0, 0.3, 1, 1.6, 1);
    } else if (i === 1) {
      // full time: a taller tower beside a smaller one
      addBox(g, -0.6, 0, 0, 1.4, 4.4, 1.4);
      addBox(g, 0.9, 0, 0.2, 1.1, 2.2, 1.1);
      addBox(g, -0.6, 4.4, 0, 0.9, 0.5, 0.9, true);
    } else if (i === 2) {
      // SRP: dense screens being stacked into order
      for (let k = 0; k < 4; k++) addBox(g, 0, k * 0.55, 0, 3 - k * 0.15, 0.22, 2 - k * 0.1, k === 3);
    } else if (i === 3) {
      // RXD: a component grid of blocks
      for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) addBox(g, x * 0.9, 0, z * 0.9, 0.7, 0.6 + ((x + 2) * (z + 3)) % 3 * 0.5, 0.7, x === 0 && z === 0);
    } else if (i === 4) {
      // AI-ERP + aviation: a runway and a small plane circling it
      addBox(g, 0, 0, 0, 4, 0.06, 0.9);
      addBox(g, -1.2, 0, -1.1, 0.8, 1.4, 0.8);
      const p = new THREE.Group();
      const body = addBox(p, 0, 0, 0, 1.4, 0.22, 0.22, true);
      body.position.y = 0;
      addBox(p, 0.05, -0.05, 0, 0.35, 0.06, 1.5, true).position.y = 0;
      addBox(p, -0.6, 0, 0, 0.2, 0.35, 0.06, true).position.y = 0.15;
      p.position.y = 2.4;
      g.add(p);
      plane = p;
    } else {
      // now: a fresh tower with an open top, still being built
      addBox(g, 0, 0, 0, 1.5, 2.6, 1.5);
      addBox(g, 0, 2.6, 0, 1.5, 0.12, 1.5, true);
      addBox(g, 0.55, 2.72, 0.55, 0.12, 0.9, 0.12);
      addBox(g, -0.55, 2.72, -0.55, 0.12, 0.9, 0.12);
    }
    g.scale.set(1, 0.001, 1);
    scene.add(g);
    return g;
  });

  /* ---------- Traveller ---------- */
  const traveller = new THREE.Group();
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.95, 24), new THREE.MeshStandardMaterial({ roughness: 0.3 }));
  head.rotation.z = -Math.PI / 2;
  head.position.y = 0.55;
  head.castShadow = true;
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 40), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.06;
  traveller.add(head, halo);
  scene.add(traveller);

  const paint = () => {
    scene.fog = new THREE.Fog(C.paper, isSmall ? 62 : 40, isSmall ? 130 : 95);
    groundMat.color.copy(C.paper);
    (grid.material as THREE.LineBasicMaterial).color.copy(C.rule);
    (dashed.material as THREE.LineDashedMaterial).color.copy(C.ruleStrong);
    const tm = tube.material as THREE.MeshStandardMaterial;
    tm.color.copy(C.accent);
    tm.emissive.copy(C.accent);
    const bc = new THREE.Color();
    for (let i = 0; i < blocks.count; i++) {
      bc.copy(C.surface).lerp(C.ruleStrong, Math.min(1, blockH[i] / 3) * 0.8);
      blocks.setColorAt(i, bc);
    }
    if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true;
    lmMat.color.copy(C.paper).lerp(C.surface, 0.6);
    lmAccent.color.copy(C.accent);
    (head.material as THREE.MeshStandardMaterial).color.copy(C.ink);
    (halo.material as THREE.MeshBasicMaterial).color.copy(C.accent);
  };
  paint();
  new MutationObserver(() => { readPalette(); paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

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
  const progress = () => {
    const r = section.getBoundingClientRect();
    return clamp01(-r.top / (r.height - window.innerHeight));
  };
  const at = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const camFollow = new THREE.Vector3();
  const lookFollow = new THREE.Vector3();
  const camOver = isSmall ? new THREE.Vector3(0, 62, 34) : new THREE.Vector3(2, 40, 30);
  const lookOver = isSmall ? new THREE.Vector3(0, 0, 0) : new THREE.Vector3(-3, 0, 1);
  const camPos = new THREE.Vector3().copy(camOver);
  const camLook = new THREE.Vector3().copy(lookOver);
  const tmp = new THREE.Vector3();
  const tmpCam = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();

  let running = false;
  let raf = 0;
  let t0 = 0;
  let sp = 0;
  let first = true;

  const frame = () => {
    raf = requestAnimationFrame(frame);
    const time = (performance.now() - t0) / 1000;
    sp += (progress() - sp) * 0.1;

    const heroFade = 1 - band(sp, 0.02, 0.08);
    heroEl.style.opacity = String(heroFade);
    heroEl.style.transform = `translateY(${-40 * (1 - heroFade)}px)`;
    heroEl.style.visibility = heroFade < 0.02 ? 'hidden' : 'visible';

    const u = smooth(band(sp, TRAVEL_FROM, TRAVEL_TO)) * 0.999;
    let ch = -1;
    if (sp > TRAVEL_FROM - 0.02) stopU.forEach((s, i) => { if (u >= s - 0.04) ch = i; });
    chapters.forEach((c, i) => c.classList.toggle('on', i === ch));

    // traveller
    curve.getPointAt(u, at);
    curve.getTangentAt(u, tangent);
    traveller.position.copy(at);
    traveller.rotation.y = Math.atan2(-tangent.z, tangent.x);
    traveller.position.y = Math.sin(time * 3) * 0.06;
    halo.scale.setScalar(1 + (Math.sin(time * 3) * 0.5 + 0.5) * 0.4);
    traveller.visible = sp > TRAVEL_FROM - 0.03;

    // drawn route
    tube.geometry.setDrawRange(0, Math.floor(u * TUBE_SEG) * RAD_SEG * 6);

    // stops and landmarks
    stopU.forEach((s, i) => {
      const k = ease(band(u, s - 0.09, s - 0.01));
      landmarks[i].scale.y = Math.max(0.001, k);
      const mat = rings[i].material as THREE.MeshBasicMaterial;
      mat.color.copy(u >= s - 0.01 ? C.accent : C.ruleStrong);
      mat.opacity = 0.5 + k * 0.5;
    });
    if (plane) {
      const a = time * 0.6;
      (plane as THREE.Group).position.set(Math.cos(a) * 2.6, 2.4 + Math.sin(a * 2) * 0.2, Math.sin(a) * 2.6);
      (plane as THREE.Group).rotation.y = -a - Math.PI / 2;
      (plane as THREE.Group).rotation.z = 0.25;
    }

    // camera: overview → follow (behind, above, to the side) → overview of the finished route
    side.crossVectors(tangent, up).normalize();
    const back = isSmall ? 10 : 11;
    camFollow.copy(at).addScaledVector(tangent, -back).addScaledVector(up, isSmall ? 9 : 7).addScaledVector(side, isSmall ? 1.5 : 4);
    lookFollow.copy(at).addScaledVector(tangent, 5).addScaledVector(side, isSmall ? 0 : -1.6);
    const into = ease(band(sp, 0.04, TRAVEL_FROM + 0.04));
    const out = ease(band(sp, TRAVEL_TO + 0.02, 0.98));
    tmpCam.copy(camOver).lerp(camFollow, into).lerp(camOver, out);
    tmpLook.copy(lookOver).lerp(lookFollow, into).lerp(lookOver, out);
    tmpCam.x += pointer.x * 1.2;
    tmpCam.y += -pointer.y * 0.8;
    const lerpK = first ? 1 : 0.08;
    camPos.lerp(tmpCam, lerpK);
    camLook.lerp(tmpLook, lerpK);
    first = false;
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // project labels at their landmarks once reached
    labels.forEach((l, i) => {
      const si = PROJECT_STOPS[i];
      const on = u >= stopU[si] - 0.01;
      tmp.copy(landmarks[si].position).setY(isSmall ? 3.2 : 3.6);
      tmp.project(camera);
      const behind = tmp.z > 1;
      const x = (tmp.x * 0.5 + 0.5) * stage.clientWidth - l.offsetWidth / 2;
      const y = (-tmp.y * 0.5 + 0.5) * stage.clientHeight - l.offsetHeight;
      const cx = Math.max(12, Math.min(x, stage.clientWidth - l.offsetWidth - 12));
      l.style.transform = `translate(${cx}px, ${y}px)`;
      const show = on && !behind && y > 60 && y < stage.clientHeight * 0.62 && x > 0 && x + l.offsetWidth < stage.clientWidth;
      l.classList.toggle('on', show);
      l.tabIndex = show ? 0 : -1;
    });

    renderer.render(scene, camera);
  };

  const start = () => { if (!running) { running = true; if (!t0) t0 = performance.now(); frame(); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? start() : stop())).observe(section);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();
}
