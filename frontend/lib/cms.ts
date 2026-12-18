'use client';

import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { TEACHERS, type Teacher } from '@/lib/api';
import { MILESTONES, SWIPER_SLIDES, type Localized } from '@/lib/achievements';
import type { Language } from '@/lib/translations';
import { toCourseCard, type ApiCourseCard, type CourseCardData } from '@/lib/course-cards';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
const TTL_MS = 30_000;

const cache = new Map<string, { at: number; promise: Promise<unknown> }>();

function cachedGet<T>(path: string): Promise<T> {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.promise as Promise<T>;
  const promise = fetch(`${API_URL}${path}`, { cache: 'no-store' }).then((response) => {
    if (!response.ok) throw new Error(`Failed to load ${path}`);
    return response.json() as Promise<T>;
  });
  cache.set(path, { at: Date.now(), promise });
  promise.catch(() => cache.delete(path));
  return promise;
}

const lastCounts = new Map<string, number>();
export const rememberedCount = (key: string, fallback: number) => lastCounts.get(key) ?? fallback;

export type HeroPage = 'home' | 'classes' | 'about' | 'achievements' | 'contact';
export const DEFAULT_HERO_IMAGE = '/images/gallery/graduation-2.webp';

interface ApiPageHero {
  page: HeroPage;
  image: string | null;
}

const preload = (url: string) =>
  new Promise<void>((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = url;
  });

export function usePageHero(page: HeroPage): { style: CSSProperties; loading: boolean } {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      let url = DEFAULT_HERO_IMAGE;
      try {
        const heroes = await cachedGet<ApiPageHero[]>('/api/page-heroes/');
        url = heroes.find((h) => h.page === page)?.image || DEFAULT_HERO_IMAGE;
      } catch {
        /* Django unreachable: keep the default picture */
      }
      await preload(url);
      if (alive) {
        setImage(url);
        setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [page]);

  return {
    loading,
    style: (image ? { ['--hero-img' as string]: `url("${image}")` } : {}) as CSSProperties,
  };
}

interface ApiTeacher {
  id: number;
  full_name: string;
  full_name_fa: string;
  department: string;
  role: string;
  role_fa: string;
  bio: string;
  bio_fa: string;
  years_experience: number | null;
  photo: string | null;
  show_on_home: boolean;
  home_order: number;
}

const toTeacher = (t: ApiTeacher): Teacher => ({
  id: t.id,
  full_name: t.full_name,
  full_nameFa: t.full_name_fa || undefined,
  specialty: t.role,
  specialtyFa: t.role_fa || undefined,
  bio: t.bio || undefined,
  bioFa: t.bio_fa || undefined,
  department: t.department,
  years_experience: t.years_experience ?? undefined,
  photo: t.photo || undefined,
  showOnHome: t.show_on_home,
  homeOrder: t.home_order,
});

export interface TeachersState {
  teachers: Teacher[];
  loading: boolean;
}

const FALLBACK_HOME_ORDER: Record<number, number> = { 4: 1, 17: 2, 1: 3, 2: 4, 5: 5 };
const FALLBACK_TEACHERS: Teacher[] = TEACHERS.map((t) => ({
  ...t,
  showOnHome: t.id in FALLBACK_HOME_ORDER,
  homeOrder: FALLBACK_HOME_ORDER[t.id] ?? 100,
}));

export function useTeachers(): TeachersState {
  const [state, setState] = useState<TeachersState>({ teachers: [], loading: true });

  useEffect(() => {
    let alive = true;
    cachedGet<ApiTeacher[]>('/api/teachers/')
      .then((list) => {
        lastCounts.set('teachers', list.length);
        return list.map(toTeacher);
      })
      .catch(() => FALLBACK_TEACHERS)
      .then((teachers) => alive && setState({ teachers, loading: false }));
    return () => {
      alive = false;
    };
  }, []);

  return state;
}

export const spotlightOf = (teachers: Teacher[]): Teacher[] => {
  const picked = teachers.filter((t) => t.showOnHome).sort((a, b) => (a.homeOrder ?? 100) - (b.homeOrder ?? 100));
  return (picked.length ? picked : teachers).slice(0, 5);
};

export type MediaSection = 'proud_moments' | 'highlights' | 'milestones';
interface ApiSiteMedia {
  id: number;
  section: MediaSection;
  title: string;
  title_fa: string;
  caption: string;
  caption_fa: string;
  alt: string;
  alt_fa: string;
  year: number | null;
  image: string | null;
  order: number;
}

export interface MediaItem {
  id: string;
  image: string;
  title: Localized;
  caption: Localized;
  alt: Localized;
  year?: number;
  hasOwnImage: boolean;
}

export const SECTION_FALLBACK_IMAGE: Record<MediaSection, string> = {
  proud_moments: '/images/gallery/graduation-2.webp',
  highlights: '/images/gallery/graduation-1.webp',
  milestones: '/images/gallery/graduation-1.webp',
};

const both = (en: string, fa: string): Localized => ({ en, fa: fa || en });

const toMedia = (m: ApiSiteMedia): MediaItem => ({
  id: String(m.id),
  image: m.image || SECTION_FALLBACK_IMAGE[m.section],
  hasOwnImage: Boolean(m.image),
  title: both(m.title, m.title_fa),
  caption: both(m.caption, m.caption_fa),
  alt: { en: m.alt || m.title || m.caption, fa: m.alt_fa || m.title_fa || m.alt || m.title || m.caption_fa || m.caption },
  year: m.year ?? undefined,
});

const slideToMedia = (s: (typeof SWIPER_SLIDES)[number]): MediaItem => ({
  id: s.id, image: s.src, hasOwnImage: true, title: s.title, caption: s.caption, alt: s.title,
});

const FALLBACK_MEDIA: Record<MediaSection, MediaItem[]> = {
  proud_moments: SWIPER_SLIDES.map(slideToMedia),
  highlights: SWIPER_SLIDES.map(slideToMedia),
  milestones: MILESTONES.map((m) => ({
    id: m.id, image: m.image, hasOwnImage: true, year: m.year, title: { en: '', fa: '' }, caption: m.description, alt: m.alt,
  })),
};

export interface MediaState {
  items: MediaItem[];
  loading: boolean;
}

export function useSiteMedia(section: MediaSection): MediaState {
  const [state, setState] = useState<MediaState>({ items: [], loading: true });

  useEffect(() => {
    let alive = true;
    cachedGet<ApiSiteMedia[]>('/api/site-media/')
      .then((all) => {
        const items = all.filter((m) => m.section === section).map(toMedia);
        lastCounts.set(section, items.length);
        return items;
      })
      .catch(() => FALLBACK_MEDIA[section])
      .then((items) => alive && setState({ items, loading: false }));
    return () => {
      alive = false;
    };
  }, [section]);

  return state;
}

export const pickLang = (value: Localized, lang: Language) => value[lang] || value.en;

export interface CourseCardsState {
  cards: CourseCardData[];
  loading: boolean;
  error: boolean;
  reload: () => void;
}

export function useCourseCards(): CourseCardsState {
  const [state, setState] = useState<Omit<CourseCardsState, 'reload'>>({ cards: [], loading: true, error: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    setState((prev) => ({ ...prev, loading: true, error: false }));
    cachedGet<ApiCourseCard[]>('/api/course-cards/')
      .then((list) => alive && setState({ cards: list.map(toCourseCard), loading: false, error: false }))
      .catch(() => alive && setState({ cards: [], loading: false, error: true }));
    return () => {
      alive = false;
    };
  }, [attempt]);

  return { ...state, reload: () => setAttempt((n) => n + 1) };
}
