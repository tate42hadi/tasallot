'use client';

import { BestStudentsSkeleton } from '@/components/site/Skeletons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Medal } from 'lucide-react';
import { useLang } from '@/lib/language-context';
import { Reveal } from '@/components/site/Reveal';
import BestStudentCard from '@/components/site/BestStudentCard';
import { getBestStudents, type BestStudent } from '@/lib/api';

type Filter = 'all' | BestStudent['category'];
const FILTERS: Filter[] = ['all', 'english', 'computer', 'german'];

// With exactly 3 featured students they form a podium: the first (newest) one is in the middle and lifted.
const PODIUM_CLASSES = ['lg:order-2', 'lg:order-1 lg:mt-8', 'lg:order-3 lg:mt-8'];

export default function BestStudents({ showHeading = true }: { showHeading?: boolean }) {
  const { t, lang } = useLang();
  const b = t.bestStudents;
  const [students, setStudents] = useState<BestStudent[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [filter, setFilter] = useState<Filter>('all');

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
    // Pick up students added / deleted in the admin when the visitor comes back to the tab.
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

  // Opened through /best-students#best-students: scroll again once the cards have loaded (the layout shifts).
  useEffect(() => {
    if (status === 'ready' && window.location.hash === '#best-students') {
      document.getElementById('best-students')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [status]);

  const { featured, rest } = useMemo(() => {
    const list = students.filter((s) => filter === 'all' || s.category === filter);
    const top = list.filter((s) => s.is_featured).slice(0, 3);
    return { featured: top, rest: list.filter((s) => !top.includes(s)) };
  }, [students, filter]);

  const words = b.title.split(' ');
  const titleTail = words.pop() ?? '';
  const titleHead = words.join(' ');
  const labelsFor = (s: BestStudent) => ({
    featured: b.featuredBadge,
    cls: b.classLabel,
    time: b.timeLabel,
    department: b.filters[s.category],
  });
  const podium = featured.length === 3;
  // No best students at all (nothing published in the admin yet) vs. nothing in the chosen department.
  const noStudents = status === 'ready' && students.length === 0;
  const isEmpty = status === 'ready' && !noStudents && featured.length + rest.length === 0;

  return (
    <section id="best-students" aria-labelledby="best-students-title" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-12 sm:px-6 sm:py-16 lg:px-20 lg:py-24">
      {showHeading && (
      <Reveal className="mb-8 text-center sm:mb-10">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-toxic-500">{b.label}</p>
        <h2 id="best-students-title" className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {titleHead && <>{titleHead} </>}
          <span className="text-toxic-500">{titleTail}</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl font-body text-sm text-slate-600 sm:text-base">{b.subtitle}</p>
      </Reveal>
      )}

      {/* Department filter tabs (hidden while there is nothing to filter) */}
      {!noStudents && (
      <Reveal className="mb-10 flex flex-wrap justify-center gap-2 sm:mb-14">
        <div role="group" aria-label={b.filtersLabel} className="flex flex-wrap justify-center gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-full border px-4 py-2 font-body text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-toxic-500 ${
                filter === f
                  ? 'border-toxic-500 bg-toxic-500 text-white shadow-md'
                  : 'border-slate-200 bg-surface/70 text-slate-700 hover:border-toxic-500 hover:text-toxic-600'
              }`}
            >
              {b.filters[f]}
            </button>
          ))}
        </div>
      </Reveal>
      )}

      {status === 'loading' && <BestStudentsSkeleton label={b.loading} count={4} />}

      {status === 'error' && (
        <div role="alert" className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-surface/70 p-6 text-center">
          <p className="font-body text-slate-600">{b.error}</p>
          <button
            type="button"
            onClick={() => {
              setStatus('loading');
              load(false);
            }}
            className="mt-4 rounded-full bg-toxic-500 px-5 py-2 font-body text-sm font-semibold text-white hover:bg-toxic-600"
          >
            {b.retry}
          </button>
        </div>
      )}

      {noStudents && (
        <Reveal
          role="status"
          className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-dashed border-tint-200 bg-surface px-6 py-16 text-center shadow-sm"
        >
          <span className="mb-5 grid h-16 w-16 place-items-center rounded-full bg-toxic-500/10 text-toxic-500">
            <Medal size={30} aria-hidden="true" />
          </span>
          <p className="font-display text-xl font-bold text-slate-900 sm:text-2xl">{b.emptyPage}</p>
          <p className="mt-2 max-w-sm font-body text-sm text-slate-600 sm:text-base">{b.emptyPageHint}</p>
        </Reveal>
      )}

      {isEmpty && (
        <p role="status" className="mx-auto max-w-md rounded-2xl border border-dashed border-slate-200 p-8 text-center font-body text-slate-600">
          {b.emptyFilter}
        </p>
      )}

      {status === 'ready' && !isEmpty && !noStudents && (
        <>
          {/* Featured / podium spotlight */}
          {featured.length > 0 && (
            <ul className="mx-auto flex flex-wrap justify-center gap-4 sm:gap-6 lg:items-start">
              <AnimatePresence mode="popLayout">
                {featured.map((s, i) => (
                  <motion.li
                    layout
                    key={s.id}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.25 }}
                    className={`w-full max-w-sm sm:max-w-none sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] ${podium ? PODIUM_CLASSES[i] : ''}`}
                  >
                    <BestStudentCard student={s} featured lang={lang} labels={labelsFor(s)} delay={i * 0.08} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}

          {/* Remaining top students */}
          {rest.length > 0 && (
            <>
              {featured.length > 0 && (
                <h3 className="mb-6 mt-14 text-center font-display text-xl font-bold text-slate-900 sm:mt-20 sm:text-2xl">{b.moreTitle}</h3>
              )}
              <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
                <AnimatePresence mode="popLayout">
                  {rest.map((s, i) => (
                    <motion.li layout key={s.id} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.25 }}>
                      <BestStudentCard student={s} lang={lang} labels={labelsFor(s)} delay={(i % 4) * 0.06} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </>
          )}
        </>
      )}
    </section>
  );
}
