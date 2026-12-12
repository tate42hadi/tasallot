'use client';

import { Marquee } from './Marquee';
import { useLang } from '@/lib/language-context';

const EN_ITEMS = [
  'A place to learn',
  'Quality education',
  'Practical skills for real life',
  'Quality, innovation, responsibility',
  'A name people trust in education',
  'Learn, grow, succeed',
];

const FA_ITEMS = [
  'جایی برای یادگیری',
  'آموزش باکیفیت',
  'مهارت‌های عملی و کاربردی',
  'کیفیت، نوآوری، مسئولیت‌پذیری',
  'نامی قابل اعتماد در عرصه آموزش',
  'یادگیری، رشد، موفقیت',
];

export function FarsiMarquee() {
  const { lang } = useLang();
  const items = lang === 'fa' ? FA_ITEMS : EN_ITEMS;

  return (
    <div className="relative border-y border-brand-blue-800 bg-brand-blue-900 py-4 text-white">
      <Marquee items={items} speed="slow" separator=" • " />
    </div>
  );
}
