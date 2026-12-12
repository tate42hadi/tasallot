'use client';

/**
 * Home page "Best Students" carousel (Framer Motion).
 * Live data from Django (/api/best-students/): add / edit / delete a student in the admin and this updates.
 * Drag or swipe, arrows, dots and autoplay (pauses on hover / focus, off for reduced motion).
 */

import { PersonCardSkeleton } from '@/components/site/Skeletons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CTAButton } from '@/components/site/CTAButton';
import BestStudentCard from '@/components/site/BestStudentCard';
import SwiperDots from '@/components/site/SwiperDots';
import { Reveal } from '@/components/site/Reveal';
import { useColumns } from '@/hooks/use-media';
import { useLang } from '@/lib/language-context';
import { getBestStudents, type BestStudent } from '@/lib/api';

const AUTOPLAY_MS = 5500;

export default function BestStudentsShowcase() {
  const { t, lang } = useLang();
  const b = t.bestStudents;
  const reduce = useReducedMotion();
  const rtl = lang === 'fa';
  const columns = useColumns(1, 2, 3);

  const [students, setStudents] = useState<BestStudent[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [page, setPage] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);

  const load = useCallback(async (silent: boolean) => {
    try {
      setStudents(await getBestStudents());
      setStatus('ready');
    } catch {
      if (!silent) setStatus('error');
    }
  }, []);

  useEffect(() => {
    load(false);
    const refresh = () => {
      if (document.visibilityState === 'visible') load(true);
    };
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [load]);

  const pages = useMemo(() => {
    const out: BestStudent[][] = [];
    for (let i = 0; i < students.length; i += columns) out.push(students.slice(i, i + columns));
    return out;
  }, [students, columns]);
  const count = pages.length;

  useEffect(() => {
    if (page >= count) setPage(0);
  }, [count, page]);

  const go = useCallback(
    (next: number, d?: number) => {
      if (count < 2) return;
      setDir(d ?? (next > page ? 1 : -1));
      setPage(((next % count) + count) % count);
    },
    [count, page]
  );

  useEffect(() => {
    if (count < 2 || paused || reduce) return;
    const id = window.setTimeout(() => go(page + 1, 1), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [count, paused, reduce, page, go]);

  const sign = rtl ? -1 : 1;
  const variants = {
    enter: (d: number) => ({ opacity: 0, x: reduce ? 0 : sign * d * 70 }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => ({ opacity: 0, x: reduce ? 0 : sign * d * -70 }),
  };

  const titleWords = b.title.split(' ');
  const titleTail = titleWords.pop() ?? '';
  const titleHead = titleWords.join(' ');

  return (
    <section id="home-best-students" aria-labelledby="home-best-students-title" className="relative overflow-hidden bg-tint-50 py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-20">
        <Reveal className="mb-12 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-toxic-500">{b.label}</p>
          <h2 id="home-best-students-title" className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            {titleHead && <>{titleHead} </>}
            <span className="text-toxic-500">{titleTail}</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl font-body text-slate-600">{b.subtitle}</p>
        </Reveal>

        {status === 'loading' && (
          <div role="status" aria-busy="true" aria-label={b.loading} className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className={`${i > 0 ? 'hidden sm:block' : ''} ${i > 1 ? 'sm:hidden lg:block' : ''}`}>
                <PersonCardSkeleton pills />
              </div>
            ))}
          </div>
        )}

        {status === 'error' && (
          <div role="alert" className="mx-auto max-w-md text-center">
            <p className="font-body text-slate-600">{b.error}</p>
            <button
              type="button"
              onClick={() => {
                setStatus('loading');
                load(false);
              }}
              className="mt-4 rounded-full bg-toxic-500 px-5 py-2 font-body text-sm font-semibold text-white hover:opacity-90"
            >
              {b.retry}
            </button>
          </div>
        )}

        {status === 'ready' && count === 0 && (
          <p role="status" className="mx-auto max-w-md rounded-2xl border border-dashed border-slate-200 p-8 text-center font-body text-slate-600">
            {b.emptyAll}
          </p>
        )}

        {status === 'ready' && count > 0 && (
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            role="region"
            aria-roledescription="carousel"
            aria-label={b.title}
          >
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.ul
                key={`${columns}-${page}`}
                custom={dir}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: 'easeOut' }}
                drag={count > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={(_, info) => {
                  const swipe = info.offset.x * sign;
                  if (swipe < -60) go(page + 1, 1);
                  else if (swipe > 60) go(page - 1, -1);
                }}
                className="grid gap-4 sm:gap-6"
                style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
              >
                {pages[page]?.map((s) => (
                  <li key={s.id} className="h-full">
                    <BestStudentCard
                      student={s}
                      featured={s.is_featured}
                      lang={lang}
                      labels={{ featured: b.featuredBadge, cls: b.classLabel, time: b.timeLabel, department: b.filters[s.category] }}
                    />
                  </li>
                ))}
              </motion.ul>
            </AnimatePresence>

            {count > 1 && (
              <div className="mt-8 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => go(page - 1, -1)}
                  aria-label={b.prev}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-surface text-slate-900 transition-colors hover:border-toxic-500 hover:text-toxic-500"
                >
                  <ChevronLeft size={18} className="rtl:rotate-180" aria-hidden="true" />
                </button>
                <SwiperDots count={count} index={page} onSelect={(i) => go(i)} label={(n) => `${b.goTo} ${n}`} />
                <button
                  type="button"
                  onClick={() => go(page + 1, 1)}
                  aria-label={b.next}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-surface text-slate-900 transition-colors hover:border-toxic-500 hover:text-toxic-500"
                >
                  <ChevronRight size={18} className="rtl:rotate-180" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}

        <div className="mt-12 flex justify-center">
          <CTAButton href="/achievements#best-students">{b.viewAll}</CTAButton>
        </div>
      </div>
    </section>
  );
}
