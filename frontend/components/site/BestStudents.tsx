'use client';

import { BestStudentsSkeleton } from '@/components/site/Skeletons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Code, GraduationCap, Globe, Medal } from 'lucide-react';
import { useLang } from '@/lib/language-context';
import { Reveal } from '@/components/site/Reveal';
import BestStudentCard from '@/components/site/BestStudentCard';
import { CountUp } from '@/components/site/CountUp';
import { getBestStudents, type BestStudent } from '@/lib/api';

type Department = BestStudent['category'];

const DEPARTMENTS: Department[] = ['english', 'german', 'computer'];

const DEPARTMENT_ICONS: Record<Department, typeof GraduationCap> = {
  english: GraduationCap,
  computer: Code,
  german: Globe,
};

const DEPARTMENT_ACCENT: Record<Department, string> = {
  english: 'text-toxic-500',
  computer: 'text-azure',
  german: 'text-emerald-600',
};

export default function BestStudents({ showHeading = true }: { showHeading?: boolean }) {
  const { t, lang } = useLang();
  const b = t.bestStudents;
  const [students, setStudents] = useState<BestStudent[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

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

  useEffect(() => {
    if (status !== 'ready') return;
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [status]);

  const byDepartment = useMemo(
    () =>
      DEPARTMENTS.reduce(
        (groups, department) => ({ ...groups, [department]: students.filter((s) => s.category === department) }),
        {} as Record<Department, BestStudent[]>
      ),
    [students]
  );

  const words = b.title.split(' ');
  const titleTail = words.pop() ?? '';
  const titleHead = words.join(' ');
  const titles: Record<Department, string> = {
    english: b.deptEnglish,
    computer: b.deptComputer,
    german: b.deptGerman,
  };
  const labelsFor = (s: BestStudent) => ({
    featured: b.featuredBadge,
    cls: b.classLabel,
    time: b.timeLabel,
    department: b.filters[s.category],
  });

  return (
    <section id="best-students" aria-labelledby={showHeading ? 'best-students-title' : undefined} className="mx-auto max-w-7xl scroll-mt-28 px-4 py-12 sm:px-6 sm:py-16 lg:px-20 lg:py-24">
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

      {status === 'loading' && <BestStudentsSkeleton label={b.loading} count={6} />}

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

      {status === 'ready' &&
        DEPARTMENTS.map((department) => {
          const list = byDepartment[department];
          const Icon = DEPARTMENT_ICONS[department];
          return (
            <div key={department} id={department} className="mb-16 scroll-mt-28 lg:mb-20">
              <Reveal className="mb-8 flex items-center gap-3 sm:gap-4 lg:mb-10">
                <Icon className={DEPARTMENT_ACCENT[department]} size={24} />
                <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl lg:text-3xl">
                  {titles[department]}
                </h2>
                <span className="ms-auto hidden font-mono text-xs uppercase tracking-widest text-slate-400 sm:block">
                  <CountUp end={list.length} locale={lang} duration={1200} /> {b.studentsCount}
                </span>
              </Reveal>

              {list.length === 0 ? (
                <Reveal
                  role="status"
                  className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-dashed border-tint-200 bg-surface px-6 py-12 text-center shadow-sm"
                >
                  <span className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-toxic-500/10 text-toxic-500">
                    <Medal size={26} aria-hidden="true" />
                  </span>
                  <p className="font-body text-sm text-slate-600 sm:text-base">{b.deptEmpty}</p>
                </Reveal>
              ) : (
                <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                  {list.map((s, i) => (
                    <li key={s.id}>
                      <BestStudentCard student={s} featured={s.is_featured} lang={lang} labels={labelsFor(s)} delay={(i % 3) * 0.06} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
    </section>
  );
}
