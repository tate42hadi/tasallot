'use client';

import { type ComponentType } from 'react';
import {
  MapPin,
  Phone,
  Clock,
  Instagram,
  Facebook,
  MessageCircle,
  Send,
  ArrowUpRight,
} from 'lucide-react';
import { Reveal } from '@/components/site/Reveal';
import { useLang } from '@/lib/language-context';
import PageHero from '@/components/site/PageHero';
import ContactForm from '@/components/site/ContactForm';
import { SOCIAL_LINKS, type SocialId } from '@/lib/social';

const PHONE_NUMBERS = [
  '078 595 6719',
  '078 031 7194',
  '078 094 0714',
];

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
                    <a
                      href={`tel:${num.replace(/\s/g, '')}`}
                      className="flex items-center gap-4 px-5 py-4"
                    >
                      <Phone
                        size={18}
                        className="text-slate-400 transition-colors duration-500 group-hover/phone:text-toxic-500 group-data-[active=true]/phone:text-toxic-500"
                      />
                      <span className="font-display text-xl font-bold text-slate-900 lg:text-2xl tracking-wide">
                        {num}
                      </span>
                    </a>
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
    </div>
  );
}
