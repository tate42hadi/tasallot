'use client';

import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { Award, Zap, TrendingUp, ShieldCheck, Sparkles, HeartHandshake } from 'lucide-react';
import { CountUp } from '@/components/site/CountUp';
import TeacherCard from '@/components/site/TeacherCard';
import { Reveal, edgeSide } from '@/components/site/Reveal';
import { useColumns, useIsMobile } from '@/hooks/use-media';
import { useLang } from '@/lib/language-context';
import PageHero from '@/components/site/PageHero';
import { CENTER_STATS } from '@/lib/api';
import { useTeachers } from '@/lib/cms';
import { TeachersGridSkeleton } from '@/components/site/Skeletons';

export default function AboutView() {
  const { t, lang } = useLang();
  const columns = useColumns(2, 3, 3);
  const isMobile = useIsMobile();
  const { teachers, loading: teachersLoading } = useTeachers();

  const staggerStep = isMobile ? 0.14 : 0.09;

  const brandName = lang === 'fa' ? 'تسلط' : 'Tasallot';
  const titleWords = t.about.title.split(' ');
  const titleHead = titleWords.slice(0, -1).join(' ');
  const titleTail = titleWords.slice(-1)[0];

  useEffect(() => {
    if (window.location.hash === '#faculty') {
      const el = document.getElementById('faculty');
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 300);
      }
    }
  }, []);

  const VALUES = [
    { icon: Award, watermark: ShieldCheck, title: t.about.valueTitle1, text: t.about.valueDesc1 },
    { icon: Zap, watermark: Sparkles, title: t.about.valueTitle2, text: t.about.valueDesc2 },
    { icon: TrendingUp, watermark: HeartHandshake, title: t.about.valueTitle3, text: t.about.valueDesc3 },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHero page="about" title={t.about.title} eyebrow={t.home.est} />

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-24">
        <div className="grid lg:grid-cols-[1fr_2fr] gap-8 lg:gap-20">
          <Reveal from="left" className="lg:sticky lg:top-36 lg:self-start">
            <div className="mb-4 flex items-center gap-3">
              <span className="font-mono text-xs text-toxic-500">{t.about.historyLabel}</span>
              <div className="h-px w-16 bg-toxic-500" />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-slate-900 lg:text-4xl">
              {t.about.historyTitle}
            </h2>
          </Reveal>

          <div className="space-y-4 sm:space-y-6">
            {[t.about.historyP1, t.about.historyP2, t.about.historyP3, t.about.historyP4].map((para, idx) => (
              <Reveal
                key={idx}
                as="p"
                from="right"
                delay={idx * 0.1}
                className="font-body text-base sm:text-lg text-slate-700"
              >
                {idx === 0 && para.startsWith(brandName) ? (
                  <>
                    <span className="text-toxic-500">{brandName}</span>
                    {para.slice(brandName.length)}
                  </>
                ) : (
                  para
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-20 py-12 sm:py-16 lg:py-24">
        <div className="grid lg:grid-cols-[1fr_2fr] gap-8 lg:gap-20">
          <Reveal from="left" className="lg:sticky lg:top-36 lg:self-start">
            <div className="mb-4 flex items-center gap-3">
              <span className="font-mono text-xs text-toxic-500">{t.about.missionLabel}</span>
              <div className="h-px w-16 bg-toxic-500" />
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-slate-900 lg:text-4xl">
              {t.about.missionTitle}
            </h2>
          </Reveal>

          <div className="space-y-4 sm:space-y-6">
            <Reveal as="p" from="right" className="font-body text-base sm:text-lg text-slate-700">
              {t.about.missionP1}
            </Reveal>
            <Reveal as="p" from="right" delay={0.1} className="font-body text-base sm:text-lg text-slate-700">
              {t.about.missionP2}
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-tint-50 border-y border-tint-100 py-12 sm:py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-20">
          <div className="grid md:grid-cols-3 gap-4 sm:gap-px">
            {VALUES.map((val, i) => (
              <Reveal
                key={i}
                from={edgeSide(i, VALUES.length)}
                activate
                className="group relative isolate overflow-hidden border border-tint-100 border-t-4 border-t-brand-blue-600 bg-surface p-6 sm:p-8 transition-colors duration-500 hover:border-toxic-500/30 data-[active=true]:border-toxic-500/30"
              >
                <val.watermark
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="pointer-events-none absolute -bottom-6 -right-6 -z-10 h-36 w-36 -rotate-12 text-toxic-500 opacity-[0.2] transition-transform duration-700 ease-out group-hover:scale-110 group-data-[active=true]:scale-110 sm:h-40 sm:w-40"
                />
                <val.icon className="text-toxic-500 transition-transform duration-500 group-hover:scale-110 group-data-[active=true]:scale-110" size={28} />
                <h3 className="mt-5 font-display text-xl sm:text-2xl font-bold text-slate-900">
                  {val.title}
                </h3>
                <p className="mt-3 font-body text-sm text-slate-600">
                  {val.text}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="faculty" className="relative overflow-hidden grid-pattern bg-gradient-to-b from-tint-50 via-surface to-tint-50">
        <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-toxic-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-azure/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24 scroll-mt-32">
        <Reveal className="mb-8 sm:mb-12 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-toxic-500">{t.about.facultyLabel}</span>
            <div className="h-px w-16 bg-toxic-500" />
          </div>
          <span className="font-mono text-xs text-slate-500">
            <CountUp key={teachersLoading ? 'static' : teachers.length} end={teachersLoading ? CENTER_STATS.teachers : teachers.length} locale={lang} duration={1500} /> {t.about.instructors}
          </span>
        </Reveal>

        {teachersLoading ? (
          <TeachersGridSkeleton label={t.achievements.loading} gridClassName="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-3 lg:grid-cols-4" />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {teachers.map((teacher, i) => (
              <TeacherCard
                key={teacher.id}
                name={lang === 'fa' ? teacher.full_nameFa ?? teacher.full_name : teacher.full_name}
                role={lang === 'fa' ? teacher.specialtyFa ?? teacher.specialty : teacher.specialty}
                bio={lang === 'fa' ? teacher.bioFa ?? teacher.bio : teacher.bio}
                imageUrl={teacher.photo || undefined}
                badge={
                  teacher.years_experience != null
                    ? `${new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en').format(teacher.years_experience)} ${t.about.years}`
                    : undefined
                }
                delay={(i % columns) * staggerStep}
              />
            ))}
          </div>
        )}
        </div>
      </section>
    </div>
  );
}
