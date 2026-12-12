'use client';

/** "Available Classes" on the Classes page — live from Django (/api/classes/), with department filter tabs. */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, CalendarDays, Tag, UserRound } from 'lucide-react';
import { ClassCardSkeletons } from '@/components/site/Skeletons';
import { Reveal } from '@/components/site/Reveal';
import { useLang } from '@/lib/language-context';
import { formatAfs, getClasses, type ClassItem } from '@/lib/api';

type Filter = 'all' | ClassItem['category'];
const FILTERS: Filter[] = ['all', 'english', 'computer', 'german'];

export default function LiveClasses() {
  const { t, lang } = useLang();
  const c = t.liveClasses;
  const [items, setItems] = useState<ClassItem[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [filter, setFilter] = useState<Filter>('all');

  const load = useCallback(async (silent: boolean) => {
    try {
      setItems(await getClasses());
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

  const visible = useMemo(() => items.filter((i) => filter === 'all' || i.category === filter), [items, filter]);

  const formatDate = (value: string) => {
    const d = new Date(`${value}T00:00:00`);
    if (Number.isNaN(d.getTime())) return value;
    return new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR-u-ca-gregory' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' }).format(d);
  };
  const formatPrice = (value: string | null) => {
    return formatAfs(value, lang, c.currency) ?? c.priceOnRequest;
  };

  return (
    <section id="available-classes" aria-labelledby="available-classes-title" className="mx-auto max-w-7xl scroll-mt-28 px-4 pb-16 sm:px-6 sm:pb-20 lg:px-20 lg:pb-28">
      <Reveal className="mb-8 text-center sm:mb-10">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-toxic-500">{c.label}</p>
        <h2 id="available-classes-title" className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {c.title}
        </h2>
        <p className="mx-auto mt-4 max-w-2xl font-body text-sm text-slate-600 sm:text-base">{c.subtitle}</p>
      </Reveal>

      <div role="group" aria-label={c.filtersLabel} className="mb-10 flex flex-wrap justify-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-4 py-2 font-body text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-toxic-500 ${
              filter === f ? 'border-toxic-500 bg-toxic-500 text-white shadow-md' : 'border-slate-200 bg-surface/70 text-slate-700 hover:border-toxic-500 hover:text-toxic-600'
            }`}
          >
            {t.bestStudents.filters[f]}
          </button>
        ))}
      </div>

      {status === 'loading' && <ClassCardSkeletons label={c.loading} />}

      {status === 'error' && (
        <div role="alert" className="mx-auto max-w-md border border-slate-200 bg-surface/70 p-6 text-center">
          <p className="font-body text-slate-600">{c.error}</p>
          <button
            type="button"
            onClick={() => {
              setStatus('loading');
              load(false);
            }}
            className="mt-4 rounded-full bg-toxic-500 px-5 py-2 font-body text-sm font-semibold text-white hover:opacity-90"
          >
            {c.retry}
          </button>
        </div>
      )}

      {status === 'ready' && visible.length === 0 && (
        <p role="status" className="mx-auto max-w-md border border-dashed border-slate-200 p-8 text-center font-body text-slate-600">
          {items.length === 0 ? c.emptyAll : c.emptyFilter}
        </p>
      )}

      {status === 'ready' && visible.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((item) => (
              <motion.li
                layout
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col border border-slate-200 border-t-4 border-t-brand-blue-600 bg-surface p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6"
              >
                <span className="self-start border border-tint-200 bg-tint-50 px-3 py-1.5 font-mono text-xs uppercase tracking-widest text-azure-deep">
                  {t.bestStudents.filters[item.category]}
                </span>
                <h3 className="mt-4 font-display text-xl font-bold text-slate-900 lg:text-2xl">{item.course_name}</h3>
                <dl className="mt-5 flex-1 space-y-2 border-t border-tint-100 pt-4 font-body text-sm text-slate-700">
                  {item.teacher_names && (
                    <div className="flex items-center gap-2">
                      <dt className="sr-only">{c.teacher}</dt>
                      <UserRound size={14} className="text-toxic-500" aria-hidden="true" />
                      <dd>{item.teacher_names}</dd>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <dt className="sr-only">{c.startDate}</dt>
                    <CalendarDays size={14} className="text-toxic-500" aria-hidden="true" />
                    <dd>
                      <span className="text-slate-500">{c.startDate}: </span>
                      <bdi>{formatDate(item.start_date)}</bdi>
                    </dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <dt className="sr-only">{c.price}</dt>
                    <Tag size={14} className="text-toxic-500" aria-hidden="true" />
                    <dd className="font-semibold">
                      <bdi>{formatPrice(item.price)}</bdi>
                    </dd>
                  </div>
                </dl>
                <Link
                  href={`/classes/${item.category}/available`}
                  className="group/link mt-5 inline-flex items-center gap-1.5 self-start font-mono text-xs font-medium uppercase tracking-widest text-toxic-500 underline-offset-4 hover:underline focus-visible:underline"
                >
                  {c.viewAll}
                  <ArrowRight size={14} className="transition-transform duration-300 group-hover/link:translate-x-1 rtl:rotate-180 rtl:group-hover/link:-translate-x-1" aria-hidden="true" />
                </Link>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}
