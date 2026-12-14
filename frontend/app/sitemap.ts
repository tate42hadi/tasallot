import type { MetadataRoute } from 'next';
import { CLASSES } from '@/lib/api';
import { absoluteUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entry = (path: string, priority: number, changeFrequency: 'weekly' | 'monthly'): MetadataRoute.Sitemap[number] => ({
    url: absoluteUrl(path),
    lastModified: now,
    changeFrequency,
    priority,
  });

  return [
    entry('/', 1, 'weekly'),
    entry('/classes', 0.9, 'weekly'),
    ...['english', 'computer', 'german'].map((dept) => entry(`/classes/${dept}/available`, 0.9, 'weekly')),
    ...CLASSES.map((course) => entry(`/classes/${course.slug}/available`, 0.8, 'weekly')),
    entry('/about', 0.7, 'monthly'),
    entry('/achievements', 0.6, 'monthly'),
    entry('/best-students', 0.6, 'weekly'),
    entry('/contact', 0.7, 'monthly'),
  ];
}
