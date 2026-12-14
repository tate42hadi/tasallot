'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { CalendarX2, ChevronRight, Medal, RefreshCw } from 'lucide-react';
import { useLang } from '@/lib/language-context';
import { formatAfs, getCourseBySlug } from '@/lib/api';
import {
  ClassSession,
  Gender,
  fetchClassSessions,
  getSessionStatus,
  isDepartment,
  parseDate,
  remainingParts,
  startOfToday,
} from '@/lib/class-sessions';
import { HeroLoadingOverlay, SessionTableSkeleton } from '@/components/site/Skeletons';
import { usePageHero } from '@/lib/cms';
import type { Language, TranslationDict } from '@/lib/translations';

type Filter = 'all' | Gender;
type LoadState = 'loading' | 'error' | 'ready';
type Kind = 'ongoing' | 'incoming';

const WEEK_ORDER = (day: number) => (day + 1) % 7;

const localeFor = (lang: Language) => (lang === 'fa' ? 'fa-u-ca-gregory' : 'en');

function useFormatters(lang: Language, t: TranslationDict) {
  return useMemo(() => {
    const locale = localeFor(lang);
    const number = new Intl.NumberFormat(locale, { useGrouping: false });
    const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    const hour = new Intl.DateTimeFormat(locale, { hour: 'numeric' }); // hour only: "8 AM"
    const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' });
    const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    const separator = lang === 'fa' ? '، ' : ', ';
    const s = t.sessions;

    const hourOf = (value: number) => hour.format(new Date(2000, 0, 1, value || 0));

    return {
      number: (value: number) => number.format(value),
      date: (value: string) => date.format(parseDate(value)),
      days: (days: number[]) =>
        [...days]
          .sort((a, b) => WEEK_ORDER(a) - WEEK_ORDER(b))
          .map((d) => weekday.format(new Date(2023, 0, 1 + d)))
          .join(separator),
      range: (start: number, end: number) => `${hourOf(start)} – ${hourOf(end)}`,
      /** "3 mon & 4 days", "12 days" (under a month) or "2 mon" */
      duration: ({ months, days }: { months: number; days: number }) => {
        const parts: string[] = [];
        if (months > 0) parts.push(`${number.format(months)} ${s.unitMonth}`);
        if (days > 0 || months === 0) parts.push(`${number.format(days)} ${days === 1 ? s.unitDay : s.unitDays}`);
        return parts.join(` ${s.joiner} `);
      },
      fee: (value: string | null) => formatAfs(value, lang, s.currency),
      until: (days: number) => relative.format(days, 'day'),
    };
  }, [lang, t]);
}

type Formatters = ReturnType<typeof useFormatters>;

interface RowData {
  session: ClassSession;
  remaining: string;
  startsDate: string;
  startsIn: string;
  fee: string;
}

/** Running classes count down from today (it changes by itself every day); upcoming ones show their full length. */
function buildRow(session: ClassSession, kind: Kind, today: Date, f: Formatters, feeOnRequest: string): RowData {
  const start = parseDate(session.startDate);
  const end = parseDate(session.endDate);
  const remaining = kind === 'ongoing' ? remainingParts(today, end) : remainingParts(start, end);
  const daysToStart = Math.round((start.getTime() - today.getTime()) / 86_400_000);
  return {
    session,
    remaining: f.duration(remaining),
    startsDate: f.date(session.startDate),
    startsIn: kind === 'incoming' ? f.until(daysToStart) : '',
    fee: f.fee(session.fee) ?? feeOnRequest,
  };
}

