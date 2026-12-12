'use client';

import { useState } from 'react';
import type { CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Transition } from 'framer-motion';
import ProfileImage from './ProfileImage';

const ENTRANCE_SPRING: Transition = { type: 'spring', stiffness: 100, damping: 20 };
const HOVER_SPRING: Transition = { type: 'spring', stiffness: 300, damping: 25 };
const TAP_SPRING: Transition = { type: 'spring', stiffness: 500, damping: 30 };

const ACCENT = '#FF5500';
const PASTEL = `color-mix(in oklab, ${ACCENT}, white 55%)`;
const COUNTER = '#3A57C9';

const RING_MASK: CSSProperties = {
  WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
  WebkitMaskComposite: 'xor',
  mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
};

export interface TeacherCardProps {
  name: string;
  role: string;
  /** Short bio from the Django admin (optional). */
  bio?: string;
  imageUrl?: string;
  badge?: string;
  delay?: number;
}

export default function TeacherCard({ name, role, bio, imageUrl, badge, delay = 0 }: TeacherCardProps) {
  const [hovered, setHovered] = useState(false);
  const reduce = useReducedMotion();

  return (
    <motion.article
      initial={{ opacity: 0, y: reduce ? 0 : 30, filter: 'brightness(1)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'brightness(1)', transition: { ...ENTRANCE_SPRING, delay } }}
      viewport={{ once: true, amount: 0.2 }}
      whileHover={reduce ? undefined : { y: -10, scale: 1.03, zIndex: 10, transition: HOVER_SPRING }}
      whileTap={{ scale: 0.96, filter: 'brightness(0.9)', transition: TAP_SPRING }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="group/card relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200 bg-surface/70 p-3 shadow-sm backdrop-blur-xl [-webkit-tap-highlight-color:transparent] sm:p-4"
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full blur-3xl"
        style={{ background: `radial-gradient(circle at center, ${ACCENT} 0%, transparent 70%)` }}
        initial={false}
        animate={{ opacity: hovered ? 0.8 : 0.2, scale: hovered ? 1.35 : 1 }}
        transition={HOVER_SPRING}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-12 h-48 w-48 rounded-full opacity-[0.14] blur-3xl"
        style={{ background: `radial-gradient(circle at center, ${COUNTER} 0%, transparent 70%)` }}
      />

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] p-px"
        style={{ ...RING_MASK, background: `linear-gradient(135deg, ${ACCENT}, ${PASTEL} 55%, transparent)` }}
        initial={false}
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={HOVER_SPRING}
      />

      <div className="relative z-10">
        <ProfileImage
          src={imageUrl}
          name={name}
          rounded="xl"
          sizes="(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 46vw"
          className="w-full"
          imageClassName="transition-transform duration-500 ease-out group-hover/card:scale-105"
          initialsClassName="text-5xl"
        />
        {badge && (
          <span className="absolute start-2 top-2 rounded-full border border-slate-200 bg-surface/85 px-2.5 py-1 font-mono text-[10px] font-semibold text-toxic-600 dark:text-toxic-400 sm:text-xs">
            {badge}
          </span>
        )}
      </div>

      <div className="relative z-10 px-1 pb-1 pt-3 sm:pt-4">
        <h3 className="font-display text-base font-bold leading-snug text-slate-900 sm:text-xl">{name}</h3>
        <p className="mt-1 font-body text-xs text-slate-600 sm:text-sm">{role}</p>
        {bio && <p className="mt-2 line-clamp-3 font-body text-xs text-slate-500 sm:text-sm">{bio}</p>}
      </div>
    </motion.article>
  );
}
