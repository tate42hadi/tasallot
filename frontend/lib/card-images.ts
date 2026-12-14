/**
 * Card background pictures: public/images/cards/<slug>.webp (the file name is the course slug).
 * To add one, drop a .webp in that folder and add a line below. `position` is the CSS object-position used
 * when the card is a different shape than the picture (the American English File cover keeps its title).
 */
export interface CardImage {
  src: string;
  position?: string;
}

const dir = '/images/cards/';

const CARD_IMAGES: Record<string, CardImage> = {
  'american-english-file-system': { src: `${dir}american-english-file-system.webp`, position: 'center top' },
  speaking: { src: `${dir}speaking.webp` },
  'toefl-prep': { src: `${dir}toefl-prep.webp` },
  duolingo: { src: `${dir}duolingo.webp` },
  'python-programming': { src: `${dir}python-programming.webp` },
  'web-development': { src: `${dir}web-development.webp` },
  quickbooks: { src: `${dir}quickbooks.webp` },
  icdl: { src: `${dir}icdl.webp` },
};

export const getCardImage = (slug: string | undefined | null): CardImage | null =>
  (slug && CARD_IMAGES[slug]) || null;

/** Home page "Our Fields of Activity": the picture behind each department card (key = field category). */
export const FIELD_CARD_IMAGES: Record<string, string> = {
  english: 'american-english-file-system',
  computer: 'icdl',
  // german: 'your-german-picture',   <- add public/images/cards/<name>.webp, register it above and uncomment
};
