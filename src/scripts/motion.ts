/**
 * Progressive motion. Everything is readable without this script.
 * The inline head script adds `motion-ok` to <html> only when the visitor
 * allows motion, so CSS starting states never apply otherwise.
 */
import { animate, inView, scroll, stagger } from 'motion';

const root = document.documentElement;
const motionOk = root.classList.contains('motion-ok');

const easeOut = [0.22, 1, 0.36, 1] as const;

function heroIntro() {
  const lines = document.querySelectorAll<HTMLElement>('[data-hero-line]');
  if (!lines.length) return;
  animate(
    lines,
    { opacity: [0, 1], y: [28, 0] },
    { duration: 0.8, delay: stagger(0.09), ease: easeOut },
  );
}

function reveals() {
  inView(
    '[data-reveal]',
    (el) => {
      const children = el.querySelectorAll<HTMLElement>('[data-reveal-child]');
      const targets = children.length ? children : [el as HTMLElement];
      animate(targets, { opacity: [0, 1], y: [24, 0] }, { duration: 0.7, delay: stagger(0.07), ease: easeOut });
    },
    { amount: 0.2 },
  );
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function story() {
  const section = document.querySelector<HTMLElement>('[data-story]');
  if (!section) return;
  if (!window.matchMedia('(min-width: 56.01rem)').matches) return;

  section.dataset.pinned = '';
  const items = [...section.querySelectorAll<HTMLElement>('[data-story-item]')].map((el) => ({
    el,
    x: Number(el.dataset.x),
    y: Number(el.dataset.y),
    r: Number(el.dataset.r),
    o: Number(el.dataset.o ?? 1),
  }));
  const chapters = [...section.querySelectorAll<HTMLElement>('[data-chapter]')];
  const bar = section.querySelector<HTMLElement>('[data-story-bar]');

  const render = (p: number) => {
    // 0–0.15 hold tangled, 0.15–0.75 settle, 0.75–1 hold clear.
    const t = easeInOut(clamp01((p - 0.15) / 0.6));
    section.style.setProperty('--settle', String(clamp01((p - 0.6) / 0.2)));
    for (const it of items) {
      const k = 1 - t;
      it.el.style.transform = `translate3d(${it.x * k}px, ${it.y * k}px, 0) rotate(${it.r * k}deg)`;
      it.el.style.opacity = String(it.o + (1 - it.o) * t);
    }
    const active = p < 0.33 ? 0 : p < 0.66 ? 1 : 2;
    chapters.forEach((c, i) => {
      const on = i === active;
      c.style.opacity = on ? '1' : '0';
      c.style.transform = on ? 'none' : `translateY(${i < active ? -16 : 16}px)`;
      c.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    if (bar) bar.style.transform = `scaleX(${p})`;
  };

  chapters.forEach((c) => {
    c.style.transition = 'opacity 420ms cubic-bezier(0.22,1,0.36,1), transform 420ms cubic-bezier(0.22,1,0.36,1)';
  });
  render(0);
  scroll(render, { target: section, offset: ['start start', 'end end'] });
}

function caseProgress() {
  const bar = document.querySelector<HTMLElement>('[data-read-progress]');
  if (!bar) return;
  scroll(animate(bar, { scaleX: [0, 1] }, { ease: 'linear' }));
}

function tocSpy() {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-toc] a')];
  if (!links.length) return;
  const byId = new Map(links.map((a) => [a.hash.slice(1), a]));
  const observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        links.forEach((a) => a.removeAttribute('aria-current'));
        byId.get(e.target.id)?.setAttribute('aria-current', 'location');
      }
    },
    { rootMargin: '-30% 0px -60% 0px' },
  );
  byId.forEach((_, id) => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });
}

function conceptFlow() {
  const flow = document.querySelector<HTMLElement>('[data-flow]');
  if (!flow) return;
  const steps = flow.querySelectorAll<HTMLElement>('[data-flow-step]');
  const lines = flow.querySelectorAll<HTMLElement>('[data-flow-line]');
  inView(
    flow,
    () => {
      animate(steps, { opacity: [0, 1], y: [16, 0] }, { duration: 0.5, delay: stagger(0.22), ease: easeOut });
      animate(lines, { scaleX: [0, 1], scaleY: [0, 1] }, { duration: 0.4, delay: stagger(0.22, { startDelay: 0.2 }), ease: easeOut });
    },
    { amount: 0.35 },
  );
}

// The table of contents works with or without motion.
tocSpy();

if (motionOk) {
  heroIntro();
  reveals();
  story();
  caseProgress();
  conceptFlow();
  root.classList.add('motion-ready');
}
