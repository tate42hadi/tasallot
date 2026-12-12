'use client';

import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, MotionConfig } from 'framer-motion';
import { ArrowUp, Facebook, Instagram, MessageCircle, Send} from 'lucide-react';
import { useLang } from '@/lib/language-context';
import StarButton from '@/components/site/StarButton';
import DeveloperModal from '@/components/site/DeveloperModal';
import { DEVELOPERS, type Developer } from '@/lib/developers';
import { SOCIAL_LINKS, type SocialId } from '@/lib/social';

const SOCIAL_ICONS: Record<SocialId, ComponentType< { size?: number | string; strokeWidth?: number | string }>> = {
  instagram: Instagram,
  facebook: Facebook,
  whatsapp: MessageCircle,
  telegram: Send,
};

const THEME_CSS = `
.lf-root {
  --lf-bg:      #F5EDD0;
  --lf-text:    #0B132B;
  --lf-muted:   #0B132BB3;
  --lf-line:    #0B132B26;
  --lf-accent:  #D9560F;

  --lf-glow-1:  #2563EB38;
  --lf-glow-2:  #FF6A1F40;
  --lf-glow-3:  #60A5FA47;
  --lf-silk:    #0B132B24;
  --lf-grain:   0.05;
}
.dark .lf-root {
  --lf-bg:      #070D1F;
  --lf-text:    #FFFCEB;
  --lf-muted:   #FFFCEBA0;
  --lf-line:    #FFFCEB29;
  --lf-accent:  #FF6A1F;

  --lf-glow-1:  #2563EB8C;
  --lf-glow-2:  #FF6A1F38;
  --lf-glow-3:  #60A5FA47;
  --lf-silk:    #FFFCEB24;
  --lf-grain:   0.06;
}
`;

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

const STYLES = `
.lf-root { background: var(--lf-bg); color: var(--lf-text); --lf-ease: cubic-bezier(0.22, 1, 0.36, 1);
  min-height: 50vh; min-height: 50svh; display: flex; flex-direction: column; justify-content: center;
  transition: background-color 0.4s ease, color 0.4s ease; }
.lf-rule { border-top: 1px solid var(--lf-line); }

.lf-bg { position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: 0; }
.lf-parallax {
  position: absolute; inset: -10%;
}
.lf-blob { position: absolute; border-radius: 50%; }
.lf-blob-1 { width: 80vmax; height: 56vmax; left: -18%; top: -38%;
  background: radial-gradient(closest-side, var(--lf-glow-1), transparent); }
.lf-blob-2 { width: 62vmax; height: 44vmax; right: -20%; top: 2%;
  background: radial-gradient(closest-side, var(--lf-glow-2), transparent); }
.lf-blob-3 { width: 56vmax; height: 40vmax; left: 22%; bottom: -46%;
  background: radial-gradient(closest-side, var(--lf-glow-3), transparent); }

.lf-wave-wrap { position: absolute; left: 0; width: 100%;
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 30%, #000 70%, transparent);
          mask-image: linear-gradient(to bottom, transparent, #000 30%, #000 70%, transparent); }
.lf-wave-wrap-1 { top: 8%;  height: 46%; }
.lf-wave-wrap-2 { top: 30%; height: 52%; }
.lf-wave-wrap-3 { top: 52%; height: 40%; }
.lf-waves { display: block; width: 200%; height: 100%; }
.lf-waves path { fill: none; stroke: var(--lf-silk); stroke-width: 1; vector-effect: non-scaling-stroke; }

.lf-grain { position: absolute; inset: 0; opacity: var(--lf-grain, 0.06);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
.lf-vignette { position: absolute; inset: 0;
  background: radial-gradient(ellipse at 50% 40%, transparent 35%, var(--lf-bg) 100%); }

.lf-label { font-family: var(--font-mono), monospace; font-size: 0.7rem; text-transform: uppercase;
  letter-spacing: 0.24em; color: var(--lf-muted); }
.lf-statement { letter-spacing: -0.025em; }
[dir='rtl'] .lf-label { letter-spacing: 0; text-transform: none; font-size: 0.8rem; }
[dir='rtl'] .lf-statement { letter-spacing: 0; line-height: 1.3; }

.lf-link { position: relative; display: inline-block; padding-block: 0.3rem; color: var(--lf-muted);
  transition: color 0.5s var(--lf-ease), letter-spacing 0.5s var(--lf-ease), transform 0.5s var(--lf-ease); }
.lf-link::after { content: ''; position: absolute; inset-inline-start: 0; bottom: 0; width: 100%; height: 1px;
  background: var(--lf-accent); transform: scaleX(0); transform-origin: left center;
  transition: transform 0.6s var(--lf-ease); }
[dir='rtl'] .lf-link::after { transform-origin: right center; }
.lf-link:hover, .lf-link:focus-visible { color: var(--lf-text); letter-spacing: 0.03em; outline: none; }
.lf-link:hover::after, .lf-link:focus-visible::after { transform: scaleX(1); }
[dir='rtl'] .lf-link:hover, [dir='rtl'] .lf-link:focus-visible { letter-spacing: 0; transform: translateX(-5px); }
.lf-text { color: var(--lf-muted); }

.lf-dev { display: flex; gap: 1rem; align-items: flex-start; height: 100%; padding: 1rem; border: 1px solid var(--lf-line);
  transition: border-color 0.4s ease, background-color 0.4s ease; }
.lf-dev:hover, .lf-dev:focus-within { border-color: var(--lf-accent); }
.lf-dev-photo { position: relative; flex: none; width: 3.5rem; height: 3.5rem; overflow: hidden; border-radius: 9999px;
  border: 2px solid var(--lf-accent); box-shadow: 0 0 0 2px var(--lf-line); }
.lf-dev-role { font-family: var(--font-mono), monospace; font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.14em;
  color: var(--lf-accent); }
[dir='rtl'] .lf-dev-role { letter-spacing: 0; text-transform: none; font-size: 0.8rem; }
.lf-dev-btn { background: transparent; border: 0; padding: 0; cursor: pointer; font: inherit; }

.lf-social { display: inline-flex; align-items: center; justify-content: center; height: 2.75rem; width: 2.75rem;
  border: 1px solid var(--lf-line); border-radius: 9999px; color: var(--lf-muted);
  transition: color 0.4s ease, border-color 0.4s ease, transform 0.5s var(--lf-ease), background-color 0.4s ease; }
.lf-social:hover, .lf-social:focus-visible { color: var(--lf-accent); border-color: var(--lf-accent); transform: translateY(-4px); outline: none; }
`;

