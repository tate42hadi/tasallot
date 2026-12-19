'use client';

import { useEffect, useRef, useState, type ComponentType } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  MapPin,
  Phone,
  Clock,
  Instagram,
  Facebook,
  MessageCircle,
  Send,
  ArrowUpRight,
  Check,
  Copy,
} from 'lucide-react';
import { Reveal } from '@/components/site/Reveal';
import { useLang } from '@/lib/language-context';
import PageHero from '@/components/site/PageHero';
import ContactForm from '@/components/site/ContactForm';
import { SOCIAL_LINKS, type SocialId } from '@/lib/social';

const PHONE_NUMBERS = [
  '+93 78 595 6719',
  '+93 78 031 7194',
  '+93 78 094 0714',
];

const TOAST_MS = 1800;

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const done = document.execCommand('copy');
    document.body.removeChild(area);
    return done;
  }
}

const SOCIAL_META: Record<
  SocialId,
  {
    icon: ComponentType<{ size?: number | string; className?: string; strokeWidth?: number | string }>;
    handle: string;
    accentClass: string;
    glowClass: string;
  }
> = {
  instagram: {
    icon: Instagram,
    handle: '@tasallot.center',
    accentClass: 'group-hover/soc:border-pink-500/60 group-hover/soc:text-pink-500',
    glowClass: 'from-pink-500/15 via-orange-500/10 to-transparent',
  },
  facebook: {
    icon: Facebook,
    handle: 'Tasallot Center',
    accentClass: 'group-hover/soc:border-blue-500/60 group-hover/soc:text-blue-500',
    glowClass: 'from-blue-500/15 via-sky-500/10 to-transparent',
  },
  whatsapp: {
    icon: MessageCircle,
    handle: '078 595 6719',
    accentClass: 'group-hover/soc:border-emerald-500/60 group-hover/soc:text-emerald-500',
    glowClass: 'from-emerald-500/15 via-teal-500/10 to-transparent',
  },
  telegram: {
    icon: Send,
    handle: '@tasallot_herat',
    accentClass: 'group-hover/soc:border-sky-400/60 group-hover/soc:text-sky-400',
    glowClass: 'from-sky-400/15 via-cyan-500/10 to-transparent',
  },
};

