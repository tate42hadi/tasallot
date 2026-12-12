import { PageBody, PageSkeleton, Skeleton } from '@/components/site/Skeletons';

export default function Loading() {
  return (
    <PageSkeleton>
      <PageBody>
        <div aria-hidden="true" className="grid gap-8 lg:grid-cols-2">
          <Skeleton className="h-[34rem] rounded-none" />
          <Skeleton className="h-[34rem] rounded-none" />
        </div>
      </PageBody>
    </PageSkeleton>
  );
}
