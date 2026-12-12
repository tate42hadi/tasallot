'use client';

import { motion, useReducedMotion } from 'framer-motion';

/** Soft animated decoration shared by every hero: a faint grid, two drifting colour orbs and (optionally) rings. */
export default function HeroBackdrop({ rings = false }: { rings?: boolean }) {
  const reduce = useReducedMotion();
  const drift = (x: number, y: number, d: number) =>
    reduce ? undefined : { x: [0, x, 0], y: [0, y, 0], transition: { duration: d, repeat: Infinity, ease: 'easeInOut' as const } };

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          WebkitMaskImage: 'radial-gradient(ellipse at 25% 40%, #000, transparent 70%)',
          maskImage: 'radial-gradient(ellipse at 25% 40%, #000, transparent 70%)',
        }}
      />
      <motion.div
        animate={drift(40, 30, 16)}
        className="absolute -start-24 -top-24 h-72 w-72 rounded-full bg-toxic-500/25 blur-3xl sm:h-96 sm:w-96"
      />
      <motion.div
        animate={drift(-50, 40, 20)}
        className="absolute -bottom-24 end-0 h-72 w-72 rounded-full bg-azure/25 blur-3xl sm:h-[28rem] sm:w-[28rem]"
      />
      {rings && (
        <div className="absolute end-[-8rem] top-1/2 hidden -translate-y-1/2 lg:block">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              animate={reduce ? undefined : { rotate: i % 2 ? -360 : 360 }}
              transition={{ duration: 60 + i * 25, repeat: Infinity, ease: 'linear' }}
              className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/15"
              style={{ width: 360 + i * 130, height: 360 + i * 130 }}
            />
          ))}
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-toxic-500/60 to-transparent" />
    </div>
  );
}
