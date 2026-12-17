// Each case study is a launch card: 3D tilt under the pointer (Aceternity 3D card idea) with a Magic UI border beam.
import { useRef, type PointerEvent } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { BorderBeam } from '@/components/magicui/border-beam';

type Launch = { href: string; no: string; title: string; body: string; tags: string; status?: string; hue: string };

function Card({ l, i }: { l: Launch; i: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const still = useReducedMotion();
  const mx = useMotionValue(0), my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 200, damping: 20 });
  const move = (e: PointerEvent) => {
    if (still || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => { mx.set(0); my.set(0); };
  return (
    <motion.a
      ref={ref}
      href={l.href}
      onPointerMove={move}
      onPointerLeave={reset}
      initial={still ? false : { opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ delay: i * 0.12, duration: 0.7, ease: 'easeOut' }}
      style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d', ['--hue' as string]: l.hue }}
      className="kn-launch group relative flex min-h-[26rem] flex-col justify-between overflow-hidden rounded-3xl border border-[#23252f] bg-[#0e0f15] p-7 no-underline"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full opacity-50 blur-3xl transition-opacity duration-500 group-hover:opacity-90" style={{ background: 'var(--hue)' }} />
      <div style={{ transform: 'translateZ(40px)' }} className="relative">
        <p className="text-[13px] text-[#9a9aa6]">Launch {l.no}{l.status ? `, ${l.status}` : ''}</p>
        <p className="mt-4 text-[1.9rem] font-bold leading-[1.05] tracking-[-0.03em] text-white">{l.title}</p>
      </div>
      <div style={{ transform: 'translateZ(24px)' }} className="relative">
        <p className="text-[15px] leading-relaxed text-[#b9b9c4]">{l.body}</p>
        <p className="mt-4 text-[12px] text-[#7c7d8a]">{l.tags}</p>
        <span className="mt-6 inline-flex rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-[#07080c]">Open case study</span>
      </div>
      {!still && <BorderBeam size={120} duration={8} delay={i * 2} colorFrom="#f5b45a" colorTo="#8b7cf6" />}
    </motion.a>
  );
}

export function Launches({ items }: { items: Launch[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3" style={{ perspective: '1200px' }}>
      {items.map((l, i) => <Card key={l.href} l={l} i={i} />)}
    </div>
  );
}