export default function ContactView() {
  const { t, lang } = useLang();
  const reduce = useReducedMotion();
  const [toast, setToast] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const copyNumber = async (num: string) => {
    if (!(await copyText(num))) return;
    setToast(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(false), TOAST_MS);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHero page="contact" title={t.contact.title} subtitle={t.contact.subtitle} eyebrow={t.home.est} />

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-20 py-16 lg:py-24">
        <div className="grid gap-8 lg:grid-cols-2">
          <Reveal
            from="left"
            activate
            className="group relative flex flex-col justify-between border border-slate-200 border-t-4 border-t-brand-blue-600 bg-surface p-8 lg:p-10 transition-all duration-500 hover:border-toxic-500/40 hover:shadow-lg data-[active=true]:border-toxic-500/40 data-[active=true]:shadow-lg"
          >
            <div>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center border-2 border-toxic-500 bg-toxic-500/10">
                  <MapPin size={24} className="text-toxic-500" />
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900 lg:text-3xl">
                  {t.contact.addressTitle}
                </h2>
              </div>
              <p className="font-body text-lg text-slate-700 leading-relaxed">
                {t.contact.addressLine1}
              </p>

              <div className="mt-6 aspect-[4/3] w-full overflow-hidden border border-slate-200 bg-tint-100 sm:aspect-[16/10]">
                <iframe
                  title={t.contact.mapTitle}
                  src="https://www.google.com/maps?q=Jebraeel+Bahar+Zendegi+Square+Herat&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            </div>

            <a
              href="https://www.google.com/maps/search/?api=1&query=Jebraeel+Bahar+Zendegi+Square+Herat"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-toxic-600 underline-offset-4 hover:underline dark:text-toxic-400"
            >
              <MapPin size={14} aria-hidden="true" />
              {t.contact.mapOpen}
            </a>
          </Reveal>
          <Reveal
            from="right"
            activate
            className="group relative flex flex-col justify-between border border-slate-200 border-t-4 border-t-brand-blue-600 bg-surface p-8 lg:p-10 transition-all duration-500 hover:border-toxic-500/40 hover:shadow-lg data-[active=true]:border-toxic-500/40 data-[active=true]:shadow-lg"
          >
            <div>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center border-2 border-toxic-500 bg-toxic-500/10">
                  <Phone size={24} className="text-toxic-500" />
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-900 lg:text-3xl">
                  {t.contact.phoneTitle}
                </h2>
              </div>
              <div className="space-y-3">
                {PHONE_NUMBERS.map((num, i) => (
                  <Reveal
                    key={i}
                    from="up"
                    distance={16}
                    delay={0.15 + i * 0.08}
                    activate
                    className="group/phone border border-slate-200 transition-all duration-500 hover:border-toxic-500/40 hover:bg-toxic-500/5 data-[active=true]:border-toxic-500/40 data-[active=true]:bg-toxic-500/5"
                  >
                    <button
                      type="button"
                      onClick={() => copyNumber(num)}
                      aria-label={`${t.contact.copyNumber}: ${num}`}
                      className="flex w-full cursor-pointer items-center gap-4 px-5 py-4 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-toxic-500"
                    >
                      <Phone
                        size={18}
                        className="text-slate-400 transition-colors duration-500 group-hover/phone:text-toxic-500 group-data-[active=true]/phone:text-toxic-500"
                      />
                      <span dir="ltr" className="font-display text-xl font-bold text-slate-900 lg:text-2xl tracking-wide">
                        {num}
                      </span>
                      <Copy
                        size={16}
                        aria-hidden="true"
                        className="ms-auto text-slate-400 transition-colors duration-500 group-hover/phone:text-toxic-500 group-data-[active=true]/phone:text-toxic-500"
                      />
                    </button>
                  </Reveal>
                ))}
              </div>
            </div>

            <div className="mt-8 border-t border-slate-200/80 pt-6">
              <p className="mb-4 font-mono text-xs uppercase tracking-widest text-slate-500">
                {t.footer.followUs}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SOCIAL_LINKS.map(({ id, label, labelFa, href }, i) => {
                  const meta = SOCIAL_META[id];
                  const Icon = meta.icon;
                  const title = lang === 'fa' ? labelFa : label;
                  return (
                    <Reveal
                      key={id}
                      from="up"
                      distance={14}
                      delay={0.25 + i * 0.07}
                      activate
                    >
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${t.footer.center} — ${title}`}
                        className="group/soc relative flex items-center justify-between overflow-hidden border border-slate-200 bg-tint-50/60 p-4 transition-all duration-500 hover:-translate-y-1 hover:border-toxic-500/60 hover:shadow-md"
                      >
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${meta.glowClass} opacity-0 transition-opacity duration-500 group-hover/soc:opacity-100`}
                        />
                        <Icon
                          aria-hidden="true"
                          size={64}
                          strokeWidth={1.1}
                          className="pointer-events-none absolute -bottom-3 -right-3 -rotate-12 text-slate-900 opacity-[0.04] transition-transform duration-500 group-hover/soc:scale-110"
                        />

                        <div className="relative z-10 flex items-center gap-3.5 min-w-0">
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center border border-slate-200 bg-surface text-slate-600 transition-all duration-500 group-hover/soc:scale-105 ${meta.accentClass}`}
                          >
                            <Icon size={20} strokeWidth={1.8} />
                          </div>
                          <div className="min-w-0">
                            <p className="font-display text-base font-bold text-slate-900 transition-colors duration-300 group-hover/soc:text-toxic-500">
                              {title}
                            </p>
                            <p className="truncate font-mono text-xs text-slate-500">
                              {meta.handle}
                            </p>
                          </div>
                        </div>

                        <ArrowUpRight
                          size={18}
                          className="relative z-10 shrink-0 text-slate-400 transition-all duration-500 group-hover/soc:-translate-y-0.5 group-hover/soc:translate-x-0.5 group-hover/soc:text-toxic-500 rtl:rotate-[-90deg]"
                        />
                      </a>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
        <Reveal
          from="up"
          activate
          className="group mt-8 relative border border-slate-200 border-t-4 border-t-brand-blue-600 bg-surface p-8 lg:p-10 transition-all duration-500 hover:border-toxic-500/40 hover:shadow-lg data-[active=true]:border-toxic-500/40 data-[active=true]:shadow-lg"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center border-2 border-toxic-500 bg-toxic-500/10">
              <Clock size={24} className="text-toxic-500" />
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 lg:text-3xl">
              {t.contact.hoursTitle}
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { day: t.contact.satThu, time: t.contact.satThuHours },
              { day: t.contact.fri, time: t.contact.friHours },
              { day: t.contact.allDays, time: t.contact.allDaysDesc },
            ].map((item, i) => (
              <div key={i} className="border border-slate-200 p-5">
                <p className="font-mono text-xs uppercase tracking-widest text-toxic-500">
                  {item.day}
                </p>
                <p className="mt-2 font-display text-lg font-bold text-slate-900">
                  {item.time}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section id="message" aria-labelledby="contact-form-title" className="scroll-mt-28 bg-tint-50 px-4 py-16 sm:px-6 lg:px-20 lg:py-24">
        <ContactForm />
      </section>

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : 16 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
          >
            <span className="flex items-center gap-2 rounded-full border border-toxic-500/40 bg-surface px-5 py-3 font-body text-sm font-semibold text-slate-900 shadow-lg">
              <Check size={16} aria-hidden="true" className="text-toxic-500" />
              {t.contact.numberCopied}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
