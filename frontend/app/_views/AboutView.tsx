'use client';

import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { Award, Zap, TrendingUp, Code2, ExternalLink } from 'lucide-react';
import { CountUp } from '@/components/site/CountUp';
import ProfileCard from '@/components/site/ProfileCard';
import TeacherCard from '@/components/site/TeacherCard';
import { Reveal, edgeSide } from '@/components/site/Reveal';
import { useColumns, useIsMobile } from '@/hooks/use-media';
import { useLang } from '@/lib/language-context';
import PageHero from '@/components/site/PageHero';
import { CENTER_STATS } from '@/lib/api';
import { useTeachers } from '@/lib/cms';
import { TeachersGridSkeleton } from '@/components/site/Skeletons';
import { DEVELOPERS } from '@/lib/developers';

const DEV_WAVE_PATHS = [
  'M0 200 C300 100 900 300 1200 200 C1500 100 2100 300 2400 200',
  'M0 220 C250 330 950 90 1200 220 C1450 330 2150 90 2400 220',
  'M0 180 C400 60 800 320 1200 180 C1600 60 2000 320 2400 180',
];

const DEVELOPERS_BG_CSS = `
.dv-root {
  background: linear-gradient(180deg, rgb(var(--plum-deep)) 0%, rgb(var(--plum-deep)) 100%);
}
.dv-bg { position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: 0; }
.dv-blob { position: absolute; border-radius: 50%; }
.dv-blob-1 { width: 60vmax; height: 44vmax; left: -16%; top: -30%;
  background: radial-gradient(closest-side, rgb(var(--plum) / 0.55), transparent); }
.dv-blob-2 { width: 50vmax; height: 38vmax; right: -14%; bottom: -26%;
  background: radial-gradient(closest-side, rgb(255 85 0 / 0.16), transparent); }
.dv-wave-wrap { position: absolute; left: 0; width: 100%;
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 30%, #000 70%, transparent);
          mask-image: linear-gradient(to bottom, transparent, #000 30%, #000 70%, transparent); }
.dv-wave-wrap-1 { top: 6%;  height: 44%; }
.dv-wave-wrap-2 { top: 30%; height: 50%; }
.dv-wave-wrap-3 { top: 54%; height: 38%; }
.dv-waves { display: block; width: 200%; height: 100%; }
.dv-waves path { fill: none; stroke: rgb(var(--plum) / 0.35); stroke-width: 1; vector-effect: non-scaling-stroke; }
.dv-waves-1 { animation: dv-slide 70s linear infinite; }
.dv-waves-2 { animation: dv-slide 95s linear infinite reverse; }
.dv-waves-3 { animation: dv-slide 120s linear infinite; }
@keyframes dv-slide { to { transform: translate3d(-50%, 0, 0); } }
`;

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
    { icon: Award, title: t.about.valueTitle1, text: t.about.valueDesc1 },
    { icon: Zap, title: t.about.valueTitle2, text: t.about.valueDesc2 },
    { icon: TrendingUp, title: t.about.valueTitle3, text: t.about.valueDesc3 },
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
                className="group border border-tint-100 border-t-4 border-t-brand-blue-600 bg-surface p-6 sm:p-8 transition-colors duration-500 hover:border-toxic-500/30 data-[active=true]:border-toxic-500/30"
              >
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

      <section id="developers" className="dv-root relative scroll-mt-28 overflow-hidden py-12 sm:py-16 lg:py-24">
        <style dangerouslySetInnerHTML={{ __html: DEVELOPERS_BG_CSS }} />
        <div className="dv-bg" aria-hidden="true">
          <span className="dv-blob dv-blob-1" />
          <span className="dv-blob dv-blob-2" />
          {[1, 2, 3].map((n) => (
            <div key={n} className={`dv-wave-wrap dv-wave-wrap-${n}`}>
              <svg className={`dv-waves dv-waves-${n}`} viewBox="0 0 2400 400" preserveAspectRatio="none">
                <path d={DEV_WAVE_PATHS[n - 1]} />
              </svg>
            </div>
          ))}
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-20">
          <Reveal className="mb-8 sm:mb-12 flex items-center gap-3">
            <Code2 size={20} className="text-toxic-400" />
            <span className="font-mono text-xs uppercase tracking-widest text-toxic-400">
              {t.developers.title}
            </span>
            <div className="h-px w-16 bg-toxic-500" />
          </Reveal>

          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white lg:text-5xl">
            {t.developers.heading}
          </h2>

          <div className="mt-10 sm:mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2">
            {DEVELOPERS.map((dev, i) => (
              <Reveal key={dev.id} from="up" delay={i * 0.1}>
                <ProfileCard
                  category="developer"
                  name={lang === 'fa' ? dev.full_nameFa : dev.full_name}
                  role={lang === 'fa' ? dev.roleFa : dev.role}
                  imageUrl={dev.photo}
                  categoryLabel={lang === 'fa' ? 'توسعه‌دهنده' : 'Developer'}
                />
                <p
                  className="mx-auto mt-6 max-w-[20rem] font-body text-sm leading-relaxed text-white/80"
                  dir={lang === 'fa' ? 'rtl' : 'ltr'}
                >
                  {lang === 'fa' ? dev.descriptionFa : dev.description}
                </p>
                <a
                  href={dev.portfolio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mx-auto mt-4 flex w-fit items-center gap-2 font-mono text-xs uppercase tracking-widest text-toxic-400 underline-offset-4 hover:underline focus-visible:underline"
                >
                  {t.developers.portfolio}
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