const WAVE_PATHS: [string, string][] = [
  ['wave-1', 'M0 200 C300 100 900 300 1200 200 C1500 100 2100 300 2400 200'],
  ['wave-2', 'M0 220 C250 330 950 90 1200 220 C1450 330 2150 90 2400 220'],
  ['wave-3', 'M0 180 C400 60 800 320 1200 180 C1600 60 2000 320 2400 180'],
];

export default function Footer() {
  const { t, lang } = useLang();
  const f = t.footer;

  const rootRef = useRef<HTMLElement>(null);
  const [activeDeveloper, setActiveDeveloper] = useState<Developer | null>(null);
  const closeDeveloper = useCallback(() => setActiveDeveloper(null), []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => {
      el.dataset.active = entry.isIntersecting ? 'true' : 'false';
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const backToTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  const columns = [
    {
      title: f.colCourses,
      links: [
        { label: f.linkEnglish, href: '/classes#english' },
        { label: f.linkComputer, href: '/classes#computer' },
        { label: f.linkGerman, href: '/classes#german' },
        { label: f.linkAllCourses, href: '/classes' },
      ],
    },
    {
      title: f.colCenter,
      links: [
        { label: f.linkAbout, href: '/about' },
        { label: f.linkAchievements, href: '/achievements' },
        { label: f.linkFaculty, href: '/about#faculty' },
        { label: f.linkDevelopers, href: '/about#developers' },
        { label: t.classes.bestStudents, href: '/achievements#best-students' },
        { label: f.linkContact, href: '/contact' },
      ],
    },
  ];

  const year = new Intl.NumberFormat(lang === 'fa' ? 'fa' : 'en', { useGrouping: false }).format(
    new Date().getFullYear()
  );
  const statementWords = f.statement.split(' ');
  const accentWords = f.statementAccent.split(' ');

  return (
    <MotionConfig reducedMotion="user">
      <footer
        ref={rootRef}
        data-active="true"
        className="lf-root relative isolate overflow-hidden"
      >
        <style dangerouslySetInnerHTML={{ __html: THEME_CSS + STYLES }} />

        <div className="lf-bg" aria-hidden="true">
          <div className="lf-parallax">
            <span className="lf-blob lf-blob-1" />
            <span className="lf-blob lf-blob-2" />
            <span className="lf-blob lf-blob-3" />
          </div>
          {[1, 2, 3].map((n) => (
            <div key={n} className={`lf-wave-wrap lf-wave-wrap-${n}`}>
              <svg className={`lf-waves lf-waves-${n}`} viewBox="0 0 2400 400" preserveAspectRatio="none">
                <path d={WAVE_PATHS[n - 1][1]} />
              </svg>
            </div>
          ))}
          <div className="lf-grain" />
          <div className="lf-vignette" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-10 lg:px-16">
          <div className="pb-4 pt-8 sm:pb-6 sm:pt-10">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: EASE }}
              className="flex items-center gap-4"
            >
              <Image src="/images/logo-132.webp" alt="" width={40} height={40} className="h-10 w-10 object-contain" />
              <span className="lf-label">{f.center}</span>
            </motion.div>

            <h2
              key={lang}
              className="lf-statement hidden sm:block font-display text-[clamp(1.6rem,3.4vw,2.8rem)] font-bold leading-[1.06] mt-4"
              aria-label={`${f.statement} ${f.statementAccent}`}
            >
              {[...statementWords.map((w) => ({ w, accent: false })), ...accentWords.map((w) => ({ w, accent: true }))].map(
                ({ w, accent }, i) => (
                  <span
                    key={`${w}-${i}`}
                    aria-hidden="true"
                    className="me-[0.28em] inline-block overflow-hidden pb-[0.14em] align-bottom"
                  >
                    <motion.span
                      className="inline-block"
                      style={accent ? { color: 'var(--lf-accent)' } : undefined}
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true, margin: '-8%' }}
                      transition={{ duration: 0.5, delay: i * 0.04, ease: 'easeOut' }}
                    >
                      {w}
                    </motion.span>
                  </span>
                )
              )}
            </h2>
          </div>

          <div className="lf-rule grid grid-cols-2 gap-x-8 gap-y-8 py-5 sm:py-7 lg:grid-cols-4">
            {columns.map((col, i) => (
              <motion.nav
                key={col.title}
                aria-label={col.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: EASE }}
              >
                <h3 className="lf-label mb-4">{col.title}</h3>
                <ul className="space-y-1">
                  {col.links.map((link) => (
                    <li key={link.href + link.label}>
                      <Link href={link.href} className="lf-link font-body text-[0.95rem]">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.nav>
            ))}

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: 0.2, ease: EASE }}
            >
              <h3 className="lf-label mb-4">{f.colVisit}</h3>
              <p className="lf-text max-w-[16rem] font-body text-[0.95rem] leading-relaxed">
                {t.contact.addressLine1}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: 0.3, ease: EASE }}
            >
              <h3 className="lf-label mb-4">{f.colHours}</h3>
              <p className="font-body text-[0.95rem]" style={{ color: 'var(--lf-text)' }}>
                {t.contact.satThu}
              </p>
              <p className="lf-text mt-1 font-body text-[0.95rem]">{t.contact.satThuHours}</p>
              <p className="lf-text mt-3 font-body text-sm">{t.contact.allDaysDesc}</p>
            </motion.div>
          </div>

          <section className="lf-rule py-5 sm:py-7" aria-labelledby="footer-developers">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 id="footer-developers" className="lf-label">
                {t.developers.title}
              </h3>
              <Link href="/about#developers" className="lf-link font-body text-[0.95rem]">
                {t.developers.aboutLink}
              </Link>
            </div>
            <ul className="grid gap-4 md:grid-cols-2">
              {DEVELOPERS.map((dev) => {
                const name = lang === 'fa' ? dev.full_nameFa : dev.full_name;
                return (
                  <li key={dev.id}>
                    <div className="lf-dev">
                      <span className="lf-dev-photo">
                        <Image
                          src={dev.thumb}
                          alt={`${t.developers.photoOf} ${name}`}
                          fill
                          sizes="56px"
                          className="object-cover object-top"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-base font-bold">{name}</p>
                        <p className="lf-dev-role mt-0.5">{lang === 'fa' ? dev.roleFa : dev.role}</p>
                        <p className="lf-text mt-2 font-body text-sm leading-relaxed">
                          {lang === 'fa' ? dev.descriptionFa : dev.description}
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveDeveloper(dev)}
                          aria-haspopup="dialog"
                          aria-label={`${t.developers.learnMore}: ${name}`}
                          className="lf-link lf-dev-btn mt-2 font-body text-sm"
                        >
                          {t.developers.learnMore}
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="lf-rule flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
            <p className="lf-text font-body text-sm">
              © {year} {f.center}. {f.rights}
            </p>

            <div className="flex flex-wrap items-center gap-6 sm:gap-8">
              <ul className="flex flex-wrap items-center gap-3" aria-label={f.followUs}>
                {SOCIAL_LINKS.map(({ id, label, labelFa, href }) => {
                  const Icon = SOCIAL_ICONS[id];
                  const name = lang === 'fa' ? labelFa : label;
                  return (
                    <li key={id}>
                      <a
                        href={href}
                        aria-label={`${f.center} — ${name}`}
                        title={name}
                        className="lf-social"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Icon size={18} strokeWidth={1.5} />
                      </a>
                    </li>
                  );
                })}
              </ul>

              <StarButton onClick={backToTop} className="font-body text-sm">
                <ArrowUp size={16} strokeWidth={2} />
                {f.backToTop}
              </StarButton>
            </div>
          </div>
        </div>
        <DeveloperModal developer={activeDeveloper} onClose={closeDeveloper} />
      </footer>
    </MotionConfig>
  );
}
