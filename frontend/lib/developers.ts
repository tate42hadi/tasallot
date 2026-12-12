export interface Developer {
  id: number;
  slug: string;
  full_name: string;
  full_nameFa: string;
  role: string;
  roleFa: string;
  description: string;
  descriptionFa: string;
  photo: string;
  /** Square 320px crop for small avatars (footer, dialog) so they stay sharp. */
  thumb: string;
  portfolio: string;
}

export const DEVELOPERS: Developer[] = [
  {
    id: 1,
    slug: 'ehsan-ehsani',
    full_name: 'Ehsan Ehsani',
    full_nameFa: 'احسان احسانی',
    role: 'Full Stack Developer & UI Designer',
    roleFa: 'توسعه‌دهنده فول‌استک و طراح رابط کاربری',
    description:
      'Designed and built the Tasallot website from the bold visual design to the smooth animations and the bilingual experience.',
    descriptionFa:
      'وب‌سایت تسلط را از طراحی بصری جسورانه گرفته تا انیمیشن‌های روان و تجربه دوزبانه طراحی و پیاده‌سازی کرده است.',
    photo: '/images/developers/ehsan-ehsani.webp',
    thumb: '/images/developers/ehsan-ehsani-thumb.webp',
    portfolio: 'https://portfolio-b138.vercel.app/',
  },
  {
    id: 2,
    slug: 'hadi-haidari',
    full_name: 'Hadi Haidari',
    full_nameFa: 'هادی حیدری',
    role: 'Backend Developer & Systems Architect',
    roleFa: 'توسعه‌دهنده بک‌اند و معمار سیستم',
    description:
      'Developed the server-side logic, database models, and admin tools behind every dynamic feature on the site.',
    descriptionFa:
      'توسعه منطق سمت سرور، مدل های دیتابیس و ابزارهای مدیریتی پشت تمام بخش های فعال وب‌سایت',
    photo: '/images/developers/hadi-haidari.webp',
    thumb: '/images/developers/hadi-haidari-thumb.webp',
    portfolio: 'https://hadi-portfolio-five.vercel.app',
  },
];
