'use client';

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import HeroBackdrop from '@/components/site/HeroBackdrop';
import { HeroLoadingOverlay } from '@/components/site/Skeletons';
import { usePageHero, type HeroPage } from '@/lib/cms';

interface PageHeroProps {
  /** Which page this hero belongs to: its picture is managed in Django admin > Page Hero Pictures. */
  page: HeroPage;
  title: string;
  subtitle?: string;
  eyebrow?: string;
  children?: ReactNode;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/** The hero used on Classes, About, Achievements and Contact — same layout, motion and typography everywhere. */
export default function PageHero({ page, title, subtitle, eyebrow, children }: PageHeroProps) {
  const reduce = useReducedMotion();
  const hero = usePageHero(page);
  const words = title.split(' ');
  const last = words.length - 1;

  return (
    <section style={hero.style} className="hero-photo hero-dark relative overflow-hidden border-b border-tint-200 py-14 sm:py-20 lg:py-28">
      {hero.loading && <HeroLoadingOverlay />}
      <HeroBackdrop />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-20">
        <div className="mb-5 flex items-center gap-3">
          <motion.span
            initial={reduce ? false : { width: 0 }}
            animate={{ width: 64 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="block h-px bg-toxic-500"
          />
          {eyebrow && (
            <motion.span
              initial={reduce ? false : { opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="font-mono text-[11px] uppercase tracking-[0.3em] text-toxic-500 sm:text-xs"
            >
              {eyebrow}
            </motion.span>
          )}
        </div>

        <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-slate-900 sm:text-6xl lg:text-7xl">
          {words.map((word, i) => (
            <span key={`${word}-${i}`}>
              <span className="inline-block overflow-hidden align-bottom pb-[0.12em]">
                <motion.span
                  initial={reduce ? false : { y: '110%' }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.15 + i * 0.09, duration: 0.7, ease: EASE }}
                  className={`inline-block ${i === last ? 'text-toxic-500' : ''}`}
                >
                  {word}
                </motion.span>
              </span>
              {i < last ? ' ' : ''}
            </span>
          ))}
        </h1>

        {subtitle && (
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.7 }}
            className="mt-5 max-w-2xl font-body text-base text-slate-600 sm:text-lg"
          >
            {subtitle}
          </motion.p>
        )}
        {children && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.7 }}
            className="mt-8"
          >
            {children}
          </motion.div>
        )}
      </div>
    </section>
  );
}
