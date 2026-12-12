const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

export type Department = 'english' | 'computer' | 'german';
export const DEPARTMENTS: Department[] = ['english', 'computer', 'german'];
export const isDepartment = (value: string): value is Department => (DEPARTMENTS as string[]).includes(value);

/** Display order of the classes of each department (also decides which API classes belong where). */
export const DEPARTMENT_COURSES: Record<Department, string[]> = {
  english: [
    'Family Starter', 'Family 1', 'Family 2', 'Family 3',
    'File Starter', 'File 1', 'File 2', 'File 3', 'File 4', 'File 5',
    'Intermediate Speaking', 'Advanced Speaking', 'Toefl Prep', 'Duolingo',
  ],
  computer: ['ICDL', 'Python', 'Web Designing'],
  german: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
};

const COURSE_NAMES: Record<string, string[]> = {
  'american-english-file-system': ['File Starter', 'File 1', 'File 2', 'File 3', 'File 4', 'File 5'],
  speaking: ['Intermediate Speaking', 'Advanced Speaking'],
  'toefl-prep': ['Toefl Prep'],
  duolingo: ['Duolingo'],
  'python-programming': ['Python'],
  'web-development': ['Web Designing'],
  icdl: ['ICDL'],
  'german-beginner': ['A1', 'A2'],
  'german-intermediate': ['B1', 'B2'],
  'german-advanced': ['C1', 'C2'],
  ...DEPARTMENT_COURSES,
};

export type Gender = 'boys' | 'girls';

export interface ClassSession {
  id: string;
  /** The slug this list was loaded for: a course slug or a department ("english" | "computer" | "german"). */
  courseSlug: string;
  /** Exact class name from Django, e.g. "File 3" or "B1". */
  courseName: string;
  category: Department;
  teacher: string;
  fee: string | null;
  gender: Gender;
  days: number[];
  /** Whole hours, 0-23 (the admin only picks an hour). */
  startHour: number;
  endHour: number;
  startDate: string;
  endDate: string;
  capacity: number;
  enrolled: number;
}

interface ApiClass {
  id: number;
  category: Department;
  course_name: string;
  teacher_names: string;
  price: string | null;
  gender: Gender;
  days: string;
  start_hour: number;
  end_hour: number;
  start_date: string;
  end_date: string | null;
  capacity: number;
  enrolled: number;
}

const DAY_INDEX: Record<string, number> = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
const parseDays = (value: string) =>
  (value || '')
    .split(/[,\s]+/)
    .map((d) => DAY_INDEX[d.slice(0, 3).toLowerCase()])
    .filter((d): d is number => d !== undefined);

const pad2 = (n: number) => String(n).padStart(2, '0');
const toIso = (dt: Date) => `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;

/** Calendar-month arithmetic that clamps the day (Jan 31 + 1 month = Feb 28/29). */
export function addMonths(date: Date, months: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), lastDay));
}

export async function fetchClassSessions(slug: string): Promise<ClassSession[]> {
  const names = COURSE_NAMES[slug];
  if (!names) return [];

  const response = await fetch(`${API_URL}/api/classes/`, { cache: 'no-store' });
  if (!response.ok) throw new Error('Failed to load classes');
  const items: ApiClass[] = await response.json();

  return items
    .filter((item) => names.includes(item.course_name))
    .map((item) => ({
      id: String(item.id),
      courseSlug: slug,
      courseName: item.course_name,
      category: item.category,
      teacher: item.teacher_names,
      fee: item.price,
      gender: item.gender,
      days: parseDays(item.days),
      startHour: item.start_hour,
      endHour: item.end_hour,
      startDate: item.start_date,
      // Django fills the end date (start + 3 months) when the admin leaves it empty; this is only a safety net.
      endDate: item.end_date || toIso(addMonths(parseDate(item.start_date), 3)),
      capacity: item.capacity,
      enrolled: item.enrolled,
    }))
    .sort((a, b) => names.indexOf(a.courseName) - names.indexOf(b.courseName) || a.startDate.localeCompare(b.startDate));
}

export function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function parseDate(iso: string): Date {
  const [y, m, d] = (iso || '').split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function daysBetween(a: Date, b: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / msPerDay);
}

/**
 * Time from `from` until the END of `endDate` (the end date itself is still a class day), as whole calendar
 * months + leftover days. Because it is measured from `from` (today for running classes), it drops by one
 * day every day on its own - nobody has to edit anything in the admin.
 *   3 mon & 4 days  |  12 days  |  2 mon
 */
export function remainingParts(from: Date, endDate: Date): { months: number; days: number } {
  const stop = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate() + 1); // exclusive
  if (stop <= from) return { months: 0, days: 0 };
  let months = (stop.getFullYear() - from.getFullYear()) * 12 + (stop.getMonth() - from.getMonth());
  while (months > 0 && addMonths(from, months) > stop) months -= 1;
  return { months, days: daysBetween(addMonths(from, months), stop) };
}

export function getSessionStatus(
  session: ClassSession,
  today: Date
): 'ongoing' | 'incoming' | 'ended' {
  const start = parseDate(session.startDate);
  const end = parseDate(session.endDate);
  if (start > today) {
    return 'incoming';
  }
  if (end < today) {
    return 'ended';
  }
  return 'ongoing';
}
