/**
 * The journey world: one 3D paper map fixed behind the whole home page.
 * Each scene on the page is a stop. Scrolling between scenes flies a paper
 * plane along the route, draws the route line behind it, raises the stop's
 * landmark and moves the camera, so the page reads as one continuous trip.
 */
import * as THREE from 'three';

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const band = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Physical stops on the map: departure, intern, full time, SRP, RXD, AI-ERP, next
const STOPS = [
  new THREE.Vector3(-24, 0, 10),
  new THREE.Vector3(-15, 0, 4),
  new THREE.Vector3(-7, 0, 9),
  new THREE.Vector3(0, 0, 2),
  new THREE.Vector3(8, 0, 8),
  new THREE.Vector3(15, 0, 0),
  new THREE.Vector3(23, 0, -7),
];

export function initWorld() {
  const host = document.querySelector<HTMLElement>('[data-world]');
  const canvas = host?.querySelector<HTMLCanvasElement>('[data-world-canvas]');
  if (!host || !canvas) return;
  const probe = document.createElement('canvas');
  if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return;

  const scenes = [...document.querySelectorAll<HTMLElement>('[data-stop]')];
  const isSmall = window.matchMedia('(max-width: 56rem)').matches;
  host.classList.add('is-3d');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmall ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !isSmall;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(isSmall ? 52 : 38, 1, 0.1, 220);

  scene.add(new THREE.HemisphereLight(0xfff6e6, 0x8c7f6a, 1.9));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.7);
  sun.position.set(-14, 26, 16);
  sun.castShadow = !isSmall;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 30, bottom: -30, near: 1, far: 90 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  /* ---------- palette ---------- */
  const C = { paper: new THREE.Color(), paper2: new THREE.Color(), surface: new THREE.Color(), rule: new THREE.Color(), ruleStrong: new THREE.Color(), ink: new THREE.Color(), route: new THREE.Color(), sea: new THREE.Color(), sun: new THREE.Color(), sky: new THREE.Color() };
  const read = () => {
    const cs = getComputedStyle(document.documentElement);
    const g = (v: string) => cs.getPropertyValue(v).trim();
    C.paper.set(g('--color-paper'));
    C.paper2.set(g('--paper-2'));
    C.surface.set(g('--color-surface'));
    C.rule.set(g('--color-rule'));
    C.ruleStrong.set(g('--color-rule-strong'));
    C.ink.set(g('--color-ink'));
    C.route.set(g('--ink-route'));
    C.sea.set(g('--ink-sea'));
    C.sun.set(g('--ink-sun'));
    C.sky.set(g('--ink-sky'));
  };
  read();

  /* ---------- ground, grid, water ---------- */
  const groundMat = new THREE.MeshStandardMaterial({ roughness: 1 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const grid = new THREE.GridHelper(220, 110);
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.6;
  grid.position.y = 0.01;
  scene.add(grid);

  const waterMat = new THREE.MeshStandardMaterial({ roughness: 0.3 });
  const lakes: [number, number, number][] = [[-10, -9, 5], [6, -8, 4], [-20, -4, 3], [27, 6, 5], [-2, 15, 3.5]];
  lakes.forEach(([x, z, r]) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), waterMat);
    m.rotation.x = -Math.PI / 2;
    m.scale.set(1.4, 1, 1);
    m.position.set(x, 0.02, z);
    m.receiveShadow = true;
    scene.add(m);
  });

  /* ---------- route ---------- */
  const curve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-32, 0, 14),
      STOPS[0],
      new THREE.Vector3(-19, 0, 9),
      STOPS[1],
      new THREE.Vector3(-11, 0, 1),
      STOPS[2],
      new THREE.Vector3(-3, 0, 9),
      STOPS[3],
      new THREE.Vector3(4, 0, 1),
      STOPS[4],
      new THREE.Vector3(12, 0, 7),
      STOPS[5],
      new THREE.Vector3(19, 0, -6),
      STOPS[6],
      new THREE.Vector3(30, 0, -12),
    ],
    false,
    'catmullrom',
    0.45,
  );
  const N = 900;
  const pts = curve.getSpacedPoints(N);
  const stopU = STOPS.map((s) => {
    let best = 0;
    let bd = Infinity;
    pts.forEach((p, i) => { const d = p.distanceToSquared(s); if (d < bd) { bd = d; best = i; } });
    return best / N;
  });

  const dashed = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map((p) => p.clone().setY(0.04))), new THREE.LineDashedMaterial({ dashSize: 0.4, gapSize: 0.35 }));
  dashed.computeLineDistances();
  scene.add(dashed);

  const SEG = 700;
  const RAD = 8;
  const tubeMat = new THREE.MeshStandardMaterial({ roughness: 0.45 });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, SEG, 0.13, RAD, false), tubeMat);
  tube.position.y = 0.13;
  tube.castShadow = true;
  scene.add(tube);

  /* ---------- paper-cut town ---------- */
  const rand = (() => { let s = 33; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const count = isSmall ? 320 : 640;
  const blockMat = new THREE.MeshStandardMaterial({ roughness: 0.9 });
  const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), blockMat, count);
  blocks.castShadow = true;
  blocks.receiveShadow = true;
  const kinds: number[] = [];
  {
    const m = new THREE.Matrix4();
    const v = new THREE.Vector3();
    let n = 0;
    let guard = 0;
    while (n < count && guard++ < 40000) {
      v.set(Math.round((rand() - 0.5) * 100), 0, Math.round((rand() - 0.5) * 60));
      let near = Infinity;
      for (let i = 0; i < pts.length; i += 5) near = Math.min(near, pts[i].distanceToSquared(v));
      if (near < 3.4 * 3.4) continue;
      if (STOPS.some((s) => s.distanceToSquared(v) < 4.2 * 4.2)) continue;
      if (lakes.some(([x, z, r]) => (v.x - x) ** 2 / 1.96 + (v.z - z) ** 2 < (r + 0.8) ** 2)) continue;
      const h = 0.3 + Math.pow(rand(), 2.4) * (near > 80 ? 3.2 : 1.4);
      m.compose(v.clone().setY(h / 2), new THREE.Quaternion(), new THREE.Vector3(0.55 + rand() * 0.4, h, 0.55 + rand() * 0.4));
      blocks.setMatrixAt(n, m);
      kinds.push(rand() < 0.07 ? 1 + Math.floor(rand() * 3) : 0);
      n++;
    }
    blocks.count = n;
  }
  scene.add(blocks);

  /* ---------- landmarks ---------- */
  const lmPaper = new THREE.MeshStandardMaterial({ roughness: 0.7 });
  const lmRoute = new THREE.MeshStandardMaterial({ roughness: 0.5 });
  const lmSea = new THREE.MeshStandardMaterial({ roughness: 0.5 });
  const lmSun = new THREE.MeshStandardMaterial({ roughness: 0.5 });
  const box = new THREE.BoxGeometry(1, 1, 1);
  const add = (g: THREE.Object3D, mat: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number) => {
    const m = new THREE.Mesh(box, mat);
    m.position.set(x, y + h / 2, z);
    m.scale.set(w, h, d);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };
  let circling: THREE.Group | null = null;
  const landmarks = STOPS.map((s, i) => {
    const g = new THREE.Group();
    g.position.copy(s).add(new THREE.Vector3(0.5, 0, -2.6));
    if (i === 0) {
      add(g, lmPaper, 0, 0, 0.8, 7, 0.05, 1.2); // runway
      for (let k = -3; k <= 3; k++) add(g, lmSun, k, 0.05, 0.8, 0.4, 0.02, 0.08);
      add(g, lmPaper, -2.6, 0, -1.2, 0.7, 2.6, 0.7); // tower
      add(g, lmSea, -2.6, 2.6, -1.2, 1.2, 0.5, 1.2);
      add(g, lmPaper, 1, 0, -1.4, 3, 0.9, 1.4); // terminal
    } else if (i === 1) {
      add(g, lmPaper, 0, 0, 0, 1.8, 3.2, 1.8);
      add(g, lmRoute, 0, 2.3, 0, 1.84, 0.28, 1.84);
      add(g, lmPaper, 1.6, 0, 0.4, 1.1, 1.6, 1.1);
    } else if (i === 2) {
      add(g, lmPaper, -0.7, 0, 0, 1.5, 4.6, 1.5);
      add(g, lmSun, -0.7, 4.6, 0, 1, 0.5, 1);
      add(g, lmPaper, 1, 0, 0.3, 1.2, 2.4, 1.2);
    } else if (i === 3) {
      for (let k = 0; k < 5; k++) add(g, k === 4 ? lmRoute : lmPaper, 0, k * 0.5, 0, 3.2 - k * 0.2, 0.2, 2.2 - k * 0.12);
    } else if (i === 4) {
      for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) add(g, x === 0 && z === 0 ? lmSea : lmPaper, x * 0.95, 0, z * 0.95, 0.75, 0.6 + (((x + 2) * (z + 3)) % 3) * 0.55, 0.75);
    } else if (i === 5) {
      add(g, lmPaper, 0, 0, 0.6, 4.4, 0.05, 1);
      add(g, lmPaper, -1.5, 0, -1, 0.9, 1.6, 0.9);
      const p = new THREE.Group();
      add(p, lmSun, 0, 0, 0, 1.4, 0.22, 0.22);
      add(p, lmSun, 0.05, -0.05, 0, 0.35, 0.06, 1.6);
      add(p, lmSun, -0.6, 0.1, 0, 0.2, 0.32, 0.06);
      p.position.y = 2.6;
      g.add(p);
      circling = p;
    } else {
      add(g, lmPaper, 0, 0, 0, 1.6, 0.12, 1.6);
      [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]].forEach(([x, z]) => add(g, lmPaper, x, 0.12, z, 0.1, 2.2, 0.1));
      add(g, lmRoute, 0, 2.3, 0, 1.7, 0.1, 1.7);
    }
    g.scale.y = 0.001;
    scene.add(g);
    return g;
  });

  /* ---------- paper plane ---------- */
  const planeGeo = new THREE.BufferGeometry();
  planeGeo.setAttribute('position', new THREE.Float32BufferAttribute([
    // left wing, right wing, keel (nose at +x)
    1.1, 0, 0, -0.7, 0.05, 0.75, -0.5, 0, 0,
    1.1, 0, 0, -0.5, 0, 0, -0.7, 0.05, -0.75,
    1.1, 0, 0, -0.5, 0, 0, -0.6, -0.28, 0,
  ], 3));
  planeGeo.computeVertexNormals();
  const planeMat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 });
  const plane = new THREE.Mesh(planeGeo, planeMat);
  plane.scale.setScalar(1.7);
  plane.castShadow = true;
  const traveller = new THREE.Group();
  traveller.add(plane);
  scene.add(traveller);

  const paint = () => {
    scene.fog = new THREE.Fog(C.paper, isSmall ? 50 : 42, isSmall ? 120 : 105);
    groundMat.color.copy(C.paper);
    (grid.material as THREE.LineBasicMaterial).color.copy(C.rule);
    (dashed.material as THREE.LineDashedMaterial).color.copy(C.ruleStrong);
    tubeMat.color.copy(C.route);
    waterMat.color.copy(C.sky).lerp(C.paper, 0.35);
    blockMat.color.set(0xffffff);
    const bc = new THREE.Color();
    for (let i = 0; i < blocks.count; i++) {
      const k = kinds[i];
      bc.copy(k === 1 ? C.route : k === 2 ? C.sea : k === 3 ? C.sun : C.paper2);
      if (!k) bc.lerp(C.surface, (i % 5) / 6);
      blocks.setColorAt(i, bc);
    }
    if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true;
    lmPaper.color.copy(C.paper2);
    lmRoute.color.copy(C.route);
    lmSea.color.copy(C.sea);
    lmSun.color.copy(C.sun);
    planeMat.color.copy(C.paper2).lerp(C.paper, 0.2);
  };
  paint();
  new MutationObserver(() => { read(); paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- sizing, view offset (keeps the landmark clear of the copy) ---------- */
  let W = 1;
  let H = 1;
  const resize = () => {
    W = window.innerWidth;
    H = window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  /* ---------- scroll → trip ---------- */
  const sideOf = (i: number) => scenes[i]?.dataset.side ?? 'center';
  const uOf = (s: number) => (s <= 5 ? stopU[s] : stopU[6]);
  const at = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const side = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const mid = new THREE.Vector3();
  const camA = new THREE.Vector3();
  const camB = new THREE.Vector3();
  const lookA = new THREE.Vector3();
  const lookB = new THREE.Vector3();
  const over = isSmall ? new THREE.Vector3(0, 78, 38) : new THREE.Vector3(0, 52, 40);
  const overLook = new THREE.Vector3(0, 0, 1);

  const stopIndexAt = (u: number) => {
    let best = 0;
    let bd = Infinity;
    stopU.forEach((s, i) => { const d = Math.abs(s - u); if (d < bd) { bd = d; best = i; } });
    return best;
  };
  const follow = (u: number, cam: THREE.Vector3, look: THREE.Vector3) => {
    curve.getPointAt(u, at);
    curve.getTangentAt(u, tan);
    side.crossVectors(tan, up).normalize();
    const lm = landmarks[stopIndexAt(u)].position;
    mid.copy(at).lerp(lm, 0.5);
    cam.copy(mid).addScaledVector(tan, isSmall ? -13 : -15).addScaledVector(up, isSmall ? 15 : 12).addScaledVector(side, isSmall ? 4 : 9);
    look.copy(mid).setY(1.2);
  };
  const camFor = (s: number, u: number, cam: THREE.Vector3, look: THREE.Vector3) => {
    if (s === 6) { cam.copy(over); look.copy(overLook); }
    else follow(u, cam, look);
  };

  const tops = () => scenes.map((s) => s.getBoundingClientRect().top + window.scrollY);
  let T = tops();
  window.addEventListener('resize', () => (T = tops()));
  const progress = () => {
    const y = window.scrollY;
    let s = 0;
    while (s < T.length - 1 && y >= T[s + 1]) s++;
    const next = s < T.length - 1 ? T[s + 1] : T[s] + window.innerHeight;
    return { s, frac: clamp01((y - T[s]) / Math.max(1, next - T[s])) };
  };

  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  let offX = 0.5;
  let first = true;
  let running = false;
  let raf = 0;
  const t0 = performance.now();

  const frame = () => {
    raf = requestAnimationFrame(frame);
    const time = (performance.now() - t0) / 1000;
    const { s, frac } = progress();
    const n = Math.min(s + 1, scenes.length - 1);
    const k = ease(band(frac, 0.3, 0.95));
    const u = Math.min(0.995, lerp(uOf(s), uOf(n), k));

    // traveller
    curve.getPointAt(u, at);
    curve.getTangentAt(u, tan);
    traveller.position.set(at.x, 1.3 + Math.sin(time * 2.2) * 0.12, at.z);
    traveller.rotation.set(0, Math.atan2(-tan.z, tan.x), Math.sin(time * 1.6) * 0.12);
    tube.geometry.setDrawRange(0, Math.floor(u * SEG) * RAD * 6);

    // landmarks rise as the plane approaches
    stopU.forEach((su, i) => {
      landmarks[i].scale.y = Math.max(0.001, ease(band(u, su - 0.07, su - 0.005)));
    });
    if (i0()) {
      const a = time * 0.6;
      circling!.position.set(Math.cos(a) * 2.8, 2.6 + Math.sin(a * 2) * 0.2, Math.sin(a) * 2.8);
      circling!.rotation.set(0, -a - Math.PI / 2, 0.25);
    }

    // camera
    camFor(s, u, camA, lookA);
    camFor(n, u, camB, lookB);
    camA.lerp(camB, k);
    lookA.lerp(lookB, k);
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    camA.x += pointer.x * 1.4;
    camA.y -= pointer.y * 0.9;
    const kk = first ? 1 : 0.08;
    camPos.lerp(camA, kk);
    camLook.lerp(lookA, kk);
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // frame the landmark away from the copy
    const target = (i: number) => {
      const sd = sideOf(i);
      if (isSmall) return 0.47; // vertical: push the scene up
      return sd === 'left' ? 0 : sd === 'right' ? 0.4 : 0.2;
    };
    const want = lerp(target(s), target(n), k);
    offX += (want - offX) * (first ? 1 : 0.08);
    first = false;
    if (isSmall) camera.setViewOffset(W, H * 1.5, 0, H * offX, W, H);
    else camera.setViewOffset(W * 1.4, H, W * offX, 0, W, H);

    renderer.render(scene, camera);
  };
  const i0 = () => circling !== null;

  const start = () => { if (!running) { running = true; frame(); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();
}
