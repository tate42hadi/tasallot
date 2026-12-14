'use client';

import { motion } from 'framer-motion';
import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, GraduationCap, Code, Globe, Medal } from 'lucide-react';
import { CountUp } from '@/components/site/CountUp';
import { Reveal } from '@/components/site/Reveal';
import { useColumns, useIsMobile } from '@/hooks/use-media';
import { useLang } from '@/lib/language-context';
import PageHero from '@/components/site/PageHero';
import { CLASSES, CourseClass } from '@/lib/api';
import CardBackdrop from '@/components/site/CardBackdrop';
import { getCardImage } from '@/lib/card-images';

type Category = 'English' | 'Computer' | 'German';

const CATEGORY_ICONS: Record<Category, typeof GraduationCap> = {
  English: GraduationCap,
  Computer: Code,
  German: Globe,
};

const CATEGORY_ACCENT: Record<Category, string> = {
  English: 'text-toxic-500',
  Computer: 'text-azure',
  German: 'text-emerald-600',
};

export default function ClassesView() {
  const { t, lang } = useLang();
  const columns = useColumns(1, 2, 3);
  const isMobile = useIsMobile();
  const staggerStep = isMobile ? 0.14 : 0.09;
  const staggerGroup = columns === 1 ? 3 : columns;

  const titleWords = t.classes.title.split(' ');
  const titleHead = titleWords.slice(0, -1).join(' ');
  const titleTail = titleWords.slice(-1)[0];

  const CATEGORIES: Category[] = ['English', 'Computer', 'German'];

  useEffect(() => {
    if (window.location.hash === '#courses') {
      const el = document.getElementById('courses');
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 300);
      }
    }
  }, []);

  const renderClassCard = (cls: CourseClass, i: number) => {
    const cardImage = getCardImage(cls.slug);
    return (
      <Reveal
        key={cls.id}
        from="up"
        delay={(i % staggerGroup) * staggerStep}
        activate
        className={`group relative isolate flex flex-col overflow-hidden ${cardImage ? 'photo-card' : ''} border border-slate-200 border-t-4 border-t-brand-blue-600 bg-surface p-5 sm:p-6 transition-all duration-500 hover:border-toxic-500/40 shadow-sm hover:shadow-md data-[active=true]:border-toxic-500/40 data-[active=true]:shadow-md`}
      >
        {cardImage && <CardBackdrop image={cardImage} />}
        <div className="flex items-center justify-between">
          <span className="border border-tint-200 bg-tint-50 px-3 py-1.5 font-mono text-xs uppercase tracking-widest text-azure-deep">
            {t.levels[cls.level as keyof typeof t.levels] || cls.level}
          </span>
        </div>

        <h3 className="mt-5 font-display text-xl font-bold text-slate-900 transition-transform duration-500 group-hover:translate-x-1 group-data-[active=true]:translate-x-1 lg:text-2xl" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
          {lang === 'fa' ? cls.titleFa : cls.title}
        </h3>

        <p className="mt-2 flex-1 font-body text-sm text-slate-600" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
          {lang === 'fa' ? cls.descriptionFa : cls.description}
        </p>

        {cls.instructor && (
          <p className="mt-4 flex items-center gap-2 font-mono text-sm uppercase tracking-widest text-slate-500" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
            <BookOpen size={14} className="text-toxic-500" />
            {lang === 'fa' ? cls.instructorFa : cls.instructor}
          </p>
        )}

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-tint-100 pt-4">
          <Link
            href={`/classes/${cls.category.toLowerCase()}/available`}
            aria-label={`${t.classes.availableClasses}: ${lang === 'fa' ? cls.titleFa : cls.title}`}
            className="group/link inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-widest text-toxic-500 underline-offset-4 hover:underline focus-visible:underline"
          >
            {t.classes.availableClasses}
            <ArrowRight size={14} className="transition-transform duration-300 group-hover/link:translate-x-1 rtl:rotate-180 rtl:group-hover/link:-translate-x-1" aria-hidden="true" />
          </Link>
          <span className="font-mono text-xs uppercase tracking-widest text-slate-500" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
            {lang === 'fa' ? cls.durationFa : cls.duration}
          </span>
        </div>
        <Link
          href="/best-students"
          aria-label={`${t.classes.bestStudents}: ${lang === 'fa' ? cls.titleFa : cls.title}`}
          className="mt-3 inline-flex items-center gap-1.5 self-start font-mono text-xs uppercase tracking-widest text-slate-500 underline-offset-4 transition-colors hover:text-toxic-500 hover:underline focus-visible:text-toxic-500"
        >
          <Medal size={14} aria-hidden="true" />
          {t.classes.bestStudents}
        </Link>
      </Reveal>
    );
  };

  const renderCategorySection = (category: Category) => {
    const catClasses = CLASSES.filter((c) => c.category === category);
    if (catClasses.length === 0) return null;
    const Icon = CATEGORY_ICONS[category];
    const catTitleKey = `cat${category}` as keyof typeof t.classes;
    const catDescKey = `${catTitleKey}Desc` as keyof typeof t.classes;

    return (
      <div key={category} id={category.toLowerCase()} className="mb-16 scroll-mt-28 lg:mb-20">
        <Reveal className="mb-8 lg:mb-10 flex items-center gap-3 sm:gap-4">
          <Icon className={CATEGORY_ACCENT[category]} size={24} />
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 lg:text-3xl">
              {t.classes[catTitleKey]}
            </h2>
            <p className="mt-1 hidden font-body text-sm text-slate-600 sm:block">
              {t.classes[catDescKey]}
            </p>
          </div>
          <div className="ms-auto flex flex-col items-end gap-2">
            <span className="hidden font-mono text-xs uppercase tracking-widest text-slate-400 sm:block">
              <CountUp end={catClasses.length} locale={lang} duration={1200} /> {t.classes.classCount}
            </span>
            <Link
              href={`/classes/${category.toLowerCase()}/available`}
              className="group/link inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-widest text-toxic-500 underline-offset-4 hover:underline focus-visible:underline"
            >
              {t.classes.availableClasses}
              <ArrowRight size={14} className="transition-transform duration-300 group-hover/link:translate-x-1 rtl:rotate-180 rtl:group-hover/link:-translate-x-1" aria-hidden="true" />
            </Link>
            <Link
              href="/best-students"
              className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-slate-500 underline-offset-4 hover:text-toxic-500 hover:underline focus-visible:underline"
            >
              <Medal size={14} aria-hidden="true" />
              {t.classes.bestStudents}
            </Link>
          </div>
        </Reveal>

        <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {catClasses.map((cls, i) => renderClassCard(cls, i))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHero page="classes" title={t.classes.title} subtitle={t.classes.subtitle} eyebrow={t.home.est} />

      <section id="courses" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-24 scroll-mt-28">
        {CATEGORIES.map((cat) => renderCategorySection(cat))}
      </section>
    </div>
  );
}
