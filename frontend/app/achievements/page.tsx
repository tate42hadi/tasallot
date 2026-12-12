import AchievementsView from '@/app/_views/AchievementsView';
import { buildMetadata } from '@/lib/seo';

export const metadata = buildMetadata({
  title: 'Achievements and Graduations',
  description:
    'Milestones, graduation days and achievements of Tasallot Educational Center in Herat since it opened in 2018.',
  path: '/achievements',
});

export default function Page() {
  return <AchievementsView />;
}
