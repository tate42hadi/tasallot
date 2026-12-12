import { PageBody, PageSkeleton, SliderSkeleton, TimelineSkeleton } from '@/components/site/Skeletons';

export default function Loading() {
  return (
    <PageSkeleton>
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 sm:pt-16 lg:px-20 lg:pt-20">
        <SliderSkeleton label="" className="h-[18rem] w-full sm:h-[24rem] md:h-[30rem] lg:h-[36rem]" />
      </div>
      <PageBody narrow>
        <TimelineSkeleton label="" />
      </PageBody>
    </PageSkeleton>
  );
}
