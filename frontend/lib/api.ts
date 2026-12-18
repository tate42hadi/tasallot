export interface Teacher {
  id: number;
  full_name: string;
  full_nameFa?: string;
  specialty: string;
  specialtyFa?: string;
  years_experience?: number;
  photo?: string;
  bio?: string;
  bioFa?: string;
  department?: string;
  showOnHome?: boolean;
  homeOrder?: number;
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
  { id: 9, full_name: 'Mahtab Ahmadi', full_nameFa: 'مهتاب احمدی', specialty: 'Grammar & File System', specialtyFa: 'گرامر و سیستم آموزشی فایل', years_experience: 4, photo: TP + 'mahtab-ahmadi.webp' },
  { id: 17, full_name: 'Ali Yaqubi', full_nameFa: 'علی یعقوبی', specialty: 'TOEFL & Doulingo Expert', specialtyFa: 'تافل و دولینگو', years_experience: 12 , photo: TP + 'ali-yaqubi.webp' },
  { id: 11, full_name: 'Arezo Karimi', full_nameFa: 'آرزو کریمی', specialty: 'Secretary & Office Applications', specialtyFa: 'منشی‌گری و برنامه‌های اداری', years_experience: 7, photo: TP + 'arezo-karimi.webp' },
  { id: 12, full_name: 'Fatima Ghulami', full_nameFa: 'فاطمه غلامی', specialty: 'Fluency & File System', specialtyFa: 'سیستم آموزشی فایل', years_experience: 6, photo: TP + 'fatima-ghulami.webp' },
  { id: 13, full_name: 'Asma Adeli', full_nameFa: 'اسما عادلی', specialty: 'Grammar & File System', specialtyFa: 'سیستم آموزشی فایل', years_experience: 8, photo: TP + 'asma-adeli.webp' },
  { id: 14, full_name: 'Fereshta Etemadi', full_nameFa: 'فرشته اعتمادی', specialty: 'Phonetics & File System', specialtyFa: ' سیستم آموزشی فایل', years_experience: 4, photo: TP + 'fereshta-etemadi.webp' },
  { id: 15, full_name: 'Khadija Hussaini', full_nameFa: 'خدیجه حسینی', specialty: 'Speaking & File System', specialtyFa: ' سیستم آموزشی فایل', years_experience: 6, photo: TP + 'khadija-hussaini.webp' },
  { id: 16, full_name: 'Zahra Ebrahimi', full_nameFa: 'زهرا ابراهیمی', specialty: 'Fluency & File System', specialtyFa: 'سیستم آموزشی فایل', years_experience: 8, photo: TP + 'zahra-ebrahimi.webp' },
];

export const CENTER_STATS = {
  students: 500,
  teachers: TEACHERS.length,
  classes: 38,
  successRate: 95,
  founded: 2018,
};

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

export interface ClassItem {
  id: number;
  category: 'english' | 'computer' | 'german';
  category_display: string;
  course_name: string;
  teacher_names: string;
  start_date: string;
  price: string | null;
}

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
    this.status = status;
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
