'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useReducedMotion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperClass } from 'swiper';
import { A11y, Autoplay, EffectFade, Keyboard, Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/pagination';
import { useLang } from '@/lib/language-context';
import { pickLang, useSiteMedia, type MediaSection } from '@/lib/cms';
import { SliderSkeleton } from '@/components/site/Skeletons';
import SwiperDots from '@/components/site/SwiperDots';

const AUTOPLAY_MS = 5500;

interface AchievementsSwiperProps {
  /** Which picture section of the Django admin feeds this slider. */
  section: Extract<MediaSection, 'proud_moments' | 'highlights'>;
  priority?: boolean;
  className?: string;
}

const pad = (n: number) => String(n).padStart(2, '0');

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 5 7 7-7 7" />
    </svg>
  );
}

const SIZE = 'h-[18rem] w-full sm:h-[24rem] md:h-[30rem] lg:h-[36rem]';

export default function AchievementsSwiper({ section, priority = false, className = '' }: AchievementsSwiperProps) {
  const { lang } = useLang();
  const reduce = useReducedMotion();
  const rtl = lang === 'fa';
  const [index, setIndex] = useState(0);
  const swiperRef = useRef<SwiperClass | null>(null);
  const { items: slides, loading } = useSiteMedia(section);

  useEffect(() => setIndex(0), [lang, slides.length]);

  // Same height as the finished slider, so nothing jumps when the pictures arrive.
  if (loading) return <SliderSkeleton label={rtl ? 'در حال بارگذاری…' : 'Loading…'} className={`${SIZE} ${className}`} />;
  if (slides.length === 0) return null;
  const canLoop = slides.length > 2;

  return (
    <Swiper
      key={`${lang}-${slides.length}`}
      dir={rtl ? 'rtl' : 'ltr'}
      modules={[A11y, Autoplay, EffectFade, Keyboard, Navigation]}
      effect="fade"
      fadeEffect={{ crossFade: true }}
      speed={900}
      loop={canLoop}
      grabCursor
      keyboard={{ enabled: true }}
      navigation={{ prevEl: '.ach-nav--prev', nextEl: '.ach-nav--next' }}
      autoplay={reduce || slides.length < 2 ? false : { delay: AUTOPLAY_MS, disableOnInteraction: false, pauseOnMouseEnter: true }}
      onSwiper={(sw) => {
        swiperRef.current = sw;
      }}
      onSlideChange={(sw) => setIndex(sw.realIndex)}
      a11y={{
        prevSlideMessage: rtl ? 'اسلاید قبلی' : 'Previous slide',
        nextSlideMessage: rtl ? 'اسلاید بعدی' : 'Next slide',
      }}
      style={{ '--ach-autoplay': `${AUTOPLAY_MS}ms` } as React.CSSProperties}
      className={`ach-swiper ${reduce ? 'ach-swiper--static' : ''} ${SIZE} overflow-hidden rounded-2xl bg-slate-200 ${className}`}
    >
      {slides.map((slide, i) => (
        <SwiperSlide key={slide.id} className="!h-full">
          <div className="relative h-full w-full overflow-hidden">
            <Image
              src={slide.image}
              alt={pickLang(slide.alt, lang)}
              fill
              sizes="(min-width: 1280px) 1200px, 100vw"
              priority={priority && i === 0}
              draggable={false}
              className="ach-slide__img object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-5 pb-14 pt-24 sm:px-10 sm:pb-16 sm:pt-32">
              {pickLang(slide.title, lang) && (
                <h3 className="ach-slide__title font-display text-xl font-bold text-white sm:text-3xl">{pickLang(slide.title, lang)}</h3>
              )}
              {pickLang(slide.caption, lang) && (
                <p className="ach-slide__text mt-1 max-w-2xl font-body text-sm text-white/90 sm:mt-2 sm:text-base">
                  {pickLang(slide.caption, lang)}
                </p>
              )}
            </div>
          </div>
        </SwiperSlide>
      ))}

      <button type="button" slot="container-end" className="ach-nav ach-nav--prev" aria-label={rtl ? 'اسلاید قبلی' : 'Previous slide'}>
        <Chevron />
      </button>
      <button type="button" slot="container-end" className="ach-nav ach-nav--next" aria-label={rtl ? 'اسلاید بعدی' : 'Next slide'}>
        <Chevron />
      </button>

      <div slot="container-end" className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center sm:bottom-4">
        <SwiperDots
          tone="overlay"
          className="pointer-events-auto rounded-full bg-black/30 px-2 py-0.5 backdrop-blur-sm"
          count={slides.length}
          index={index}
          onSelect={(i) => swiperRef.current?.slideToLoop(i)}
          label={(n) => (rtl ? `رفتن به اسلاید ${n}` : `Go to slide ${n}`)}
        />
      </div>

      <div slot="container-end" className="ach-counter" aria-hidden="true">
        <span>{pad(index + 1)}</span>
        <span className="ach-counter__sep" />
        <span>{pad(slides.length)}</span>
      </div>
    </Swiper>
  );
}
