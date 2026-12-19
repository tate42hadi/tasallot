'use client';

import { useLang } from '@/lib/language-context';
import PageHero from '@/components/site/PageHero';
import { Reveal } from '@/components/site/Reveal';
import HighlightsZigZag from '@/components/site/HighlightsZigZag';

export default function AchievementsView() {
  const { t } = useLang();
  const a = t.achievements;

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHero page="achievements" title={a.title} subtitle={a.subtitle} eyebrow={t.home.est} />

      <section aria-labelledby="ach-swiper-title" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-20 lg:py-24">
        <Reveal className="mb-10 text-center sm:mb-14">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-toxic-500">{a.swiperLabel}</p>
          <h2
            id="ach-swiper-title"
            className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl"
          >
            {a.swiperTitle}
          </h2>
        </Reveal>
        <HighlightsZigZag priority />
      </section>
    </div>
  );
}
