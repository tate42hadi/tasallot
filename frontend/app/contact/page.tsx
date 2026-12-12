import ContactView from '@/app/_views/ContactView';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Contact and Location in Herat',
  description:
    'Contact Tasallot Educational Center in Herat, Jebraeel, Bahar Zendegi Square. Open Saturday to Thursday, 6:00 AM to 8:00 PM, with morning and evening classes.',
  path: '/contact',
});

export default function Page() {
  return <ContactView />;
}
