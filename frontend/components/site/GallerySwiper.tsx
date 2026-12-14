'use client';

/**
 * Achievements gallery: a swipeable carousel (arrows, dots, autoplay, drag, keyboard).
 * Each card shows the picture on top and its title + description UNDER it (never over the picture).
 * There is no popup: pictures are not clickable. Content comes from Django admin > Gallery moments.
 */

import Image from 'next/image';
import { useReducedMotion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y, Autoplay, Keyboard, Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLang } from '@/lib/language-context';
import { pickLang, useSiteMedia } from '@/lib/cms';
import { Skeleton } from '@/components/site/Skeletons';

const AUTOPLAY_MS = 5000;

const NAV_BUTTON =
  'grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border border-tint-200 bg-surface text-slate-900 shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-toxic-500 hover:bg-toxic-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-toxic-500 focus-visible:ring-offset-2';

export default function GallerySwiper() {
  const { t, lang } = useLang();
  const reduce = useReducedMotion();
  const rtl = lang === 'fa';
  const { items, loading } = useSiteMedia('gallery');

  // Same card shape as the real slides, so nothing jumps when the pictures arrive.
  if (loading) {
    return (
      <div role="status" aria-live="polite" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <span className="sr-only">{t.achievements.loading}</span>
        {[0, 1, 2].map((i) => (
          <div key={i} aria-hidden="true" className={`overflow-hidden rounded-2xl border border-tint-200 bg-surface ${i === 1 ? 'hidden md:block' : i === 2 ? 'hidden lg:block' : ''}`}>
            <Skeleton className="aspect-[4/3] w-full rounded-none" />
            <div className="space-y-3 p-6">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (items.length === 0) return null;

  return (
    <Swiper
      key={`${lang}-${items.length}`}
      dir={rtl ? 'rtl' : 'ltr'}
      modules={[A11y, Autoplay, Keyboard, Navigation, Pagination]}
      slidesPerView={1}
      spaceBetween={20}
      breakpoints={{
        768: { slidesPerView: 2, spaceBetween: 24 },
        1024: { slidesPerView: 3, spaceBetween: 28 },
      }}
      speed={650}
      rewind
      grabCursor
      keyboard={{ enabled: true }}
      autoplay={
        reduce || items.length < 2
          ? false
          : { delay: AUTOPLAY_MS, disableOnInteraction: false, pauseOnMouseEnter: true }
      }
      navigation={{ prevEl: '.gal-nav--prev', nextEl: '.gal-nav--next' }}
      pagination={{ el: '.gal-dots', clickable: true }}
      a11y={{
        prevSlideMessage: rtl ? 'اسلاید قبلی' : 'Previous slide',
        nextSlideMessage: rtl ? 'اسلاید بعدی' : 'Next slide',
        paginationBulletMessage: rtl ? 'رفتن به اسلاید {{index}}' : 'Go to slide {{index}}',
      }}
      className="gal-swiper"
    >
      {items.map((item, i) => {
        const title = pickLang(item.title, lang);
        const caption = pickLang(item.caption, lang);
        return (
          <SwiperSlide key={item.id} className="!h-auto">
            <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-tint-200 bg-surface shadow-sm transition-shadow duration-500 hover:shadow-lg">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-tint-100">
                <Image
                  src={item.image}
                  alt={pickLang(item.alt, lang) || title}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                  priority={i === 0}
                  draggable={false}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col gap-2 p-5 sm:p-6" dir={rtl ? 'rtl' : 'ltr'}>
                {title && <h3 className="font-display text-lg font-bold leading-snug text-slate-900 sm:text-xl">{title}</h3>}
                {caption && <p className="font-body text-sm leading-relaxed text-slate-600 sm:text-base">{caption}</p>}
              </div>
            </article>
          </SwiperSlide>
        );
      })}

      <div slot="container-end" className="mt-8 flex items-center justify-center gap-4 text-slate-900">
        <button type="button" className={`gal-nav gal-nav--prev ${NAV_BUTTON}`} aria-label={rtl ? 'اسلاید قبلی' : 'Previous slide'}>
          <ChevronLeft size={20} aria-hidden="true" className="rtl:rotate-180" />
        </button>
        <div className="gal-dots" />
        <button type="button" className={`gal-nav gal-nav--next ${NAV_BUTTON}`} aria-label={rtl ? 'اسلاید بعدی' : 'Next slide'}>
          <ChevronRight size={20} aria-hidden="true" className="rtl:rotate-180" />
        </button>
      </div>
    </Swiper>
  );
}
