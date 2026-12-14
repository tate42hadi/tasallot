'use client';

import { MapPin, Phone, Clock, Facebook, Instagram, MessageCircle, Send } from 'lucide-react';
import type { ComponentType } from 'react';
import { SOCIAL_LINKS, type SocialId } from '@/lib/social';
import { Reveal } from '@/components/site/Reveal';
import { useLang } from '@/lib/language-context';
import PageHero from '@/components/site/PageHero';
import ContactForm from '@/components/site/ContactForm';

const PHONE_NUMBERS = [
  '078 595 6719',
  '078 031 7194',
  '078 094 0714',
];

const SOCIAL_ICONS: Record<SocialId, ComponentType<{ size?: number | string; strokeWidth?: number | string }>> = {
  instagram: Instagram,
  facebook: Facebook,
  whatsapp: MessageCircle,
  telegram: Send,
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
            className="group relative border border-slate-200 border-t-4 border-t-brand-blue-600 bg-surface p-8 lg:p-10 transition-all duration-500 hover:border-toxic-500/40 hover:shadow-lg data-[active=true]:border-toxic-500/40 data-[active=true]:shadow-lg"
          >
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
                src="https://www.google.com/maps?q=34.37736203773891,62.14279695838303&z=17&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
            <a
              href="https://www.google.com/maps/search/?api=1&query=34.37736203773891,62.14279695838303"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-toxic-600 underline-offset-4 hover:underline dark:text-toxic-400"
            >
              <MapPin size={14} aria-hidden="true" />
              {t.contact.mapOpen}
            </a>
          </Reveal>

          <Reveal
            from="right"
            activate
            className="group relative border border-slate-200 border-t-4 border-t-brand-blue-600 bg-surface p-8 lg:p-10 transition-all duration-500 hover:border-toxic-500/40 hover:shadow-lg data-[active=true]:border-toxic-500/40 data-[active=true]:shadow-lg"
          >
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
                  delay={0.2 + i * 0.1}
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

            <ul className="mt-6 flex flex-wrap items-center gap-3" aria-label={lang === 'fa' ? 'شبکه‌های اجتماعی' : 'Social media'}>
              {SOCIAL_LINKS.map(({ id, label, labelFa, href }) => {
                const Icon = SOCIAL_ICONS[id];
                const name = lang === 'fa' ? labelFa : label;
                return (
                  <li key={id}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={name}
                      title={name}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-all duration-300 hover:-translate-y-1 hover:border-toxic-500 hover:text-toxic-500 focus-visible:-translate-y-1 focus-visible:border-toxic-500 focus-visible:text-toxic-500 focus-visible:outline-none"
                    >
                      <Icon size={18} strokeWidth={1.5} />
                    </a>
                  </li>
                );
              })}
            </ul>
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
