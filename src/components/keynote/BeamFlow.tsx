// Magic UI animated beams: the tools Anmol designs with flow into him, and the work flows out to the products.
import { forwardRef, useRef, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import { AnimatedBeam } from '@/components/magicui/animated-beam';

const Node = forwardRef<HTMLDivElement, { children: ReactNode; big?: boolean }>(({ children, big }, ref) => (
  <div
    ref={ref}
    className={
      big
        ? 'z-10 grid size-24 place-items-center rounded-full border border-[#f5b45a]/60 bg-[#14120c] text-xl font-bold text-[#f5b45a] shadow-[0_0_60px_-10px_#f5b45a] md:size-28'
        : 'z-10 rounded-2xl border border-[#2a2c38] bg-[#0e0f15] px-3 py-2 text-center text-[13px] font-semibold text-[#e9e8f0] shadow-[0_0_24px_-12px_#ffffff40] md:px-4 md:py-2.5 md:text-[15px]'
    }
  >
    {children}
  </div>
));
Node.displayName = 'Node';

export function BeamFlow({ tools, products }: { tools: string[]; products: string[] }) {
  const box = useRef<HTMLDivElement>(null);
  const me = useRef<HTMLDivElement>(null);
  const t0 = useRef<HTMLDivElement>(null), t1 = useRef<HTMLDivElement>(null), t2 = useRef<HTMLDivElement>(null);
  const p0 = useRef<HTMLDivElement>(null), p1 = useRef<HTMLDivElement>(null), p2 = useRef<HTMLDivElement>(null), p3 = useRef<HTMLDivElement>(null), p4 = useRef<HTMLDivElement>(null);
  const tr = [t0, t1, t2];
  const pr = [p0, p1, p2, p3, p4];
  const still = useReducedMotion();
  return (
    <div ref={box} className="relative mx-auto flex w-full max-w-4xl items-center justify-between gap-4 py-6">
      <div className="flex flex-col gap-6">
        {tools.slice(0, 3).map((t, i) => <Node key={t} ref={tr[i]}>{t}</Node>)}
      </div>
      <Node ref={me} big>AR</Node>
      <div className="flex flex-col gap-4">
        {products.slice(0, 5).map((p, i) => <Node key={p} ref={pr[i]}>{p}</Node>)}
      </div>
      {tools.slice(0, 3).map((t, i) => (
        <AnimatedBeam key={t} containerRef={box} fromRef={tr[i]} toRef={me} curvature={(1 - i) * 40} duration={still ? 1e9 : 4 + i} pathColor="#6b6c7a" pathOpacity={0.35} gradientStartColor="#f5b45a" gradientStopColor="#8b7cf6" />
      ))}
      {products.slice(0, 5).map((p, i) => (
        <AnimatedBeam key={p} containerRef={box} fromRef={me} toRef={pr[i]} curvature={(2 - i) * 24} duration={still ? 1e9 : 4 + i * 0.6} delay={i * 0.3} pathColor="#6b6c7a" pathOpacity={0.35} gradientStartColor="#8b7cf6" gradientStopColor="#f5b45a" />
      ))}
    </div>
  );
}
