// Aceternity-style container scroll: a tilted screen straightens and comes forward as you scroll.
import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

export function ContainerScroll({ title, children }: { title?: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const rotate = useTransform(scrollYProgress, [0.1, 0.5], [24, 0]);
  const scale = useTransform(scrollYProgress, [0.1, 0.5], [0.9, 1]);
  const lift = useTransform(scrollYProgress, [0.1, 0.5], [60, 0]);
  return (
    <div ref={ref} className="relative flex items-center justify-center px-4 py-24 md:py-32" style={{ perspective: '1200px' }}>
      <div className="w-full max-w-5xl">
        <motion.div style={still ? undefined : { y: lift }} className="mx-auto mb-10 max-w-3xl text-center">
          {title}
        </motion.div>
        <motion.div
          style={still ? undefined : { rotateX: rotate, scale }}
          className="mx-auto w-full rounded-[30px] border border-[#3a3b48] bg-[#1a1b22] p-2 shadow-[0_0_#0000004d,0_9px_20px_#0000004a,0_37px_37px_#00000042,0_84px_50px_#00000026,0_149px_60px_#0000000a] md:p-4"
        >
          <div className="h-full w-full overflow-hidden rounded-2xl bg-[#0b0c11]">{children}</div>
        </motion.div>
      </div>
    </div>
  );
}
