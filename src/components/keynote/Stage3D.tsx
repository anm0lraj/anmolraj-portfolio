// Three.js keynote stage: the three case studies stand on a turntable under a warm spotlight.
// Scrolling turns the table so each project faces you in turn. Reduced motion: a still frame.
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

type Item = { href: string; no: string; title: string; body: string; status?: string; hue: string; kind: 0 | 1 | 2 };

function screenTexture(hue: string, kind: number) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 640;
  const g = c.getContext('2d')!;
  g.fillStyle = '#0c0d12'; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = '#161821'; g.fillRect(0, 0, 1024, 64);
  g.fillStyle = hue; g.beginPath(); g.arc(40, 32, 12, 0, Math.PI * 2); g.fill();
  const bar = (x: number, y: number, w: number, h: number, col: string, r = 8) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  for (let i = 0; i < 4; i++) bar(80 + i * 110, 24, 80, 16, '#2a2d3a');
  if (kind === 0) {
    for (let i = 0; i < 7; i++) bar(24, 96 + i * 40, 150, 18, i === 1 ? hue : '#232633');
    for (let r = 0; r < 8; r++) {
      bar(210, 96 + r * 64, 790, 50, r === 0 ? '#1b1e29' : '#12141b', 10);
      bar(234, 114 + r * 64, 260, 14, '#2e3242');
      bar(540, 114 + r * 64, 160, 14, '#2e3242');
      bar(860, 110 + r * 64, 110, 22, r % 3 === 0 ? hue : '#2e3242', 11);
    }
  } else if (kind === 1) {
    for (let r = 0; r < 2; r++) for (let col = 0; col < 3; col++) {
      const x = 32 + col * 328, y = 96 + r * 268;
      bar(x, y, 304, 244, '#12141b', 16);
      if (col === 0 && r === 0) bar(x + 70, y + 100, 164, 48, hue, 10);
      if (col === 1 && r === 0) { bar(x + 40, y + 90, 224, 44, '#232633', 10); bar(x + 40, y + 150, 140, 14, '#2e3242'); }
      if (col === 2 && r === 0) for (let k = 0; k < 4; k++) { bar(x + 40, y + 60 + k * 44, 26, 26, k % 2 ? hue : '#2e3242', 6); bar(x + 80, y + 66 + k * 44, 160, 14, '#2e3242'); }
      if (r === 1) { bar(x + 32, y + 180, 120, 14, '#2e3242'); bar(x + 32, y + 32, 240, 120, col === 1 ? hue + '55' : '#1b1e29', 12); }
    }
  } else {
    for (let i = 0; i < 6; i++) { bar(32, 100 + i * 82, 140, 14, '#2e3242'); bar(32, 122 + i * 82, 520, 44, '#151821', 10); }
    bar(600, 64, 424, 576, '#10121a', 0);
    for (let i = 0; i < 5; i++) bar(i % 2 ? 760 : 630, 120 + i * 96, 230, 60, i % 2 ? hue + 'aa' : '#232633', 18);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function Stage3D({ items }: { items: Item[] }) {
  const section = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const el = host.current, sec = section.current;
    if (!el || !sec) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setStill(reduce);
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x07080c, 12, 26);
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);

    scene.add(new THREE.HemisphereLight(0x8b7cf6, 0x07080c, 0.35));
    const spot = new THREE.SpotLight(0xffd29a, 260, 30, Math.PI / 7, 0.45, 1.6);
    spot.position.set(0, 11, 1);
    spot.target.position.set(0, 0, 0);
    spot.castShadow = true;
    spot.shadow.mapSize.set(1024, 1024);
    scene.add(spot, spot.target);
    const rim = new THREE.DirectionalLight(0x8b7cf6, 1.2);
    rim.position.set(-6, 4, -6);
    scene.add(rim);

    // Visible light cone
    const coneGeo = new THREE.ConeGeometry(3.6, 11, 48, 1, true);
    coneGeo.translate(0, -5.5, 0);
    const coneMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uColor: { value: new THREE.Color(0xffc777) } },
      vertexShader: 'varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = position.y; vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
      fragmentShader: 'uniform vec3 uColor; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(abs(dot(vN, vV)), 2.0); float h = clamp(1.0 + vY/11.0, 0.0, 1.0); gl_FragColor = vec4(uColor, f * h * 0.16); }',
    });
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.set(0, 11, 1);
    scene.add(cone);

    // Floor with a soft pool of light
    const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshStandardMaterial({ color: 0x0b0c12, roughness: 0.85, metalness: 0.1 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Turntable
    const table = new THREE.Group();
    scene.add(table);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.5, 96), new THREE.MeshStandardMaterial({ color: 0x15161e, roughness: 0.35, metalness: 0.7 }));
    base.position.y = 0.25; base.castShadow = true; base.receiveShadow = true;
    table.add(base);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.42, 0.03, 8, 160), new THREE.MeshBasicMaterial({ color: 0xf5b45a }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.5;
    table.add(ring);

    const screens: THREE.Group[] = [];
    const disposables: { dispose: () => void }[] = [renderer, coneGeo, coneMat];
    items.forEach((it, i) => {
      const g = new THREE.Group();
      const a = (i / items.length) * Math.PI * 2;
      g.position.set(Math.sin(a) * 1.9, 0.5, Math.cos(a) * 1.9);
      g.rotation.y = a;
      const body = new THREE.Mesh(new RoundedBoxGeometry(2.7, 1.75, 0.1, 4, 0.08), new THREE.MeshStandardMaterial({ color: 0x1c1d25, roughness: 0.3, metalness: 0.8 }));
      body.position.y = 1.45; body.rotation.x = -0.08; body.castShadow = true;
      const tex = screenTexture(it.hue, it.kind);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(2.56, 1.6), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
      face.position.z = 0.052;
      body.add(face);
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 16), new THREE.MeshStandardMaterial({ color: 0x2a2b33, metalness: 0.9, roughness: 0.3 }));
      stand.position.set(0, 0.3, -0.05);
      const glow = new THREE.Mesh(new THREE.CircleGeometry(1.2, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(it.hue), transparent: true, opacity: 0.22, depthWrite: false }));
      glow.rotation.x = -Math.PI / 2; glow.position.y = 0.01;
      g.add(body, stand, glow);
      table.add(g);
      screens.push(g);
      disposables.push(tex);
    });

    // Dust in the beam
    const n = 220;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const r = Math.random() * 2.6, t = Math.random() * Math.PI * 2; pos[i * 3] = Math.cos(t) * r; pos[i * 3 + 1] = Math.random() * 9; pos[i * 3 + 2] = Math.sin(t) * r + 1; }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dustMat = new THREE.PointsMaterial({ color: 0xffe0b0, size: 0.03, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);
    disposables.push(dustGeo, dustMat);

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const small = w < 700;
      camera.position.set(0, small ? 4.4 : 3.6, small ? 13.5 : 10);
      camera.lookAt(0, small ? 1.3 : 1.5, 0);
      if (!small) camera.setViewOffset(w, h, -w * 0.14, 0, w, h); else camera.clearViewOffset();
      camera.updateProjectionMatrix();
    };
    resize();
    addEventListener('resize', resize);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    let rot = 0, last = -1, raf = 0;
    const clock = new THREE.Timer();
    const step = (Math.PI * 2) / items.length;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible && last !== -1) return;
      const r = sec.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      const idx = Math.min(items.length - 1, Math.round(p * (items.length - 1)));
      const target = -p * step * (items.length - 1);
      rot = reduce ? target : rot + (target - rot) * 0.08;
      table.rotation.y = rot;
      clock.update(); const t = clock.getElapsed();
      if (!reduce) {
        screens.forEach((s, i) => (s.children[0].position.y = 1.45 + Math.sin(t * 1.2 + i) * 0.04));
        dust.rotation.y = t * 0.03;
      }
      if (idx !== last) { last = idx; setActive(idx); }
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener('resize', resize);
      disposables.forEach((d) => d.dispose());
      renderer.domElement.remove();
    };
  }, [items]);

  return (
    <section ref={section} id="stage" aria-labelledby="stage-h" className="kn-stage">
      <div className="kn-stage-pin">
        <div ref={host} className="kn-stage-canvas" aria-hidden="true" />
        <div className="kn-stage-copy">
          <p className="kn-kicker">On the turntable</p>
          <h2 id="stage-h" className="kn-h2">Three products, under the light.</h2>
          <ol className="kn-stage-list" role="list">
            {items.map((it, i) => (
              <li key={it.href} className={i === active || still ? 'on' : ''} style={{ ['--hue' as string]: it.hue }}>
                <p className="kn-stage-no">{it.no}{it.status ? `, ${it.status}` : ''}</p>
                <p className="kn-stage-title">{it.title}</p>
                <p className="kn-stage-body">{it.body}</p>
                <a href={it.href} className="kn-btn">Open case study<span className="visually-hidden">: {it.title}</span></a>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
