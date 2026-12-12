import { PageBody, PageSkeleton, TeachersGridSkeleton } from '@/components/site/Skeletons';

export default function Loading() {
  return (
    <PageSkeleton>
      <PageBody>
        <TeachersGridSkeleton label="" gridClassName="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-3 lg:grid-cols-4" />
      </PageBody>
    </PageSkeleton>
  );
}
