'use client';

import Image from 'next/image';
import { useLang } from '@/lib/language-context';
import PageHero from '@/components/site/PageHero';
import { Reveal } from '@/components/site/Reveal';
import AchievementsSwiper from '@/components/site/AchievementsSwiper';
import GallerySwiper from '@/components/site/GallerySwiper';
import { TimelineSkeleton } from '@/components/site/Skeletons';
import { pickLang, useSiteMedia } from '@/lib/cms';

export default function AchievementsView() {
  const { t, lang } = useLang();
  const a = t.achievements;
  const milestones = useSiteMedia('milestones');

  const formatYear = (year: number) =>
    lang === 'fa'
      ? new Intl.NumberFormat('fa-IR', { useGrouping: false }).format(year)
      : String(year);

  const words = a.title.split(' ');
  const titleTail = words.pop() ?? '';
  const titleHead = words.join(' ');

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHero page="achievements" title={a.title} subtitle={a.subtitle} eyebrow={t.home.est} />

      <section aria-labelledby="ach-swiper-title" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 sm:pt-16 lg:px-20 lg:pt-20">
        <Reveal className="mb-8 text-center sm:mb-10">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-toxic-500">{a.swiperLabel}</p>
          <h2
            id="ach-swiper-title"
            className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl"
          >
            {a.swiperTitle}
          </h2>
        </Reveal>
        <Reveal className="w-full">
          <AchievementsSwiper section="highlights" priority />
        </Reveal>
      </section>

      <section
        aria-labelledby="ach-timeline-title"
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-20 lg:py-24"
      >
        <Reveal className="mb-10 text-center sm:mb-14">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-toxic-500">{a.timelineLabel}</p>
          <h2
            id="ach-timeline-title"
            className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl"
          >
            {a.timelineTitle}
          </h2>
        </Reveal>

        {milestones.loading ? (
          <TimelineSkeleton label={a.loading} />
        ) : (
        <ol className="ach-timeline">
          {milestones.items.map((m, i) => (
            <Reveal
              as="li"
              key={m.id}
              className={`ach-tl-item ${i % 2 === 0 ? 'ach-tl-item--media-start' : 'ach-tl-item--media-end'}`}
            >
              <figure className="ach-tl-media">
                <Image
                  src={m.image}
                  alt={pickLang(m.alt, lang)}
                  fill
                  sizes="(min-width: 768px) 460px, 90vw"
                  className="object-cover"
                />
              </figure>
              <span className="ach-tl-marker" aria-hidden="true" />
              <div className="ach-tl-body">
                {m.year != null && <p className="ach-tl-year font-display">{formatYear(m.year)}</p>}
                <p className="ach-tl-desc font-body">{pickLang(m.caption, lang)}</p>
              </div>
            </Reveal>
          ))}
        </ol>
        )}
      </section>

      <section
        aria-labelledby="ach-gallery-title"
        className="border-t border-tint-200 py-12 sm:py-16 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-20">
          <Reveal className="mb-10 text-center sm:mb-14">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-toxic-500">{a.galleryLabel}</p>
            <h2
              id="ach-gallery-title"
              className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl"
            >
              {a.galleryTitle}
            </h2>
          </Reveal>

          <Reveal className="w-full">
            <GallerySwiper />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
