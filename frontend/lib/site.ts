export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tasallot.com').replace(/\/+$/, '');
export const SITE_NAME = 'Tasallot Educational Center';
export const DEFAULT_OG_IMAGE = '/images/gallery/graduation-1.webp';
export const GOOGLE_SITE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || '';

export const absoluteUrl = (path = '/') => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
