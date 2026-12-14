export type SocialId = 'instagram' | 'facebook' | 'whatsapp' | 'telegram';

export interface SocialLink {
  id: SocialId;
  label: string;
  labelFa: string;
  href: string;
}

export const SOCIAL_LINKS: SocialLink[] = [
  { id: 'instagram', label: 'Instagram', labelFa: 'اینستاگرام', href: 'https://www.instagram.com/tasallotlc' },
  { id: 'facebook', label: 'Facebook', labelFa: 'فیس‌بوک', href: 'https://www.facebook.com/share/1Cdixtg2EC/' },
  { id: 'whatsapp', label: 'WhatsApp', labelFa: 'واتساپ', href: 'https://wa.me/0780987020' },
  { id: 'telegram', label: 'Telegram', labelFa: 'تلگرام', href: 'https://t.me/Tasallot_Learning_Center' },
];         

export const isPlaceholderLink = (href: string) => href.includes('REPLACE_ME');
