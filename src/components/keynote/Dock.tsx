// Aceternity-style floating dock: labels grow toward the pointer.
import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react';

function Item({ href, label, mouseX }: { href: string; label: string; mouseX: MotionValue<number> }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const dist = useTransform(mouseX, (x) => {
    const r = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return x - r.x - r.width / 2;
  });
  const scale = useSpring(useTransform(dist, [-140, 0, 140], [1, 1.22, 1]), { mass: 0.1, stiffness: 150, damping: 12 });
  return (
    <motion.a ref={ref} href={href} style={{ scale }} className="kn-dock-item">
      {label}
    </motion.a>
  );
}

export function Dock({ items }: { items: [string, string][] }) {
  const still = useReducedMotion();
  const mouseX = useMotionValue(Infinity);
  return (
    <nav aria-label="Scenes on this page" className="kn-dock">
      <motion.div onMouseMove={(e) => !still && mouseX.set(e.clientX)} onMouseLeave={() => mouseX.set(Infinity)} className="flex items-end gap-1">
        {items.map(([href, label]) => <Item key={href} href={href} label={label} mouseX={mouseX} />)}
      </motion.div>
    </nav>
  );
}
