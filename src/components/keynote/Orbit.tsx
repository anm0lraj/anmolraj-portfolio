// Magic UI orbiting circles: skills on the inner ring, tools on the outer ring, Anmol in the middle.
import { OrbitingCircles } from '@/components/magicui/orbiting-circles';

const chip = 'whitespace-nowrap rounded-full border border-[#2a2c38] bg-[#0e0f15] px-3 py-1.5 text-[12px] font-semibold text-[#e9e8f0] shadow-[0_0_20px_-8px_#8b7cf6] md:text-[13px]';

export function Orbit({ inner, outer }: { inner: string[]; outer: string[] }) {
  return (
    <div className="kn-orbit relative mx-auto flex h-[520px] max-md:scale-[0.72] max-md:-my-16 w-full max-w-[720px] items-center justify-center overflow-hidden md:h-[640px]">
      <span className="z-10 grid size-24 place-items-center rounded-full bg-[#f5b45a] text-2xl font-bold text-[#1a1206] shadow-[0_0_80px_-10px_#f5b45a]">AR</span>
      <OrbitingCircles iconSize={40} radius={130} duration={30}>
        {inner.map((s) => <span key={s} className={chip}>{s}</span>)}
      </OrbitingCircles>
      <OrbitingCircles iconSize={40} radius={240} duration={45} reverse>
        {outer.map((s) => <span key={s} className={chip}>{s}</span>)}
      </OrbitingCircles>
    </div>
  );
}
