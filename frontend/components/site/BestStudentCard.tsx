'use client';

/**
 * BestStudentCard — same glass card as TeacherCard (aurora glow, spring motion, 1px gradient ring),
 * with the student's department / class / time as pills. `featured` cards get a gold accent
 * and a "Top Performer" star badge. The photo goes through ProfileImage, so every photo is
 * framed identically (fixed square, object-cover object-top, no stretching).
 */

import { useState } from 'react';
import type { CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Transition } from 'framer-motion';
import { Star } from 'lucide-react';
import ProfileImage from './ProfileImage';
import type { BestStudent } from '@/lib/api';

const ENTRANCE_SPRING: Transition = { type: 'spring', stiffness: 100, damping: 20 };
const HOVER_SPRING: Transition = { type: 'spring', stiffness: 300, damping: 25 };
const TAP_SPRING: Transition = { type: 'spring', stiffness: 500, damping: 30 };

const ORANGE = '#FF5500'; // brand orange (toxic-500)
const GOLD = '#F5B301';
const COUNTER = '#3A57C9';

const RING_MASK: CSSProperties = {
  WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
  WebkitMaskComposite: 'xor',
  mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
};

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const localizeTime = (value: string, lang: 'en' | 'fa') =>
  lang === 'fa'
    ? value
        .replace(/\d/g, (d) => FA_DIGITS[Number(d)])
        .replace(/\bAM\b/gi, 'صبح')
        .replace(/\bPM\b/gi, 'عصر')
    : value;

export interface BestStudentCardProps {
  student: BestStudent;
  featured?: boolean;
  lang: 'en' | 'fa';
  labels: { featured: string; cls: string; time: string; department: string };
  delay?: number;
}

const PILL = 'rounded-full border px-2.5 py-1 font-body text-[11px] font-medium sm:text-xs';

export default function BestStudentCard({ student, featured = false, lang, labels, delay = 0 }: BestStudentCardProps) {
  const [hovered, setHovered] = useState(false);
  const reduce = useReducedMotion();
  const accent = featured ? GOLD : ORANGE;
  const name = `${student.first_name} ${student.last_name}`.trim();

  return (
    <motion.article
      initial={{ opacity: 0, y: reduce ? 0 : 30 }}
      whileInView={{ opacity: 1, y: 0, transition: { ...ENTRANCE_SPRING, delay } }}
      viewport={{ once: true, amount: 0.2 }}
      whileHover={reduce ? undefined : { y: -10, scale: 1.03, zIndex: 10, transition: HOVER_SPRING }}
      whileTap={{ scale: 0.96, filter: 'brightness(0.9)', transition: TAP_SPRING }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className={`group/card relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border bg-surface/70 p-3 shadow-sm backdrop-blur-xl [-webkit-tap-highlight-color:transparent] sm:p-4 ${
        featured ? 'border-amber-400/70 shadow-amber-400/20' : 'border-slate-200'
      }`}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full blur-3xl"
        style={{ background: `radial-gradient(circle at center, ${accent} 0%, transparent 70%)` }}
        initial={false}
        animate={{ opacity: hovered ? 0.8 : featured ? 0.3 : 0.2, scale: hovered ? 1.35 : 1 }}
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
        style={{
          ...RING_MASK,
          background: `linear-gradient(135deg, ${accent}, color-mix(in oklab, ${accent}, white 55%) 55%, transparent)`,
        }}
        initial={false}
        animate={{ opacity: hovered || featured ? 1 : 0 }}
        transition={HOVER_SPRING}
      />

      <div className="relative z-10">
        <ProfileImage
          src={student.photo ?? undefined}
          name={name}
          rounded="xl"
          sizes="(min-width: 1024px) 24vw, (min-width: 640px) 45vw, 92vw"
          className="w-full"
          imageClassName="transition-transform duration-500 ease-out group-hover/card:scale-105"
          initialsClassName="text-5xl"
        />
        {featured && (
          <span className="absolute start-2 top-2 inline-flex items-center gap-1 rounded-full border border-amber-400/70 bg-surface/90 px-2.5 py-1 font-body text-[10px] font-semibold text-amber-600 dark:text-amber-400 sm:text-xs">
            <Star className="h-3 w-3 fill-amber-400 text-amber-500" aria-hidden="true" />
            {labels.featured}
          </span>
        )}
      </div>

      <div className="relative z-10 flex flex-1 flex-col px-1 pb-1 pt-3 sm:pt-4">
        <h3 className="font-display text-base font-bold leading-snug text-slate-900 sm:text-xl">{name}</h3>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          <li className={`${PILL} border-toxic-500/30 bg-toxic-500/10 text-toxic-600 dark:text-toxic-400`}>
            {labels.cls}: {student.course_name}
          </li>
          <li className={`${PILL} border-slate-200 bg-tint-100 text-slate-700`}>
            {labels.time}: <bdi>{localizeTime(student.class_time, lang)}</bdi>
          </li>
          <li className={`${PILL} border-slate-200 bg-tint-100 text-slate-700`}>{labels.department}</li>
        </ul>
        {student.note && <p className="mt-2 font-body text-xs text-slate-600 sm:text-sm">{student.note}</p>}
      </div>
    </motion.article>
  );
}
