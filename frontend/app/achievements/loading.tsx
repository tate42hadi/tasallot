import { PageBody, PageSkeleton, ZigZagSkeleton } from '@/components/site/Skeletons';

export default function Loading() {
  return (
    <PageSkeleton>
      <PageBody>
        <ZigZagSkeleton label="" />
      </PageBody>
    </PageSkeleton>
  );
}
