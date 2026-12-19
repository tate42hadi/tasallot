import type { Language } from './translations';

export type Localized = Record<Language, string>;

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

export interface HighlightStory {
  id: string;
  src: string;
  title: Localized;
  caption: Localized;
}

export const HIGHLIGHT_STORIES: HighlightStory[] = [
  {
    id: 'h-ceremony',
    src: '/images/gallery/graduation-2.webp',
    title: { en: 'Graduation ceremony', fa: 'مراسم فراغت' },
    caption: {
      en: 'Every graduation ceremony brings students, families and teachers together to celebrate months of hard work. Graduates receive their certificates in front of the people who supported them, and many say it is the moment they realised how far they had come.',
      fa: 'هر مراسم فراغت، شاگردان، خانواده‌ها و استادان را برای جشن گرفتن ماه‌ها تلاش دور هم جمع می‌کند. فارغان گواهینامه‌های خود را در برابر کسانی می‌گیرند که از آن‌ها حمایت کرده‌اند و بسیاری می‌گویند همان لحظه فهمیدند چه راه درازی را پیموده‌اند.',
    },
  },
  {
    id: 'h-graduation',
    src: '/images/gallery/graduation-1.webp',
    title: { en: 'Graduation day', fa: 'روز فراغت' },
    caption: {
      en: 'Graduation day is when our students and teachers celebrate everything they have achieved together. Friends take photos, teachers share proud words, and learners who once started with the basics step forward ready for university, work and new opportunities.',
      fa: 'روز فراغت روزی است که شاگردان و استادان ما دستاوردهایی را که با هم ساخته‌اند جشن می‌گیرند. دوستان عکس می‌گیرند، استادان با افتخار سخن می‌گویند و کسانی که از مبانی شروع کرده بودند، آمادهٔ دانشگاه، کار و فرصت‌های تازه پیش می‌روند.',
    },
  },
  {
    id: 'h-classroom',
    src: '/images/gallery/class.webp',
    title: { en: 'In the classroom', fa: 'در صنف' },
    caption: {
      en: 'Our classes are small and active, so every student has the chance to speak, ask questions and practise with classmates every day. Teachers walk around the room, give personal feedback and make sure nobody is left behind while the lesson moves forward.',
      fa: 'صنف‌های ما کوچک و فعال هستند، به همین دلیل هر شاگرد هر روز فرصت دارد صحبت کند، بپرسد و با هم‌صنفی‌هایش تمرین کند. استادان در صنف می‌گردند، بازخورد شخصی می‌دهند و مطمئن می‌شوند که هیچ‌کس در حالی که درس پیش می‌رود عقب نمی‌ماند.',
    },
  },
];
