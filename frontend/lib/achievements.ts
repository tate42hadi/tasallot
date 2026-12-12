import type { Language } from './translations';

export type Localized = Record<Language, string>;

export interface Milestone {
  id: string;
  year: number;
  image: string;
  alt: Localized;
  description: Localized;
}

export interface AchievementCard {
  id: string;
  image: string;
  title: Localized;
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

export const ACHIEVEMENT_CARDS: AchievementCard[] = [
  {
    id: 'c-graduation',
    image: '/images/gallery/graduation-1.webp',
    title: { en: 'First Graduation Ceremony', fa: 'نخستین مراسم فارغ‌التحصیلی' },
    description: {
      en: 'Our first graduation ceremony brought students, families and teachers together in one room. Learners who started with the basics received their certificates and shared what they had achieved. It was the day the center saw its mission turn into real results.',
      fa: 'نخستین مراسم فارغ‌التحصیلی ما دانش‌آموزان، خانواده‌ها و استادان را در یک جا گرد هم آورد. کسانی که از مبانی شروع کرده بودند گواهینامه‌های خود را گرفتند و از دستاوردهایشان گفتند. این روزی بود که رسالت مرکز به نتیجه‌ای واقعی تبدیل شد.',
    },
  },
  {
    id: 'c-classroom',
    image: '/images/gallery/class.webp',
    title: { en: 'Learning Together in Class', fa: 'یادگیری گروهی در کلاس' },
    description: {
      en: 'Small, active classes are the heart of Tasallot. Teachers explain, students ask questions, and everyone practises together. This friendly style helps learners speak, think and solve problems with confidence, whether they study languages or computer skills.',
      fa: 'کلاس‌های کوچک و فعال قلب تسلط هستند. استادان توضیح می‌دهند، دانش‌آموزان پرسش می‌کنند و همه با هم تمرین می‌کنند. این روش صمیمی کمک می‌کند زبان‌آموزان و هنرجویان با اعتمادبه‌نفس صحبت کنند، فکر کنند و مسئله حل کنند.',
    },
  },
  {
    id: 'c-certificates',
    image: '/images/gallery/graduation-2.webp',
    title: { en: 'Certificates for Our Graduates', fa: 'گواهینامه برای فارغ‌التحصیلان' },
    description: {
      en: 'Every learner who completes a course leaves with a certificate and real, practical skills. These certificates help our graduates continue their studies, apply for jobs and show others the work they have put in.',
      fa: 'هر کسی که یک دوره را به پایان می‌رساند، با گواهینامه و مهارت‌های عملی و واقعی از مرکز می‌رود. این گواهینامه‌ها به فارغ‌التحصیلان کمک می‌کند تحصیل خود را ادامه دهند، برای کار درخواست بدهند و تلاش خود را نشان بدهند.',
    },
  },
  {
    id: 'c-computer',
    image: '/images/gallery/class.webp',
    title: { en: 'Computer Skills Workshop', fa: 'کارگاه مهارت‌های کامپیوتری' },
    description: {
      en: 'Our computer workshops move step by step from the basics to tools like Word and Excel, and on to programming and website design. Learners practise on real tasks so they can use their new skills at school, at work and in everyday life.',
      fa: 'کارگاه‌های کامپیوتری ما گام‌به‌گام از مبانی تا ابزارهایی مثل ورد و اکسل و سپس برنامه‌نویسی و طراحی وب پیش می‌روند. هنرجویان روی کارهای واقعی تمرین می‌کنند تا مهارت‌هایشان را در مدرسه، محل کار و زندگی روزمره به‌کار ببرند.',
    },
  },
  {
    id: 'c-language',
    image: '/images/gallery/graduation-1.webp',
    title: { en: 'English and German Language Days', fa: 'روزهای زبان انگلیسی و آلمانی' },
    description: {
      en: 'Language days let students use English and German outside the textbook. They speak with classmates, listen to teachers and try new words in real conversations. These days build the confidence that learners need to communicate clearly.',
      fa: 'روزهای زبان به دانش‌آموزان فرصت می‌دهد انگلیسی و آلمانی را بیرون از کتاب به‌کار ببرند. آن‌ها با هم‌کلاسی‌ها گفت‌وگو می‌کنند، به استادان گوش می‌دهند و واژه‌های تازه را در گفت‌وگوی واقعی امتحان می‌کنند. این روزها اعتمادبه‌نفس لازم برای ارتباط روشن را می‌سازند.',
    },
  },
  {
    id: 'c-success',
    image: '/images/gallery/graduation-2.webp',
    title: { en: 'Student Success Stories', fa: 'داستان‌های موفقیت دانش‌آموزان' },
    description: {
      en: 'Behind every certificate is a learner who kept going. Many of our students have moved on to university, new jobs and new opportunities. Their progress is the best proof of our values: quality, innovation and responsibility.',
      fa: 'پشت هر گواهینامه، یادگیرنده‌ای است که ادامه داد. بسیاری از دانش‌آموزان ما به دانشگاه، شغل‌های تازه و فرصت‌های نو رسیده‌اند. پیشرفت آن‌ها بهترین گواه ارزش‌های ماست: کیفیت، نوآوری و مسئولیت‌پذیری.',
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
