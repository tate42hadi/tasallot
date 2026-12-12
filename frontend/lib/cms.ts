'use client';

/**
 * CMS content from Django: page hero pictures, teachers and the website's picture sections.
 *
 *  - One small in-memory cache (30 s) so several sections on a page share one request.
 *  - While a request is running the hooks report `loading` so components can show a skeleton.
 *  - If Django cannot be reached, every hook falls back to the static content that shipped with the
 *    site (so the website is never blank). If Django answers with an empty list, that is respected
 *    (e.g. the admin deleted every teacher -> no teacher cards).
 */

import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { TEACHERS, type Teacher } from '@/lib/api';
import { ACHIEVEMENT_CARDS, MILESTONES, SWIPER_SLIDES, type Localized } from '@/lib/achievements';
import { translations, type Language } from '@/lib/translations';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
const TTL_MS = 30_000;

// ---------------------------------------------------------------------------
// Fetching
// ---------------------------------------------------------------------------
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

// Remember how many items a section had last time, so its skeleton can have the same height (no layout shift).
const lastCounts = new Map<string, number>();
export const rememberedCount = (key: string, fallback: number) => lastCounts.get(key) ?? fallback;

// ---------------------------------------------------------------------------
// Page heroes
// ---------------------------------------------------------------------------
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

/**
 * Hero picture of a page. Returns the inline style to put on the `.hero-photo` element
 * (it sets the --hero-img CSS variable) and `loading`, true until the picture is ready.
 */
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

// ---------------------------------------------------------------------------
// Teachers
// ---------------------------------------------------------------------------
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

/** Same ids as the static list, so the Home spotlight of the fallback matches the old design. */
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

/** The (up to 5) teachers of the Home spotlight, in the order set in the admin. */
export const spotlightOf = (teachers: Teacher[]): Teacher[] => {
  const picked = teachers.filter((t) => t.showOnHome).sort((a, b) => (a.homeOrder ?? 100) - (b.homeOrder ?? 100));
  return (picked.length ? picked : teachers).slice(0, 5);
};

// ---------------------------------------------------------------------------
// Website picture sections
// ---------------------------------------------------------------------------
export type MediaSection = 'proud_moments' | 'fields_main' | 'fields' | 'highlights' | 'milestones' | 'gallery';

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
  category: string;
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
  category?: string;
  /** false when no picture was uploaded: `image` is then the static default of the section. */
  hasOwnImage: boolean;
}

/** Shown when a section's entry has no uploaded picture (and as the "Django is down" pictures). */
export const SECTION_FALLBACK_IMAGE: Record<MediaSection, string> = {
  proud_moments: '/images/gallery/graduation-2.webp',
  highlights: '/images/gallery/graduation-1.webp',
  gallery: '/images/gallery/class.webp',
  milestones: '/images/gallery/graduation-1.webp',
  fields_main: '/images/gallery/class.webp',
  fields: '/images/gallery/class.webp',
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
  category: m.category || undefined,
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
  gallery: ACHIEVEMENT_CARDS.map((c) => ({
    id: c.id, image: c.image, hasOwnImage: true, title: c.title, caption: c.description, alt: c.title,
  })),
  fields_main: [
    { id: 'fm', image: SECTION_FALLBACK_IMAGE.fields_main, hasOwnImage: true, title: { en: '', fa: '' }, caption: { en: '', fa: '' }, alt: { en: '', fa: '' } },
  ],
  fields: (['English', 'Computer', 'German'] as const).map((k, i) => {
    const en = translations.en.home as Record<string, string>;
    const fa = translations.fa.home as Record<string, string>;
    return {
      id: `f-${k}`, image: '', hasOwnImage: false, category: k.toLowerCase(),
      title: { en: en[`lang${k}Title`], fa: fa[`lang${k}Title`] },
      caption: { en: en[`lang${k}Desc`], fa: fa[`lang${k}Desc`] },
      alt: { en: en[`lang${k}Title`], fa: fa[`lang${k}Title`] },
    } as MediaItem;
  }),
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
