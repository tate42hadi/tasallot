export interface Teacher {
  id: number;
  full_name: string;
  full_nameFa?: string;
  specialty: string;
  specialtyFa?: string;
  years_experience?: number;
  photo?: string;
  // Filled in by the Django CMS (lib/cms.ts)
  bio?: string;
  bioFa?: string;
  department?: string;
  showOnHome?: boolean;
  homeOrder?: number;
}

export interface CourseClass {
  id: number;
  slug: string;
  title: string;
  titleFa: string;
  description: string;
  descriptionFa: string;
  instructor: string;
  instructorFa: string;
  level: string;
  duration: string;
  durationFa: string;
  category: 'English' | 'Computer' | 'German';
}

const TP = '/images/teachers/';

export const TEACHERS: Teacher[] = [
  { id: 1, full_name: 'Qurban Ahmadi', full_nameFa: 'قربان احمدی', specialty: 'Co-Founder & CEO', specialtyFa: ' مدیر', years_experience: 14, photo: TP + 'qurban-ahmadi.webp' },
  { id: 2, full_name: 'Mahdi Haidari', full_nameFa: 'مهدی حیدری', specialty: 'Fluency & File System', specialtyFa: ' سیستم آموزشی فایل', years_experience: 5, photo: TP + 'mahdi-haidari.webp' },
  { id: 3, full_name: 'Ali Hossaini', full_nameFa: 'علی حسینی', specialty: 'Grammar & File System', specialtyFa: 'سیستم آموزشی فایل', years_experience: 5, photo: TP + 'ali-hossaini.webp' },
  { id: 4, full_name: 'Reza Hossaini', full_nameFa: 'رضا حسینی', specialty: 'Academic Writing & Speaking', specialtyFa: 'رایتینگ', years_experience: 10, photo: TP + 'reza-hossaini.webp' },
  { id: 5, full_name: 'Abdul Manan Mosavi', full_nameFa: 'عبدالمنان موسوی', specialty: 'Grammar & File System', specialtyFa: 'گرامر و سیستم آموزشی فایل', years_experience: 9, photo: TP + 'abdul-manan-mosavi.webp' },
  { id: 6, full_name: 'M.Sarwar Frotan', full_nameFa: 'محمد سرور فروتن', specialty: 'Phonetics & File System', specialtyFa: ' سیستم آموزشی فایل', years_experience: 8, photo: TP + 'sarwar-frotan.webp' },
  { id: 7, full_name: 'Aref Akhlaqi', full_nameFa: 'عارف اخلاقی', specialty: 'Pronunciation & File System', specialtyFa: ' سیستم آموزشی فایل', years_experience: 6, photo: TP + 'aref-akhlaqi.webp' },
  { id: 8, full_name: 'M.Juma Ferasat', full_nameFa: 'محمد جمعه فراست', specialty: 'QuickBooks & Accounting', specialtyFa: 'QuickBooks و حسابداری', years_experience: 10, photo: TP + 'juma-ferasat.webp' },
  { id: 17, full_name: 'Ali Yaqubi', full_nameFa: 'علی یعقوبی', specialty: 'TOEFL & Doulingo Expert', specialtyFa: 'تافل و دولینگو', years_experience: 12 , photo: TP + 'ali-yaqubi.webp' },
  { id: 11, full_name: 'Arezo Karimi', full_nameFa: 'آرزو کریمی', specialty: 'Secretary & Office Applications', specialtyFa: 'منشی‌گری و برنامه‌های اداری', years_experience: 7, photo: TP + 'arezo-karimi.webp' },
  { id: 12, full_name: 'Fatima Ghulami', full_nameFa: 'فاطمه غلامی', specialty: 'Fluency & File System', specialtyFa: 'سیستم آموزشی فایل', years_experience: 6, photo: TP + 'fatima-ghulami.webp' },
  { id: 13, full_name: 'Asma Adeli', full_nameFa: 'اسما عادلی', specialty: 'Grammar & File System', specialtyFa: 'سیستم آموزشی فایل', years_experience: 8, photo: TP + 'asma-adeli.webp' },
  { id: 14, full_name: 'Fereshta Etemadi', full_nameFa: 'فرشته اعتمادی', specialty: 'Phonetics & File System', specialtyFa: ' سیستم آموزشی فایل', years_experience: 4, photo: TP + 'fereshta-etemadi.webp' },
  { id: 15, full_name: 'Khadija Hussaini', full_nameFa: 'خدیجه حسینی', specialty: 'Speaking & File System', specialtyFa: ' سیستم آموزشی فایل', years_experience: 6, photo: TP + 'khadija-hussaini.webp' },
  { id: 16, full_name: 'Zahra Ebrahimi', full_nameFa: 'زهرا ابراهیمی', specialty: 'Fluency & File System', specialtyFa: 'سیستم آموزشی فایل', years_experience: 8, photo: TP + 'zahra-ebrahimi.webp' },
  { id: 9, full_name: 'Mahtab Ahmadi', full_nameFa: 'مهتاب احمدی', specialty: 'Grammar & File System', specialtyFa: 'گرامر و سیستم آموزشی فایل', years_experience: 4, photo: TP + 'mahtab-ahmadi.webp' },
];