/** Today's date; moves to the next day at midnight even if the page stays open. */
function useToday() {
  const [today, setToday] = useState(startOfToday);
  useEffect(() => {
    const refresh = () =>
      setToday((prev) => {
        const now = startOfToday();
        return now.getTime() === prev.getTime() ? prev : now;
      });
    let timer: ReturnType<typeof setTimeout>;
    const arm = () => {
      const now = new Date();
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
      timer = setTimeout(() => {
        refresh();
        arm();
      }, midnight.getTime() - now.getTime());
    };
    arm();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return today;
}

function Seats({ session, t, f }: { session: ClassSession; t: TranslationDict; f: Formatters }) {
  const ratio = session.capacity > 0 ? Math.min(session.enrolled / session.capacity, 1) : 0;
  const isFull = session.capacity > 0 && session.enrolled >= session.capacity;
  return (
    <div className="min-w-[5.5rem]">
      <div className="flex items-center gap-2">
        <span className="font-body text-sm font-medium text-slate-900">{f.number(session.enrolled)}</span>
        {isFull && (
          <span className="border border-toxic-500/40 bg-toxic-500/10 px-1.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-widest text-toxic-500">
            {t.sessions.full}
          </span>
        )}
      </div>
      <div className="mt-1.5 h-1 w-full bg-tint-100" aria-hidden="true">
        <div className="h-full bg-toxic-500" style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  );
}

function GenderBadge({ gender, t }: { gender: Gender; t: TranslationDict }) {
  return (
    <span className="inline-block border border-tint-200 bg-tint-50 px-2.5 py-1 font-mono text-xs uppercase tracking-widest text-azure-deep">
      {gender === 'boys' ? t.sessions.boys : t.sessions.girls}
    </span>
  );
}

interface TableProps {
  kind: Kind;
  rows: RowData[];
  courseTitle: string;
  t: TranslationDict;
  lang: Language;
  f: Formatters;
}

function SessionTable({ kind, rows, courseTitle, t, lang, f }: TableProps) {
  const incoming = kind === 'incoming';
  const heading = incoming ? t.sessions.incoming : t.sessions.ongoing;
  const empty = incoming ? t.sessions.emptyIncoming : t.sessions.emptyOngoing;
  const headingId = `sessions-${kind}`;
  const th = 'px-4 py-3 text-start font-mono text-xs font-medium uppercase tracking-widest text-slate-500';
  const td = 'px-4 py-4 align-top font-body text-sm text-slate-700';

  return (
    <section aria-labelledby={headingId} className="mb-12">
      <div className="mb-5 flex items-center gap-3">
        <span
          aria-hidden="true"
          className={`h-3 w-3 rounded-full ${incoming ? 'bg-azure' : 'bg-toxic-500'}`}
        />
        <h2 id={headingId} className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          {heading}
        </h2>
        <span className="border border-tint-200 bg-tint-50 px-2.5 py-0.5 font-mono text-xs text-slate-600">
          {f.number(rows.length)}
        </span>
      </div>

      {rows.length === 0 ? (
        <p className="border border-dashed border-tint-200 bg-surface px-5 py-8 text-center font-body text-sm text-slate-600">
          {empty}
        </p>
      ) : (
        <>
          <div className="hidden overflow-x-auto border border-tint-200 bg-surface shadow-sm md:block">
            <table className="w-full border-collapse">
              <caption className="sr-only">{`${heading} — ${courseTitle}`}</caption>
              <thead className="border-b border-tint-200 bg-tint-50">
                <tr>
                  <th scope="col" className={th}>{t.sessions.colCourse}</th>
                  <th scope="col" className={th}>{t.sessions.colTime}</th>
                  <th scope="col" className={th}>{t.sessions.colCapacity}</th>
                  <th scope="col" className={th}>{t.sessions.colEnrolled}</th>
                  {incoming && <th scope="col" className={th}>{t.sessions.colStarts}</th>}
                  <th scope="col" className={th}>{t.sessions.colRemaining}</th>
                  <th scope="col" className={th}>{t.sessions.colFee}</th>
                  <th scope="col" className={th}>{t.sessions.colGender}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-tint-100">
                {rows.map(({ session, remaining, startsDate, startsIn, fee }) => (
                  <tr key={session.id} className="transition-colors hover:bg-toxic-500/5">
                    <th scope="row" className={`${td} text-start font-display font-bold text-slate-900`}>
                      <bdi>{session.courseName}</bdi>
                      {session.teacher && (
                        <span className="mt-1 block font-body text-xs font-normal text-slate-500">{session.teacher}</span>
                      )}
                    </th>
                    <td className={td}>
                      <span className="block">{f.days(session.days)}</span>
                      <span className="mt-1 block text-slate-500">{f.range(session.startHour, session.endHour)}</span>
                    </td>
                    <td className={td}>{f.number(session.capacity)}</td>
                    <td className={td}>
                      <Seats session={session} t={t} f={f} />
                    </td>
                    {incoming && (
                      <td className={td}>
                        <span className="block">{startsDate}</span>
                        <span className="mt-1 block text-slate-500">{startsIn}</span>
                      </td>
                    )}
                    <td className={td}>
                      <bdi>{remaining}</bdi>
                    </td>
                    <td className={`${td} whitespace-nowrap font-semibold text-slate-900`}>
                      <bdi>{fee}</bdi>
                    </td>
                    <td className={td}>
                      <GenderBadge gender={session.gender} t={t} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {rows.map(({ session, remaining, startsDate, startsIn, fee }) => (
              <li key={session.id} className="border border-tint-200 border-t-4 border-t-brand-blue-600 bg-surface p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-bold text-slate-900"><bdi>{session.courseName}</bdi></p>
                    {session.teacher && <p className="mt-0.5 font-body text-xs text-slate-500">{session.teacher}</p>}
                  </div>
                  <GenderBadge gender={session.gender} t={t} />
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 font-body text-sm">
                  <div className="col-span-2">
                    <dt className="font-mono text-xs uppercase tracking-widest text-slate-500">{t.sessions.colTime}</dt>
                    <dd className="mt-1 text-slate-800">
                      {f.days(session.days)} · {f.range(session.startHour, session.endHour)}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-xs uppercase tracking-widest text-slate-500">{t.sessions.colCapacity}</dt>
                    <dd className="mt-1 text-slate-800">{f.number(session.capacity)}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-xs uppercase tracking-widest text-slate-500">{t.sessions.colEnrolled}</dt>
                    <dd className="mt-1">
                      <Seats session={session} t={t} f={f} />
                    </dd>
                  </div>
                  {incoming && (
                    <div>
                      <dt className="font-mono text-xs uppercase tracking-widest text-slate-500">{t.sessions.colStarts}</dt>
                      <dd className="mt-1 text-slate-800">
                        {startsDate}
                        <span className="block text-slate-500">{startsIn}</span>
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="font-mono text-xs uppercase tracking-widest text-slate-500">{t.sessions.colRemaining}</dt>
                    <dd className="mt-1 text-slate-800"><bdi>{remaining}</bdi></dd>
                  </div>
                  <div>
                    <dt className="font-mono text-xs uppercase tracking-widest text-slate-500">{t.sessions.colFee}</dt>
                    <dd className="mt-1 font-semibold text-slate-900"><bdi>{fee}</bdi></dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export default function AvailableClassesView({ slug }: { slug: string }) {
  const { t, lang } = useLang();
  const f = useFormatters(lang, t);
  const today = useToday();
  const hero = usePageHero('classes');
  const department = isDepartment(slug) ? slug : null;
  const course = department ? null : getCourseBySlug(slug);
  const [state, setState] = useState<LoadState>('loading');
  const [sessions, setSessions] = useState<ClassSession[]>([]);
  const [filter, setFilter] = useState<Filter>('all');

  const load = useCallback(async () => {
    setState('loading');
    try {
      setSessions(await fetchClassSessions(slug));
      setState('ready');
    } catch {
      setState('error');
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  const { ongoing, incoming } = useMemo(() => {
    const visible = sessions.filter((s) => filter === 'all' || s.gender === filter);
    const byStart = (a: ClassSession, b: ClassSession) => a.startDate.localeCompare(b.startDate);
    return {
      ongoing: visible
        .filter((s) => getSessionStatus(s, today) === 'ongoing')
        .sort(byStart)
        .map((s) => buildRow(s, 'ongoing', today, f, t.liveClasses.priceOnRequest)),
      incoming: visible
        .filter((s) => getSessionStatus(s, today) === 'incoming')
        .sort(byStart)
        .map((s) => buildRow(s, 'incoming', today, f, t.liveClasses.priceOnRequest)),
    };
  }, [sessions, filter, f, today, t]);

  if (!course && !department) return null;

  const courseTitle = department
    ? t.sessions.deptTitle[department]
    : lang === 'fa'
      ? course!.titleFa
      : course!.title;
  const intro = department ? t.sessions.deptDesc[department] : lang === 'fa' ? course!.descriptionFa : course!.description;
  // "Available" = running or about to start. A department with none of those shows one friendly message.
  const hasAvailable = sessions.some((s) => getSessionStatus(s, today) !== 'ended');
  const departmentEmpty = state === 'ready' && department !== null && !hasAvailable;
  const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: t.sessions.all },
    { id: 'boys', label: t.sessions.boys },
    { id: 'girls', label: t.sessions.girls },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <header style={hero.style} className="hero-photo hero-dark relative border-b border-tint-200 py-12 sm:py-16 lg:py-20">
        {hero.loading && <HeroLoadingOverlay />}
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-20">
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex flex-wrap items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-slate-500">
              <li>
                <Link href="/classes#courses" className="transition-colors hover:text-toxic-500">
                  {t.sessions.back}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight size={14} className="rtl:rotate-180" />
              </li>
              <li aria-current="page" className="text-slate-900">
                {courseTitle}
              </li>
            </ol>
          </nav>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            <span className="block text-toxic-500">{t.sessions.eyebrow}</span>
            {courseTitle}
          </h1>
          <p className="mt-4 max-w-2xl font-body text-base text-slate-600 sm:text-lg" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
            {intro}
          </p>
          <Link
            href="/best-students"
            className="mt-6 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-toxic-500 underline-offset-4 hover:underline focus-visible:underline"
          >
            <Medal size={16} aria-hidden="true" />
            {t.sessions.bestStudentsLink}
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-20 lg:py-16">
        {!departmentEmpty && (
        <div
          role="group"
          aria-label={t.sessions.filterLabel}
          className="mb-10 inline-flex border border-tint-200 bg-surface p-1 shadow-sm"
        >
          {filters.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(item.id)}
                className={`min-w-[5.5rem] px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-widest transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-toxic-500 ${
                  active ? 'bg-toxic-500 text-white' : 'text-slate-700 hover:bg-toxic-500/10 hover:text-toxic-500'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        )}

        {state === 'loading' && <SessionTableSkeleton label={t.sessions.loading} />}

        {state === 'error' && (
          <div role="alert" className="border border-red-300 bg-red-500/5 px-5 py-8 text-center">
            <p className="font-body text-sm text-slate-800">{t.sessions.error}</p>
            <button
              type="button"
              onClick={load}
              className="mt-4 inline-flex items-center gap-2 border border-tint-200 bg-surface px-4 py-2 font-mono text-xs uppercase tracking-widest text-slate-900 transition-colors hover:border-toxic-500 hover:text-toxic-500"
            >
              <RefreshCw size={14} aria-hidden="true" />
              {t.sessions.retry}
            </button>
          </div>
        )}

        {departmentEmpty && (
          <div
            role="status"
            className="mx-auto flex max-w-xl flex-col items-center border border-dashed border-tint-200 bg-surface px-6 py-14 text-center"
          >
            <span className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-toxic-500/10 text-toxic-500">
              <CalendarX2 size={26} aria-hidden="true" />
            </span>
            <p className="font-display text-lg font-bold text-slate-900 sm:text-xl">{t.sessions.emptyDepartment}</p>
          </div>
        )}

        {state === 'ready' && !departmentEmpty && (
          <>
            <SessionTable kind="ongoing" rows={ongoing} courseTitle={courseTitle} t={t} lang={lang} f={f} />
            <SessionTable kind="incoming" rows={incoming} courseTitle={courseTitle} t={t} lang={lang} f={f} />
          </>
        )}

        <aside className="mt-16 flex flex-col items-start justify-between gap-4 border border-tint-200 border-s-4 border-s-toxic-500 bg-surface p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">{t.sessions.enrollTitle}</h2>
            <p className="mt-1 font-body text-sm text-slate-600">{t.sessions.enrollText}</p>
          </div>
          <Link
            href="/contact"
            className="inline-flex shrink-0 items-center bg-toxic-500 px-6 py-3 font-mono text-xs font-medium uppercase tracking-widest text-white transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-toxic-500 focus-visible:ring-offset-2"
          >
            {t.sessions.enrollButton}
          </Link>
        </aside>
      </div>
    </div>
  );
}
