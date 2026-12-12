import type { Metadata } from 'next';
import { DEFAULT_OG_IMAGE, SITE_NAME, absoluteUrl } from '@/lib/site';
import { SOCIAL_LINKS, isPlaceholderLink } from '@/lib/social';

interface PageMeta {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  image?: string;
}

export function buildMetadata({ title, description, path, absoluteTitle = false, image = DEFAULT_OG_IMAGE }: PageMeta): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | TASALLOT`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: 'en_US',
      alternateLocale: ['fa_IR'],
      type: 'website',
      images: [{ url: image, alt: SITE_NAME }],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image],
    },
  };
}

export function organizationSchema() {
  const sameAs = SOCIAL_LINKS.filter((link) => !isPlaceholderLink(link.href)).map((link) => link.href);
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': absoluteUrl('/#organization'),
    name: 'Tasallot Educational Center',
    alternateName: ['Tasallot', 'مرکز آموزشی تسلط'],
    url: absoluteUrl('/'),
    logo: absoluteUrl('/images/logo.webp'),
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    description:
      'Tasallot Educational Center offers quality, practical courses in English, German, computer science, programming, website design and development, and accounting.',
    foundingDate: '2018',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Jebraeel, Bahar Zendegi Square',
      addressLocality: 'Herat',
      addressCountry: 'AF',
    },
    areaServed: { '@type': 'City', name: 'Herat' },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
        opens: '06:00',
        closes: '20:00',
      },
    ],
    knowsLanguage: ['en', 'fa', 'de'],
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': absoluteUrl('/#website'),
    url: absoluteUrl('/'),
    name: SITE_NAME,
    inLanguage: ['en', 'fa'],
    publisher: { '@id': absoluteUrl('/#organization') },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function courseSchema(course: { name: string; description: string; path: string; instructor?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.name,
    description: course.description,
    url: absoluteUrl(course.path),
    provider: { '@type': 'EducationalOrganization', name: SITE_NAME, url: absoluteUrl('/') },
    ...(course.instructor ? { instructor: { '@type': 'Person', name: course.instructor } } : {}),
  };
}
