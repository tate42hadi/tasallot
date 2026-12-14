import { BestStudentsSkeleton, PageBody, PageSkeleton } from '@/components/site/Skeletons';

export default function Loading() {
  return (
    <PageSkeleton>
      <PageBody>
        <BestStudentsSkeleton label="" count={4} />
      </PageBody>
    </PageSkeleton>
  );
}
