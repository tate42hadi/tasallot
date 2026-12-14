import BestStudentsView from '@/app/_views/BestStudentsView';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Best Students',
  description:
    'Meet the top performing students of Tasallot Educational Center in Herat across the English, Computer and German departments.',
  path: '/best-students',
});

export default function Page() {
  return <BestStudentsView />;
}
