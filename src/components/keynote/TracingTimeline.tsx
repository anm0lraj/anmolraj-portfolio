// Aceternity-style tracing beam: a glowing line fills down the timeline as you scroll.
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';

type Entry = { when: string; title: string; body: string };

export function TracingTimeline({ entries }: { entries: Entry[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 50%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 300, damping: 40 });
  return (
    <div className="relative mx-auto max-w-3xl pl-10 md:pl-14">
      <div aria-hidden="true" className="absolute bottom-0 left-3 top-0 w-px bg-[#23252f] md:left-5">
        <motion.div style={{ scaleY: still ? 1 : fill }} className="absolute inset-0 origin-top bg-gradient-to-b from-[#f5b45a] via-[#8b7cf6] to-transparent shadow-[0_0_12px_#8b7cf6]" />
      </div>
      <ol ref={ref} className="grid list-none gap-14 p-0" role="list">
        {entries.map((e, i) => (
          <motion.li
            key={i}
            initial={still ? false : { opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <span aria-hidden="true" className="absolute -left-[33px] top-1.5 size-4 rounded-full border-2 border-[#f5b45a] bg-[#07080c] md:-left-[41px]" />
            <p className="text-[13px] font-semibold text-[#f5b45a]">{e.when}</p>
            <p className="mt-1 text-2xl font-bold tracking-[-0.02em] text-white md:text-3xl">{e.title}</p>
            <p className="mt-2 max-w-xl text-[16px] leading-relaxed text-[#a9a9b4]">{e.body}</p>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
