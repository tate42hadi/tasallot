'use client';

import { motion } from 'framer-motion';
import {
  ArrowDown,
  BookOpen,
  Users,
  Award,
  GraduationCap,
  Code,
  Globe,
  UsersRound,
  Presentation,
  Languages,
  TrendingUp,
} from 'lucide-react';
import { CTAButton } from '@/components/site/CTAButton';
import { FarsiMarquee } from '@/components/site/FarsiMarquee';
import { CountUp } from '@/components/site/CountUp';
import { Reveal, edgeSide } from '@/components/site/Reveal';
import { useLang } from '@/lib/language-context';
import Link from 'next/link';
import Image from 'next/image';
import { CENTER_STATS } from '@/lib/api';
import type { CSSProperties } from 'react';
import { SECTION_FALLBACK_IMAGE, pickLang, spotlightOf, useSiteMedia, useTeachers, usePageHero } from '@/lib/cms';
import { FieldsSkeleton, HeroLoadingOverlay, SpotlightSkeleton } from '@/components/site/Skeletons';
import ProfileImage from '@/components/site/ProfileImage';
import AchievementsSwiper from '@/components/site/AchievementsSwiper';
import HeroBackdrop from '@/components/site/HeroBackdrop';
import CardBackdrop from '@/components/site/CardBackdrop';
import { FIELD_CARD_IMAGES, getCardImage } from '@/lib/card-images';

