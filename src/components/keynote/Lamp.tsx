// Aceternity-style lamp: two conic beams open over the name, then the headline writes itself in.
import { motion, useReducedMotion } from 'motion/react';

export function Lamp({ name, headline, sub }: { name: string; headline: string; sub: string }) {
  const still = useReducedMotion();
  const open = still ? { initial: false as const } : {};
  const words = headline.split(' ');
  return (
    <div className="relative isolate flex min-h-[100svh] w-full flex-col items-center overflow-hidden pt-[30svh]">
      <div className="absolute inset-x-0 top-0 flex h-[46svh] scale-y-125 items-center justify-center" aria-hidden="true">
        <motion.div
          {...open}
          initial={{ opacity: 0.4, width: '15rem' }}
          animate={{ opacity: 1, width: '34rem' }}
          transition={{ delay: 0.3, duration: 0.9, ease: 'easeInOut' }}
          style={{ backgroundImage: 'conic-gradient(from 70deg at center top, var(--lamp), transparent, transparent)' }}
          className="absolute inset-auto right-1/2 h-64 w-[34rem] overflow-visible"
        >
          <div className="absolute bottom-0 left-0 z-20 h-40 w-full bg-[var(--color-paper)] [mask-image:linear-gradient(to_top,white,transparent)]" />
          <div className="absolute bottom-0 left-0 z-20 h-full w-40 bg-[var(--color-paper)] [mask-image:linear-gradient(to_right,white,transparent)]" />
        </motion.div>
        <motion.div
          {...open}
          initial={{ opacity: 0.4, width: '15rem' }}
          animate={{ opacity: 1, width: '34rem' }}
          transition={{ delay: 0.3, duration: 0.9, ease: 'easeInOut' }}
          style={{ backgroundImage: 'conic-gradient(from 290deg at center top, transparent, transparent, var(--lamp))' }}
          className="absolute inset-auto left-1/2 h-64 w-[34rem]"
        >
          <div className="absolute bottom-0 right-0 z-20 h-full w-40 bg-[var(--color-paper)] [mask-image:linear-gradient(to_left,white,transparent)]" />
          <div className="absolute bottom-0 right-0 z-20 h-40 w-full bg-[var(--color-paper)] [mask-image:linear-gradient(to_top,white,transparent)]" />
        </motion.div>
        <div className="absolute top-1/2 h-48 w-full translate-y-12 scale-x-150 bg-[var(--color-paper)] blur-2xl" />
        <div className="absolute top-1/2 z-50 h-48 w-full bg-transparent opacity-10 backdrop-blur-md" />
        <div className="absolute inset-auto z-50 h-36 w-[28rem] -translate-y-1/2 rounded-full bg-[var(--lamp)] opacity-40 blur-3xl" />
        <motion.div
          {...open}
          initial={{ width: '8rem' }}
          animate={{ width: '16rem' }}
          transition={{ delay: 0.3, duration: 0.9, ease: 'easeInOut' }}
          className="absolute inset-auto z-30 h-36 w-64 -translate-y-[6rem] rounded-full bg-[#ffd9a0] blur-2xl"
        />
        <motion.div
          {...open}
          initial={{ width: '15rem' }}
          animate={{ width: '34rem' }}
          transition={{ delay: 0.3, duration: 0.9, ease: 'easeInOut' }}
          className="absolute inset-auto z-50 h-0.5 w-[34rem] -translate-y-[7rem] bg-[#ffd9a0]"
        />
        <div className="absolute inset-auto z-40 h-44 w-full -translate-y-[12.5rem] bg-[var(--color-paper)]" />
      </div>

      <div className="relative z-50 flex flex-col items-center px-5 text-center">
        <motion.p
          initial={still ? false : { opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8, ease: 'easeOut' }}
          className="kn-name"
        >
          {name}
        </motion.p>
        <h1 className="kn-headline">
          {words.map((w, i) => (
            <motion.span
              key={i}
              initial={still ? false : { opacity: 0, filter: 'blur(10px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              transition={{ delay: 1 + i * 0.08, duration: 0.5 }}
              className="inline-block"
            >
              {w}&nbsp;
            </motion.span>
          ))}
        </h1>
        <motion.p
          initial={still ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8, duration: 0.6 }}
          className="kn-sub"
        >
          {sub}
        </motion.p>
        <motion.div
          initial={still ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2, duration: 0.6 }}
          className="mt-8 flex flex-wrap justify-center gap-3"
        >
          <a className="kn-btn kn-btn--lit" href="#launches">See the launches</a>
          <a className="kn-btn" href="/about">About me</a>
        </motion.div>
      </div>
    </div>
  );
}
