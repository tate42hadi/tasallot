'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Languages, Home, BookOpen, Users, Mail, Trophy, Medal } from 'lucide-react';
import { useLang } from '@/lib/language-context';
import StarButton from '@/components/site/StarButton';
import ThemeSwitch from '@/components/site/ThemeSwitch';
import AuthButton from '@/components/site/AuthButton';

export function Navbar() {
  const pathname = usePathname();
  const { t, lang, toggleLang } = useLang();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const themeLabel = lang === 'fa' ? 'تغییر حالت روشن یا تاریک' : 'Switch between light and dark mode';
  const menuLabel = lang === 'fa' ? 'منو' : 'Menu';
  const languageLabel = lang === 'fa' ? 'زبان' : 'Language';
  const themeText = lang === 'fa' ? 'حالت تاریک' : 'Dark mode';

  const navItems = [
    { href: '/', label: t.nav.home, icon: Home },
    { href: '/classes', label: t.nav.classes, icon: BookOpen },
    { href: '/about', label: t.nav.about, icon: Users },
    { href: '/achievements', label: t.nav.achievements, icon: Trophy },
    { href: '/best-students', label: t.nav.bestStudents, icon: Medal },
    { href: '/contact', label: t.nav.contact, icon: Mail },
  ];

  useEffect(() => setIsOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsOpen(false);
    const mq = window.matchMedia('(min-width: 1280px)');
    const onChange = () => mq.matches && setIsOpen(false);
    window.addEventListener('keydown', onKey);
    mq.addEventListener('change', onChange);
    return () => {
      window.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onChange);
    };
  }, []);
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-[var(--nav-h)] border-b border-tint-200 bg-surface px-4 sm:px-6 lg:px-10">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 sm:gap-4">
        <Link href="/" className="logo-link group flex shrink-0 items-center gap-2 sm:gap-3" onClick={() => setIsOpen(false)}>
          <Image
            src="/images/logo-132.webp"
            alt={lang === 'fa' ? 'لوگوی تسلط' : 'Tasallot logo'}
            width={44}
            height={44}
            priority
            className="logo-3d h-11 w-11 object-contain"
          />
          <span className="logo-word whitespace-nowrap font-display text-xl font-bold tracking-tight text-slate-900 text-lg min-[400px]:text-xl sm:text-2xl">
            {lang === 'fa' ? (
              'تسلط'
            ) : (
              <>
                TASA<span className="logo-word__ll text-toxic-500">LL</span>OT
              </>
            )}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 xl:flex 2xl:gap-2" aria-label={menuLabel}>
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative px-3 py-2.5 font-mono text-xs 2xl:px-5 font-medium uppercase tracking-widest transition-colors duration-300 hover:text-toxic-500 ${
                  isActive ? 'text-toxic-500' : 'text-slate-900'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 h-[3px] bg-toxic-500 transition-all duration-300 ease-in-out ${
                    isActive ? 'left-0 w-full' : 'left-1/2 w-0 group-hover:left-0 group-hover:w-full'
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Right side: the account button is OUTSIDE the mobile menu, so it is always visible */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <AuthButton />
        <div className="hidden items-center gap-3 xl:flex">
          <StarButton
            onClick={toggleLang}
            className="font-mono text-xs uppercase tracking-widest"
            aria-label="Toggle language"
          >
            <Languages size={16} />
            {lang === 'en' ? 'FA' : 'EN'}
          </StarButton>
          <ThemeSwitch className="theme-switch--sm" label={themeLabel} />
        </div>

        <div className="z-50 flex items-center xl:hidden">
          <button
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label={menuLabel}
              aria-expanded={isOpen}
              aria-controls="mobile-drawer"
              className="flex cursor-pointer flex-col items-center justify-center p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-toxic-500 xl:hidden"
            >
              <span
                className={`my-[3px] block h-[2px] w-6 bg-slate-900 transition-all duration-300 ease-in-out ${
                  isOpen ? 'translate-y-[8px] rotate-45' : ''
                }`}
              />
              <span
                className={`my-[3px] block h-[2px] w-6 bg-slate-900 transition-all duration-300 ease-in-out ${
                  isOpen ? 'scale-0 opacity-0' : 'opacity-100'
                }`}
              />
              <span
                className={`my-[3px] block h-[2px] w-6 bg-slate-900 transition-all duration-300 ease-in-out ${
                  isOpen ? '-translate-y-[8px] -rotate-45' : ''
                }`}
              />
            </button>
        </div>

        </div>

        <div
          id="mobile-drawer"
          className={`fixed top-0 z-40 h-screen w-[260px] overflow-y-auto border-tint-200 bg-surface pt-[var(--nav-h)] shadow-2xl transition-all duration-300 ease-in-out ltr:border-l rtl:border-r xl:hidden ${
            isOpen
              ? 'visible opacity-100 ltr:right-0 rtl:left-0'
              : 'pointer-events-none invisible opacity-0 ltr:-right-[280px] rtl:-left-[280px]'
          }`}
        >
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex items-center gap-3 border-l-4 px-6 py-4 font-mono text-base font-medium uppercase tracking-widest transition-all duration-200 ${
                      isActive
                        ? 'border-toxic-500 bg-toxic-500/10 text-toxic-500'
                        : 'border-transparent text-slate-900 hover:border-toxic-500 hover:bg-toxic-500/10 hover:text-toxic-500'
                    }`}
                  >
                    <Icon size={18} aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-2 flex flex-col gap-4 border-t border-tint-200 px-6 py-5">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-sm uppercase tracking-widest text-slate-900">{languageLabel}</span>
              <StarButton
                onClick={toggleLang}
                className="font-mono text-xs uppercase tracking-widest"
                aria-label="Toggle language"
              >
                <Languages size={16} />
                {lang === 'en' ? 'FA' : 'EN'}
              </StarButton>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-sm uppercase tracking-widest text-slate-900">{themeText}</span>
              <ThemeSwitch className="theme-switch--sm" label={themeLabel} />
            </div>
          </div>
        </div>

        {isOpen && (
          <div
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm transition-opacity duration-300 xl:hidden"
          />
        )}
      </div>
    </header>
  );
}