export default function HomeView() {
  const { t, lang: locale } = useLang();

  const hero = usePageHero('home');
  const { teachers, loading: teachersLoading } = useTeachers();
  const fieldsMain = useSiteMedia('fields_main');
  const fieldItems = useSiteMedia('fields');

  // The Home spotlight is managed in Django admin > Teachers ("Show on home" + "Home order").
  const spotlightTeachers = spotlightOf(teachers);
  const CENTER_INDEX = Math.floor(spotlightTeachers.length / 2);

  const STATS = [
    { icon: Users, watermark: UsersRound, label: t.home.statsStudents, value: CENTER_STATS.students, suffix: '', grouping: true },
    { icon: GraduationCap, watermark: Presentation, label: t.home.statsTeachers, value: teachersLoading ? CENTER_STATS.teachers : teachers.length, suffix: '', grouping: true },
    { icon: BookOpen, watermark: Languages, label: t.home.statsClasses, value: CENTER_STATS.classes, suffix: '', grouping: true },
    { icon: Award, watermark: TrendingUp, label: t.home.statsSuccess, value: CENTER_STATS.successRate, suffix: '%', grouping: true },
  ];

  const FEATURES = [
    { title: t.home.feature1Title, description: t.home.feature1Desc },
    { title: t.home.feature2Title, description: t.home.feature2Desc },
    { title: t.home.feature3Title, description: t.home.feature3Desc },
  ];

  const FIELD_STYLE: Record<string, { icon: typeof GraduationCap; color: string }> = {
    english: { icon: GraduationCap, color: 'text-toxic-500' },
    computer: { icon: Code, color: 'text-azure' },
    german: { icon: Globe, color: 'text-emerald-600' },
  };
  const fieldsImage = fieldsMain.loading ? undefined : (fieldsMain.items[0]?.image ?? SECTION_FALLBACK_IMAGE.fields_main);
  const fieldsStyle = (fieldsImage ? { ['--fields-img' as string]: `url("${fieldsImage}")` } : {}) as CSSProperties;

  return (
    <div className="min-h-screen bg-slate-50">
      <section style={hero.style} className="hero-photo hero-dark relative min-h-[90vh] overflow-hidden">
        {hero.loading && <HeroLoadingOverlay />}
        <HeroBackdrop rings />

        <div className="absolute left-4 top-1/2 hidden -translate-y-1/2 -rotate-90 lg:block">
          <span className="font-mono text-[10px] uppercase tracking-[0.4em] text-slate-400">
            {t.home.est}
          </span>
        </div>
        <div className="relative z-10 mx-auto flex min-h-[90vh] max-w-7xl flex-col justify-center px-4 pb-16 sm:px-6 sm:pb-20 lg:px-20">
          <div>
            <div>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mb-6 inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/5 px-4 py-2 backdrop-blur"
              >
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-toxic-500 opacity-60" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-toxic-500" />
                </span>
                <span className="font-mono text-xs uppercase tracking-[0.3em] text-toxic-500">
                  {t.home.badge}
                </span>
              </motion.div>

              <h1 className="space-y-0 font-display text-5xl font-bold leading-[1.05] tracking-tighter sm:text-7xl lg:text-8xl">
                  <motion.span
                    initial={{ opacity: 0, y: 36 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ease: [0.22, 1, 0.36, 1], delay: 0.4, duration: 0.6 }}
                    className="block text-[1.22em] leading-[1.02] text-slate-900"
                  >
                    {/* the centre's name: bigger, and the double "ll" in orange (Dari has none, so it stays plain) */}
                    {t.home.heroLine1.split(/(ll)/i).map((part, i) =>
                      i % 2 === 1 ? (
                        <span key={i} className="text-toxic-500">
                          {part}
                        </span>
                      ) : (
                        part
                      )
                    )}
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, y: 36 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ease: [0.22, 1, 0.36, 1], delay: 0.5, duration: 0.6 }}
                    className="block text-slate-900"
                  >
                    {t.home.heroLine2}
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, y: 36 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ease: [0.22, 1, 0.36, 1], delay: 0.6, duration: 0.6 }}
                    className="block text-stroke-blue"
                  >
                    {t.home.heroLine3}
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, y: 36 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ease: [0.22, 1, 0.36, 1], delay: 0.7, duration: 0.6 }}
                    className="flex flex-wrap items-center gap-x-4"
                  >
                    <span className="text-toxic-500">{t.home.heroLine4a}</span>
                    <span className="text-azure">{t.home.heroLine4b}</span>
                  </motion.span>
                </h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                className="mt-8 max-w-2xl font-body text-base text-slate-600 sm:text-lg"
              >
                {t.home.description}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0 }}
                className="mt-10 flex items-center gap-6 flex-wrap"
              >
                <CTAButton href="/classes#courses">{t.home.ctaEnroll}</CTAButton>
                <Link
                  href="/about#faculty"
                  className="group font-mono text-sm uppercase tracking-widest text-slate-600 hover:text-toxic-500"
                >
                  <span className="underline-offset-4 group-hover:underline">{t.home.meetTeam}</span>
                </Link>
              </motion.div>
            </div>

          </div>
        </div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <div className="flex flex-col items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              {t.home.scroll}
            </span>
            <ArrowDown size={16} className="text-toxic-500" />
          </div>
        </motion.div>
      </section>

      <FarsiMarquee />

      <section className="bg-surface py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 sm:gap-6 sm:px-6 lg:grid-cols-4 lg:px-20">
          {STATS.map((stat, i) => (
            <Reveal key={i} from="up" delay={i * 0.1} activate className="achievement-card">
              <stat.watermark
                aria-hidden="true"
                strokeWidth={1.5}
                className="achievement-card__watermark pointer-events-none absolute -bottom-5 -right-5 -z-10 h-28 w-28 -rotate-12 opacity-[0.2] sm:h-32 sm:w-32"
              />
              <span className="achievement-card__badge">
                <stat.icon size={20} />
              </span>
              <CountUp
                end={stat.value}
                suffix={stat.suffix}
                grouping={stat.grouping}
                locale={locale}
                className="achievement-card__num"
              />
              <span className="achievement-card__label font-mono uppercase tracking-widest">
                {stat.label}
              </span>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-tint-50 py-24 lg:py-32">

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-20">
          <div className="grid lg:grid-cols-[1fr_2fr] gap-12 lg:gap-20">
            <Reveal from="left" className="lg:sticky lg:top-36 lg:self-start">
              <div className="mb-4 flex items-center gap-3">
                <div className="h-px w-16 bg-toxic-500" />
              </div>
              <h2 className="font-display text-4xl font-bold leading-tight tracking-tight text-slate-900 lg:text-5xl">
                {t.home.doctrineTitle}
              </h2>
              <p className="mt-6 font-body text-slate-600">
                {t.home.doctrineDesc}
              </p>
            </Reveal>

            <div className="space-y-px">
              {FEATURES.map((feature, i) => (
                <Reveal
                  key={i}
                  from="right"
                  delay={i * 0.1}
                  activate
                  className="group relative border-t border-tint-200 py-10 transition-colors hover:border-toxic-500/40 data-[active=true]:border-toxic-500/40"
                >
                  <div className="flex items-start gap-6">
                    <div className="flex-1">
                      <h3 className="font-display text-xl font-bold text-slate-900 transition-transform duration-500 group-hover:translate-x-2 group-data-[active=true]:translate-x-2 lg:text-2xl">
                        {feature.title}
                      </h3>
                      <p className="mt-3 max-w-lg font-body text-sm text-slate-600 lg:text-base">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-0 h-px w-0 bg-toxic-500 transition-all duration-700 group-hover:w-full group-data-[active=true]:w-full" />
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface py-24 lg:py-32">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-20">
          <Reveal as="p" className="font-mono text-xs uppercase tracking-[0.3em] text-toxic-500">
            {t.home.teamEyebrow}
          </Reveal>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            {t.home.teamTitle}
          </h2>

          {teachersLoading ? (
            <SpotlightSkeleton label={t.achievements.loading} />
          ) : (
            <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-5 sm:gap-x-4 lg:gap-x-6">
              {spotlightTeachers.map((teacher, i) => {
                const isCenter = i === CENTER_INDEX;
                const name = (locale === 'fa' && teacher.full_nameFa) || teacher.full_name;
                const role = (locale === 'fa' && teacher.specialtyFa) || teacher.specialty;
                return (
                  <Reveal
                    key={teacher.id}
                    from="up"
                    delay={i * 0.08}
                    activate
                    className={`group flex flex-col items-center ${
                      isCenter ? 'col-span-2 order-first sm:order-none sm:col-span-1' : ''
                    }`}
                  >
                    <ProfileImage
                      src={teacher.photo}
                      name={name}
                      sizes="(min-width: 640px) 128px, 96px"
                      className="teacher-avatar h-24 w-24 border-4 border-azure/20 shadow-md sm:h-32 sm:w-32"
                    />
                    <h3 className="mt-4 font-display text-sm font-bold text-slate-900 sm:text-base">{name}</h3>
                    <p className="mt-1 text-xs text-slate-500 sm:text-sm">{role}</p>
                  </Reveal>
                );
              })}
            </div>
          )}

          <div className="mt-14 flex justify-center">
            <CTAButton href="/about#faculty">{t.home.teamButton}</CTAButton>
          </div>
        </div>
      </section>

      <section className="bg-tint-50 py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-20">
          <div className="text-center">
            <Reveal as="p" className="font-mono text-xs uppercase tracking-[0.3em] text-toxic-500">
              {t.home.achievementsEyebrow}
            </Reveal>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              {t.home.achievementsTitle}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl font-body text-base text-slate-600 sm:text-lg">
              {t.home.achievementsSubtitle}
            </p>
          </div>

          <Reveal className="mt-12 w-full">
            <AchievementsSwiper section="proud_moments" />
          </Reveal>

          <div className="mt-12 flex justify-center">
            <CTAButton href="/achievements">{t.home.achievementsButton}</CTAButton>
          </div>
        </div>
      </section>

      <section style={fieldsStyle} className="fields-bg hero-dark relative py-24 lg:py-32">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-20">
          <Reveal className="mb-4 flex items-center gap-3">
            <div className="h-px w-16 bg-toxic-500" />
          </Reveal>
          <h2 className="font-display text-4xl font-bold tracking-tight text-white lg:text-5xl">
            {t.home.languagesTitle}
          </h2>
          <p className="mt-4 max-w-xl font-body text-white">
            {t.home.languagesSubtitle}
          </p>

          {fieldItems.loading ? (
            <div className="mt-16">
              <FieldsSkeleton label={t.achievements.loading} />
            </div>
          ) : (
            <div className="mt-16 grid gap-6 md:grid-cols-3">
              {fieldItems.items.map((field, i) => {
                const style = FIELD_STYLE[field.category ?? ''] ?? FIELD_STYLE.english;
                const FieldIcon = style.icon;
                const title = pickLang(field.title, locale);
                const cardImage = getCardImage(FIELD_CARD_IMAGES[field.category ?? '']);
                return (
                  <Reveal
                    key={field.id}
                    from={edgeSide(i, fieldItems.items.length)}
                    activate
                    className={`group relative isolate overflow-hidden ${cardImage ? 'photo-card photo-card--dark' : ''} border border-white/15 border-t-4 border-t-toxic-500 bg-white/10 backdrop-blur-md transition-all duration-500 hover:border-toxic-400/60 hover:bg-white/20 hover:shadow-lg data-[active=true]:border-toxic-400/60 data-[active=true]:bg-white/20 data-[active=true]:shadow-lg`}
                  >
                    {cardImage && <CardBackdrop image={cardImage} tone="dark" />}
                    {field.hasOwnImage && (
                      <div className="relative aspect-[16/9] w-full overflow-hidden">
                        <Image
                          src={field.image}
                          alt={pickLang(field.alt, locale) || title}
                          fill
                          sizes="(min-width: 768px) 33vw, 100vw"
                          draggable={false}
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="p-8">
                      <div className="mb-6 flex items-center justify-between">
                        <FieldIcon className={`${style.color} transition-transform duration-500 group-hover:scale-110 group-data-[active=true]:scale-110`} size={32} />
                      </div>
                      <h3 className="font-display text-2xl font-bold text-white">{title}</h3>
                      <p className="mt-3 font-body text-sm text-white">{pickLang(field.caption, locale)}</p>
                      <Link
                        href={`/classes#${field.category || 'courses'}`}
                        className="mt-6 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-toxic-400 hover:underline"
                      >
                        {t.home.exploreClasses}
                        <ArrowDown size={12} className="-rotate-90" />
                      </Link>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="relative overflow-hidden bg-brand-blue-900 py-24 lg:py-32">

        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-20">
          <Reveal className="mb-8 flex justify-center">
            <Image
              src="/images/logo.webp"
              alt={locale === 'fa' ? 'لوگوی تسلط' : 'Tasallot logo'}
              width={80}
              height={80}
              className="h-20 w-20 object-contain"
            />
          </Reveal>
          <Reveal className="mb-6 flex items-center justify-center gap-3">
            <div className="h-px w-12 bg-toxic-500" />
            <span className="font-mono text-sm uppercase tracking-[0.3em] text-toxic-500">
              {t.home.ready}
            </span>
            <div className="h-px w-12 bg-toxic-500" />
          </Reveal>

          <h2 className="font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-6xl lg:text-7xl">
            {t.home.ctaSectionTitle}
          </h2>

          <Reveal as="p" delay={0.15} className="mt-6 max-w-2xl mx-auto font-body text-lg text-brand-blue-100">
            {t.home.ctaSectionDesc}
          </Reveal>

          <Reveal delay={0.2} className="mt-12 flex items-center justify-center gap-6 flex-wrap">
            <CTAButton href="/classes#courses">{t.home.ctaEnrollNow}</CTAButton>
            <Link
              href="/contact"
              className="group font-mono text-sm uppercase tracking-widest text-slate-400 hover:text-toxic-500"
            >
              <span className="underline-offset-4 group-hover:underline">{t.nav.contact}</span>
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
