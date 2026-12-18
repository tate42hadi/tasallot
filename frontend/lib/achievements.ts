import type { Language } from './translations';

export type Localized = Record<Language, string>;

export interface Milestone {
  id: string;
  year: number;
  image: string;
  alt: Localized;
  description: Localized;
}

export const MILESTONES: Milestone[] = [
  {
    id: 'm-2018',
    year: 2018,
    image: '/images/gallery/graduation-1.webp',
    alt: { en: 'Students and teachers at the center', fa: 'دانش‌آموزان و استادان در مرکز' },
    description: {
      en: 'Tasallot Educational Center opens its doors in Herat with its first English and computer classes.',
      fa: 'مرکز آموزشی تسلط کار خود را در هرات با نخستین کلاس‌های زبان انگلیسی و کامپیوتر آغاز می‌کند.',
    },
  },
  {
    id: 'm-2019',
    year: 2019,
    image: '/images/gallery/class.webp',
    alt: { en: 'A classroom during a lesson', fa: 'یک کلاس درس در حال آموزش' },
    description: {
      en: 'German language courses join our programs, opening one more path for study and work abroad.',
      fa: 'دوره‌های زبان آلمانی به برنامه‌های ما اضافه می‌شود و مسیر تازه‌ای برای تحصیل و کار در خارج از کشور باز می‌کند.',
    },
  },
  {
    id: 'm-2020',
    year: 2020,
    image: '/images/gallery/graduation-2.webp',
    alt: { en: 'Graduates holding their certificates', fa: 'فارغ‌التحصیلان با گواهینامه‌های خود' },
    description: {
      en: 'Our first graduating class completes their courses and receives their certificates.',
      fa: 'نخستین گروه فارغ‌التحصیلان ما دوره‌های خود را به پایان می‌رسانند و گواهینامه دریافت می‌کنند.',
    },
  },
  {
    id: 'm-2022',
    year: 2022,
    image: '/images/gallery/graduation-1.webp',
    alt: { en: 'Students learning together', fa: 'دانش‌آموزان در حال یادگیری گروهی' },
    description: {
      en: 'Programming and website design courses start for students who want a career in technology.',
      fa: 'دوره‌های برنامه‌نویسی و طراحی وب‌سایت برای علاقه‌مندان به کار در حوزه فناوری آغاز می‌شود.',
    },
  },
  {
    id: 'm-2024',
    year: 2024,
    image: '/images/gallery/class.webp',
    alt: { en: 'Teacher guiding a class', fa: 'استاد در حال راهنمایی کلاس' },
    description: {
      en: 'A team of experienced, specialised teachers now covers every field of study at the center.',
      fa: 'گروهی از استادان باتجربه و متخصص اکنون همه رشته‌های آموزشی مرکز را پوشش می‌دهند.',
    },
  },
  {
    id: 'm-2025',
    year: 2025,
    image: '/images/gallery/graduation-2.webp',
    alt: { en: 'Graduation day celebration', fa: 'جشن روز فارغ‌التحصیلی' },
    description: {
      en: 'Our graduates continue to study and work with the skills they learned at Tasallot.',
      fa: 'فارغ‌التحصیلان ما با مهارت‌هایی که در تسلط آموختند، به تحصیل و کار خود ادامه می‌دهند.',
    },
  },
];

export interface SwiperSlideData {
  id: string;
  src: string;
  title: Localized;
  caption: Localized;
}

export const SWIPER_SLIDES: SwiperSlideData[] = [
  {
    id: 's-ceremony',
    src: '/images/gallery/graduation-2.webp',
    title: { en: 'Graduation ceremony', fa: 'مراسم فراغت' },
    caption: {
      en: 'Graduates receive their certificates at the end of their course.',
      fa: 'فارغ‌التحصیلان در پایان دوره، گواهینامه‌های خود را دریافت می‌کنند.',
    },
  },
  {
    id: 's-graduation',
    src: '/images/gallery/graduation-1.webp',
    title: { en: 'Graduation day', fa: 'روز فراغت' },
    caption: {
      en: 'Students and teachers celebrate everything they achieved together.',
      fa: 'دانش‌آموزان و استادان دستاوردهایی را که با هم ساخته‌اند جشن می‌گیرند.',
    },
  },
  {
    id: 's-classroom',
    src: '/images/gallery/class.webp',
    title: { en: 'In the classroom', fa: 'در کلاس' },
    caption: {
      en: 'Small, active classes where students practise together every day.',
      fa: 'کلاس‌های کوچک و فعال که دانش‌آموزان هر روز با هم تمرین می‌کنند.',
    },
  },
];
