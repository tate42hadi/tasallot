import { PageBody, PageSkeleton, SessionTableSkeleton, Skeleton } from '@/components/site/Skeletons';

/** Department / course "Available Classes" page: header, gender filter and the tables. */
export default function Loading() {
  return (
    <PageSkeleton>
      <PageBody>
        <Skeleton className="mb-10 h-[46px] w-72 max-w-full" />
        <SessionTableSkeleton label="" />
      </PageBody>
    </PageSkeleton>
  );
}
