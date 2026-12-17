// A Three.js dot globe that turns slowly with a lit marker on Bangalore, under a Magic UI meteor shower.
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Meteors } from '@/components/magicui/meteors';

const toVec = (lat: number, lon: number, r: number) => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
};

export function GlobeContact() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 8.6);

    const globe = new THREE.Group();
    globe.rotation.x = 0.2;
    scene.add(globe);

    // Fibonacci dots over the sphere
    const n = 5200, r = 2;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2, rad = Math.sqrt(1 - y * y), th = i * Math.PI * (3 - Math.sqrt(5));
      pos.set([Math.cos(th) * rad * r, y * r, Math.sin(th) * rad * r], i * 3);
    }
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dotMat = new THREE.PointsMaterial({ color: 0xa49ee0, size: 0.026, transparent: true, opacity: 0.85 });
    globe.add(new THREE.Points(dotGeo, dotMat));
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x07080c });
    const core = new THREE.Mesh(new THREE.SphereGeometry(r * 0.985, 64, 64), coreMat);
    globe.add(core);

    // Atmosphere
    const atmoMat = new THREE.ShaderMaterial({
      transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false,
      vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'varying vec3 vN; void main(){ float i = pow(0.62 - dot(vN, vec3(0.0,0.0,1.0)), 3.0); gl_FragColor = vec4(0.55,0.48,0.96,1.0) * i * 0.9; }',
    });
    const atmo = new THREE.Mesh(new THREE.SphereGeometry(r * 1.18, 64, 64), atmoMat);
    scene.add(atmo);

    // Bangalore
    const home = toVec(12.9716, 77.5946, r * 1.005);
    const pinMat = new THREE.MeshBasicMaterial({ color: 0xf5b45a });
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.05, 24, 24), pinMat);
    pin.position.copy(home);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf5b45a, transparent: true, opacity: 0.8, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.07, 0.09, 48), ringMat);
    ring.position.copy(home);
    ring.lookAt(home.clone().multiplyScalar(2));
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xf5b45a, transparent: true, opacity: 0.55 });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.6, 8), beamMat);
    beam.position.copy(home.clone().multiplyScalar(1.15));
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), home.clone().normalize());
    globe.add(pin, ring, beam);
    // Face Bangalore toward the viewer, slightly off-centre
    globe.rotation.y = -Math.atan2(home.x, home.z) + 0.2;

    const resize = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    resize();
    addEventListener('resize', resize);
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    let raf = 0, t = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      if (!reduce) { t += 0.016; globe.rotation.y += 0.0015; ring.scale.setScalar(1 + (t % 1.6) * 1.6); ringMat.opacity = 0.8 * (1 - (t % 1.6) / 1.6); }
      renderer.render(scene, camera);
    };
    renderer.render(scene, camera);
    loop();
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', resize);
      [dotGeo, dotMat, coreMat, atmoMat, pinMat, ringMat, beamMat, renderer].forEach((d) => d.dispose());
      renderer.domElement.remove();
    };
  }, []);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <Meteors number={18} className="bg-[#f5b45a]" />
      <div ref={host} className="kn-globe absolute -bottom-[34%] -right-[6%] aspect-square w-[min(760px,120vw)] max-md:-bottom-[20%] max-md:-right-[45%]" />
    </div>
  );
}
