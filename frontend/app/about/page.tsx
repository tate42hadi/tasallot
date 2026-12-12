import AboutView from '@/app/_views/AboutView';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'About Tasallot Educational Center',
  description:
    'Learn about Tasallot Educational Center in Herat: our story since 2018, our mission, our experienced teachers and the developers behind this website.',
  path: '/about',
});

export default function Page() {
  return <AboutView />;
}
