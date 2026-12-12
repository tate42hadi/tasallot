'use client';

import { useState } from 'react';
import Image from 'next/image';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useLang } from '@/lib/language-context';
import PageHero from '@/components/site/PageHero';
import { Reveal } from '@/components/site/Reveal';
import AchievementsSwiper from '@/components/site/AchievementsSwiper';
import BestStudents from '@/components/site/BestStudents';
import { GallerySkeleton, TimelineSkeleton } from '@/components/site/Skeletons';
import { pickLang, useSiteMedia, type MediaItem } from '@/lib/cms';

const BENTO: Record<number, string> = {
  0: 'lg:col-span-2 lg:row-span-2',
  4: 'lg:col-span-2',
};

export default function AchievementsView() {
  const { t, lang } = useLang();
  const a = t.achievements;
  const [active, setActive] = useState<MediaItem | null>(null);
  const milestones = useSiteMedia('milestones');
  const gallery = useSiteMedia('gallery');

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

      <BestStudents />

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

          {gallery.loading ? (
            <GallerySkeleton label={a.loading} />
          ) : (
          <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:auto-rows-[16rem] lg:grid-cols-3">
            {gallery.items.map((card, i) => {
              const title = pickLang(card.title, lang);
              return (
                <Reveal
                  as="li"
                  key={card.id}
                  delay={(i % 3) * 0.08}
                  className={`ach-card ${BENTO[i] ?? ''}`}
                >
                  <button
                    type="button"
                    className="ach-card__hit"
                    onClick={() => setActive(card)}
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <Image
                      src={card.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw"
                      className="ach-card__img"
                    />
                  </button>

                  <div className="ach-card__panel">
                    <h3 className="font-display text-base font-bold leading-snug sm:text-lg">{title}</h3>
                    <button
                      type="button"
                      className="ach-card__more font-body"
                      onClick={() => setActive(card)}
                      aria-haspopup="dialog"
                    >
                      {a.readMore}
                      <span className="sr-only">: {title}</span>
                    </button>
                  </div>
                </Reveal>
              );
            })}
          </ul>
          )}
        </div>
      </section>

      <Dialog.Root open={active !== null} onOpenChange={(open) => !open && setActive(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[100] bg-black/85 duration-200 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
          <Dialog.Content
            className="fixed inset-0 z-[101] flex overflow-y-auto p-4 pt-20 outline-none duration-200 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 sm:p-8 sm:pt-20"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActive(null);
            }}
          >
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label={a.close}
                className="fixed left-4 top-4 z-[102] flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg transition-colors hover:bg-toxic-500 hover:text-white focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-toxic-500"
              >
                <X size={22} aria-hidden="true" />
              </button>
            </Dialog.Close>

            {active && (
              <figure className="relative m-auto w-fit max-w-full">
                <Image
                  src={active.image}
                  alt={pickLang(active.title, lang)}
                  width={1600}
                  height={1067}
                  sizes="100vw"
                  style={{ width: 'auto', height: 'auto' }}
                  className="mx-auto block max-h-[70vh] max-w-full rounded-xl md:max-h-[80vh]"
                />
                <div className="ach-modal__panel mt-3 rounded-xl p-4 md:absolute md:inset-x-4 md:bottom-4 md:mt-0 md:p-5">
                  <Dialog.Title className="font-display text-xl font-bold sm:text-2xl">
                    {pickLang(active.title, lang)}
                  </Dialog.Title>
                  <Dialog.Description className="mt-2 font-body text-sm leading-relaxed sm:text-base">
                    {pickLang(active.caption, lang)}
                  </Dialog.Description>
                </div>
              </figure>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
