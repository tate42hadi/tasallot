import type { Department } from '@/lib/class-sessions';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

export interface CardImage {
  src: string;
  position?: string;
}

export interface CourseCardData {
  id: number;
  slug: string;
  category: Department;
  title: string;
  titleFa: string;
  description: string;
  descriptionFa: string;
  level: string;
  duration: string;
  durationFa: string;
  image: CardImage | null;
  teacher: { name: string; nameFa: string } | null;
  classNames: string[];
}

export interface ApiCourseCard {
  id: number;
  slug: string;
  category: Department;
  title: string;
  title_fa: string;
  description: string;
  description_fa: string;
  level: string;
  duration: string;
  duration_fa: string;
  image: string | null;
  image_position: string;
  teacher: { id: number; full_name: string; full_name_fa: string } | null;
  class_names: string[];
}

export const toCourseCard = (c: ApiCourseCard): CourseCardData => ({
  id: c.id,
  slug: c.slug,
  category: c.category,
  title: c.title,
  titleFa: c.title_fa || c.title,
  description: c.description,
  descriptionFa: c.description_fa || c.description,
  level: c.level,
  duration: c.duration,
  durationFa: c.duration_fa || c.duration,
  image: c.image ? { src: c.image, position: c.image_position || 'center' } : null,
  teacher: c.teacher ? { name: c.teacher.full_name, nameFa: c.teacher.full_name_fa || c.teacher.full_name } : null,
  classNames: c.class_names,
});

export async function fetchCourseCards(): Promise<CourseCardData[]> {
  try {
    const response = await fetch(`${API_URL}/api/course-cards/`, { next: { revalidate: 60 } });
    if (!response.ok) return [];
    const list: ApiCourseCard[] = await response.json();
    return list.map(toCourseCard);
  } catch {
    return [];
  }
}