export const CENTER_STATS = {
  students: 500,
  teachers: TEACHERS.length,
  classes: 38,
  successRate: 95,
  founded: 2018,
};

const COURSE_DATA: Omit<CourseClass, 'slug'>[] = [
  {
    id: 2,
    title: 'American English File System',
    titleFa: 'سیستم آموزشی فایل',
    description: 'Strengthen your real-world communication with a balanced mix of grammar, vocabulary, pronunciation and active speaking practice.',
    descriptionFa: 'با بهره‌گیری از ترکیبی مؤثر شامل دستور زبان، واژگان، تلفظ و تمرین فعالِ صحبت کردن، مهارت‌های ارتباطی خود را در دنیای واقعی تقویت کنید.',
    instructor: '', instructorFa: '',
    level: 'Intermediate', duration: '8 weeks', durationFa: '۸ هفته', category: 'English',
  },
  {
    id: 4,
    title: 'Speaking',
    titleFa: 'صحبت کردن',
    description: 'Speak without hesitation. These classes focus on real communication and help you think fast and express yourself clearly. There are three levels: Intermediate, Upper-Intermediate and Advanced.',
    descriptionFa: 'بدون هیچ مکثی صحبت کنید! کلاس‌های ما بر ارتباط واقعی تمرکز دارند و به شما کمک می‌کنند سریع فکر کنید و افکارتان را به‌وضوح بیان کنید. این دوره در سه سطح برگزار می‌شود: متوسط، بالاتر از متوسط و پیشرفته.',
    instructor: '', instructorFa: '',
    level: 'Upper-Intermediate', duration: '6 weeks', durationFa: '۶ هفته', category: 'English',
  },
  {
    id: 1,
    title: 'TOEFL Prep',
    titleFa: 'آمادگی تافل',
    description: 'Prepare for all four sections of the exam (Reading, Listening, Speaking and Writing) with proven test-taking strategies and experienced teachers, and aim for a high score.',
    descriptionFa: 'با روش‌های اثبات‌شده تست‌زنی و با کمک اساتید مجرب، برای هر چهار بخش آزمون یعنی Reading، Listening، Speaking و Writing آماده شوید و به نمره بالا برسید.',
    instructor: '', instructorFa: '',
    level: 'Advanced', duration: '12 weeks', durationFa: '۱۲ هفته', category: 'English',
  },
  {
    id: 5,
    title: 'Duolingo',
    titleFa: 'دولینگو',
    description: 'Prepare for the Duolingo English Test with teachers who have more than 8 years of experience, and reach the score you need.',
    descriptionFa: 'در آزمون بین‌المللی دولینگو، با راهنمایی اساتیدی که بیش از ۸ سال تجربه کاری دارند، به نمره دلخواه خود برسید.',
    instructor: '', instructorFa: '',
    level: 'Advanced', duration: '8 weeks', durationFa: '۸ هفته', category: 'English',
  },
  {
    id: 3,
    title: 'Tasallot Friday Competition (TFC)',
    titleFa: 'مسابقات زمستانی تسلط',
    description: 'Join the annual Tasallot Friday Competition, held every winter. Build your English through teamwork, imitation challenges, speeches and lively debates.',
    descriptionFa: 'در مسابقه زمستانی تسلط، در دوره ویژه روزهای جمعه، شرکت کنید و از طریق کار گروهی، ایمیتیشن، سخنرانی و بحث‌های پرشور، زبان انگلیسی خود را تقویت کنید.',
    instructor: '', instructorFa: '',
    level: 'Intermediate', duration: 'Every winter, on Fridays', durationFa: 'هر زمستان، روزهای جمعه', category: 'English',
  },
  {
    id: 7,
    title: 'Python Programming',
    titleFa: 'برنامه‌نویسی پایتون',
    description: 'Learn the basics of programming with Python: variables, loops, functions and data structures.',
    descriptionFa: 'مبانی برنامه‌نویسی با پایتون را بیاموزید: متغیرها، حلقه‌ها، توابع و ساختارهای داده.',
    instructor: 'Ehsan Ehsani', instructorFa: 'احسانی احسانی',
    level: 'Beginner', duration: '12 weeks', durationFa: '۱۲ هفته', category: 'Computer',
  },
  {
    id: 8,
    title: 'Web Development',
    titleFa: 'توسعه وب',
    description: 'Build modern websites with CSS, React and JavaScript: sites that work well, have an interactive design and follow SEO best practices.',
    descriptionFa: 'با استفاده از ابزارها و زبان‌های مدرن CSS، React و JavaScript، وب‌سایت‌هایی بسازید که کارکرد مناسب و طراحی تعاملی دارند و با قوانین سئو (SEO) نیز سازگارند.',
    instructor: 'Hadi Haidari', instructorFa: 'هادی حیدری',
    level: 'Intermediate', duration: '30 weeks', durationFa: '۳۰ هفته', category: 'Computer',
  },
  {
    id: 9,
    title: 'QuickBooks',
    titleFa: 'QuickBooks',
    description: 'Learn QuickBooks step by step: manage business finances, track expenses and handle invoices. A practical course that prepares you for accounting work.',
    descriptionFa: 'QuickBooks را گام‌به‌گام بیاموزید: مدیریت امور مالی کسب‌وکار، ثبت هزینه‌ها و صدور و پیگیری فاکتورها. دوره‌ای کاربردی که شما را برای کار حسابداری آماده می‌کند.',
    instructor: 'M. Juma Ferasat', instructorFa: 'محمد جمعه فراست',
    level: 'Beginner', duration: '6 weeks', durationFa: '۶ هفته', category: 'Computer',
  },
  {
    id: 10,
    title: 'ICDL',
    titleFa: 'آی‌سی‌دی‌ال',
    description: 'Learn the essential computer skills covered by ICDL: Word, Excel, PowerPoint, typing and online safety.',
    descriptionFa: 'مهارت‌های ضروری کامپیوتر را در دوره ICDL بیاموزید: کار با Word، Excel، PowerPoint، تایپ و اصول ایمنی در فضای آنلاین.',
    instructor: 'Ali Hossaini', instructorFa: ' علی حسینی',
    level: 'Beginner', duration: '8 weeks', durationFa: '۸ هفته', category: 'Computer',
  },
  {
    id: 13,
    title: 'German Beginner',
    titleFa: 'آلمانی مبتدی',
    description: 'Start learning German from scratch. Practice basic speaking, useful vocabulary and everyday conversations in a friendly beginner class.',
    descriptionFa: 'زبان آلمانی را از صفر شروع کنید. در دوره دوستانه ما برای سطح مبتدی، مکالمه‌های پایه، لغات کاربردی و گفتگوهای روزمره را از همان ابتدا تمرین کنید.',
    instructor: 'Abdul Manan Mosavi', instructorFa: 'عبدالمنان موسوی',
    level: 'Beginner', duration: '14 weeks', durationFa: '۱۴ هفته', category: 'German',
  },
  {
    id: 17,
    title: 'German Intermediate',
    titleFa: 'آلمانی متوسط',
    description: 'Take your German to the next level. Expand your vocabulary, get comfortable with the tenses and speak more fluently in everyday conversations.',
    descriptionFa: 'زبان آلمانی خود را ارتقا دهید. در کلاس‌های صمیمی سطح متوسط، دایره لغات خود را گسترش دهید، بر زمان‌های فعل مسلط شوید و در گفتگوهای روزمره روان‌تر صحبت کنید.',
    instructor: 'Abdul Manan Mosavi', instructorFa: 'عبدالمنان موسوی',
    level: 'Intermediate', duration: '14 weeks', durationFa: '۱۴ هفته', category: 'German',
  },
  {
    id: 18,
    title: 'German Advanced',
    titleFa: 'آلمانی پیشرفته',
    description: 'Perfect your grammar, learn advanced vocabulary and take part in high-level discussions led by our teachers.',
    descriptionFa: 'دستور زبان خود را کامل کنید، واژگان پیشرفته را بیاموزید و در بحث‌هایی در سطح بالا که با راهنمایی اساتید ما برگزار می‌شود شرکت کنید.',
    instructor: 'Abdul Manan Mosavi', instructorFa: 'عبدالمنان موسوی',
    level: 'Advanced', duration: '15 weeks', durationFa: '۱۵ هفته', category: 'German',
  },
];

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const CLASSES: CourseClass[] = COURSE_DATA.map((course) => ({
  ...course,
  slug: slugify(course.title),
}));

