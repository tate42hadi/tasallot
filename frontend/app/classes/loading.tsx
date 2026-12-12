import { ClassCardSkeletons, PageBody, PageSkeleton, Skeleton } from '@/components/site/Skeletons';

/** Classes page: hero, one department's cards and the Available Classes cards. */
export default function Loading() {
  return (
    <PageSkeleton>
      <PageBody>
        <div aria-hidden="true" className="mb-8 flex items-center gap-4">
          <Skeleton className="h-7 w-7 rounded" />
          <Skeleton className="h-8 w-56 rounded" />
        </div>
        <ClassCardSkeletons label="" count={6} />
      </PageBody>
    </PageSkeleton>
  );
}
