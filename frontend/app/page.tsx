import HomeView from '@/app/_views/HomeView';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'TASALLOT Educational Center in Herat | English, German & Computer Courses',
  description:
    'Tasallot Educational Center in Herat teaches English, German, computer skills, programming, web development and accounting with experienced teachers and practical, standard study programs.',
  path: '/',
  absoluteTitle: true,
});

export default function Page() {
  return <HomeView />;
}
