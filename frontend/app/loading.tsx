import { PageSkeleton, PageBody, Skeleton, SpotlightSkeleton } from '@/components/site/Skeletons';

/** Home page while its JavaScript loads: hero + stats + teacher spotlight. */
export default function Loading() {
  return (
    <PageSkeleton home>
      <div aria-hidden="true" className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-16 sm:gap-6 sm:px-6 lg:grid-cols-4 lg:px-20 lg:py-20">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-40 rounded-2xl" />
        ))}
      </div>
      <PageBody narrow>
        <SpotlightSkeleton label="" />
      </PageBody>
    </PageSkeleton>
  );
}