export const getCourseBySlug = (slug: string) => CLASSES.find((course) => course.slug === slug);

// ---------------------------------------------------------------------------
// Best Students (live from the Django backend: GET /api/best-students/)
// ---------------------------------------------------------------------------
const DJANGO_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

export interface BestStudent {
  id: number;
  first_name: string;
  last_name: string;
  category: 'english' | 'computer' | 'german';
  category_display: string;
  course_name: string;
  class_time: string;
  photo: string | null;
  is_featured: boolean;
  note: string;
  created_at: string;
}

export async function getBestStudents(): Promise<BestStudent[]> {
  const response = await fetch(`${DJANGO_API_URL}/api/best-students/`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch best students from Django backend');
  }

  return response.json();
}

// ---------------------------------------------------------------------------
// Available classes (live from Django: GET /api/classes/)
// ---------------------------------------------------------------------------
export interface ClassItem {
  id: number;
  category: 'english' | 'computer' | 'german';
  category_display: string;
  course_name: string;
  teacher_names: string;
  start_date: string; // YYYY-MM-DD
  price: string | null; // decimal string in Afs, e.g. "3000.00"
}

/** 3000 -> "3,000 Afs" (English) / "۳٬۰۰۰ افغانی" (Farsi). `currency` comes from the translations. */
export function formatAfs(value: string | number | null | undefined, lang: 'en' | 'fa', currency: string): string | null {
  if (value === null || value === undefined || value === '' || Number.isNaN(Number(value))) return null;
  const amount = new Intl.NumberFormat(lang === 'fa' ? 'fa-AF-u-ca-gregory' : 'en-US', { maximumFractionDigits: 0 }).format(Number(value));
  return `${amount} ${currency}`;
}

export async function getClasses(): Promise<ClassItem[]> {
  const response = await fetch(`${DJANGO_API_URL}/api/classes/`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error('Failed to fetch classes from Django backend');
  }

  return response.json();
}

// ---------------------------------------------------------------------------
// Contact form (POST /api/contact/)
// ---------------------------------------------------------------------------
export async function postContactMessage(payload: { name: string; email: string; message: string; website?: string }): Promise<void> {
  const response = await fetch(`${DJANGO_API_URL}/api/contact/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = new Error('Failed to send the message') as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
}

// ---------------------------------------------------------------------------
// Feedback / "Rate Us" widget (POST /api/feedback/, GET + PATCH for the superuser)
// ---------------------------------------------------------------------------
export interface FeedbackItem {
  id: number;
  sender: string;
  username: string;
  name: string;
  message: string;
  rating: number;
  is_read: boolean;
  created_at: string;
}

export class FeedbackApiError extends Error {
  status: number;
  constructor(status: number) {
    super(`Feedback request failed (${status})`);
    this.status = status; // 0 = the server could not be reached
  }
}

async function feedbackRequest<T>(path: string, init: { method: string; token?: string; body?: unknown }): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${DJANGO_API_URL}${path}`, {
      method: init.method,
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        ...(init.token ? { Authorization: `Token ${init.token}` } : {}),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new FeedbackApiError(0);
  }
  if (!response.ok) throw new FeedbackApiError(response.status);
  return response.json() as Promise<T>;
}

export const postFeedback = (
  payload: { rating: number; message: string; name?: string; website?: string },
  token?: string
) => feedbackRequest<{ id: number }>('/api/feedback/', { method: 'POST', token, body: payload });

export const getFeedback = (token: string) =>
  feedbackRequest<{ unread_count: number; count: number; results: FeedbackItem[] }>('/api/feedback/', {
    method: 'GET',
    token,
  });

export const markFeedbackRead = (token: string, ids?: number[]) =>
  feedbackRequest<{ updated: number; unread_count: number }>('/api/feedback/mark-read/', {
    method: 'PATCH',
    token,
    body: ids ? { ids } : {},
  });
