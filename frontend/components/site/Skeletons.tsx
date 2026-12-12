'use client';

/**
 * Loading skeletons. Pure CSS (Tailwind `animate-pulse` + the `.skeleton` shimmer in globals.css): no JS animation.
 *
 * Every skeleton copies the box model of the real thing (same paddings, radii, image aspect ratio and grid
 * columns), so when the data arrives the page does not jump (zero layout shift).
 *
 * Colours: `bg-slate-200/80`. In this project the `slate` scale is theme-aware (the variables flip in dark
 * mode), so this one class is a soft slate block in light mode and a deep navy block in dark mode.
 */

import { rememberedCount } from '@/lib/cms';
import { useLang } from '@/lib/language-context';

const BLOCK = 'skeleton animate-pulse bg-slate-200/80';

export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`${BLOCK} ${className}`} />;
}

/** Wrapper that announces "loading" once to screen readers instead of every block. */
function Status({ label, className = '', children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Hero
// ---------------------------------------------------------------------------
/** Pulsing veil over a hero while its picture is being fetched (the text of the hero stays visible). */
export function HeroLoadingOverlay() {
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] animate-pulse bg-white/[0.06]" />;
}

// ---------------------------------------------------------------------------
// People cards (teachers, best students) - same shell as TeacherCard / BestStudentCard
// ---------------------------------------------------------------------------
export function PersonCardSkeleton({ pills = false }: { pills?: boolean }) {
  return (
    <div aria-hidden="true" className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-surface/70 p-3 shadow-sm sm:p-4">
      <Skeleton className="aspect-square w-full rounded-xl" />
      <div className="px-1 pb-1 pt-3 sm:pt-4">
        <Skeleton className="h-[22px] w-3/4 rounded sm:h-7" />
        {pills ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Skeleton className="h-[26px] w-24 rounded-full" />
            <Skeleton className="h-[26px] w-20 rounded-full" />
            <Skeleton className="h-[26px] w-16 rounded-full" />
          </div>
        ) : (
          <Skeleton className="mt-1 h-4 w-1/2 rounded sm:h-5" />
        )}
      </div>
    </div>
  );
}

/** Teachers grid (About page). `gridClassName` must be the same classes as the real grid. */
export function TeachersGridSkeleton({
  label,
  gridClassName = 'grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4',
}: {
  label: string;
  gridClassName?: string;
}) {
  const count = rememberedCount('teachers', 8);
  return (
    <Status label={label}>
      <div className={gridClassName}>
        {Array.from({ length: count }, (_, i) => (
          <PersonCardSkeleton key={i} />
        ))}
      </div>
    </Status>
  );
}

/** Best students: grid of cards (also used inside the swiper while loading). */
export function BestStudentsSkeleton({
  label,
  count = 4,
  gridClassName = 'grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4',
}: {
  label: string;
  count?: number;
  gridClassName?: string;
}) {
  return (
    <Status label={label}>
      <div className={gridClassName}>
        {Array.from({ length: count }, (_, i) => (
          <PersonCardSkeleton key={i} pills />
        ))}
      </div>
    </Status>
  );
}

/** Home page teacher spotlight: five round portraits, the middle one first on mobile (same grid as the real row). */
export function SpotlightSkeleton({ label }: { label: string }) {
  return (
    <Status label={label} className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-5 sm:gap-x-4 lg:gap-x-6">
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          aria-hidden="true"
          className={`flex flex-col items-center ${i === 2 ? 'order-first col-span-2 sm:order-none sm:col-span-1' : ''}`}
        >
          <Skeleton className="h-24 w-24 rounded-full border-4 border-azure/20 sm:h-32 sm:w-32" />
          <Skeleton className="mt-4 h-5 w-28 rounded" />
          <Skeleton className="mt-1 h-4 w-20 rounded sm:h-5" />
        </div>
      ))}
    </Status>
  );
}

// ---------------------------------------------------------------------------
// Classes
// ---------------------------------------------------------------------------
/** The cards of "Available Classes" on the Classes page. */
export function ClassCardSkeletons({ label, count = 3 }: { label: string; count?: number }) {
  return (
    <Status label={label} className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} aria-hidden="true" className="flex flex-col border border-slate-200 border-t-4 border-t-slate-200 bg-surface p-5 shadow-sm sm:p-6">
          <Skeleton className="h-[34px] w-24" />
          <Skeleton className="mt-4 h-8 w-2/3 rounded lg:h-8" />
          <div className="mt-5 flex-1 space-y-3 border-t border-tint-100 pt-4">
            <Skeleton className="h-5 w-3/5 rounded" />
            <Skeleton className="h-5 w-2/3 rounded" />
            <Skeleton className="h-5 w-1/2 rounded" />
          </div>
          <Skeleton className="mt-5 h-4 w-44 rounded" />
        </div>
      ))}
    </Status>
  );
}

/** The two tables (ongoing + incoming) of the department / course page. Table on md+, cards below. */
export function SessionTableSkeleton({ label }: { label: string }) {
  return (
    <Status label={label}>
      {[0, 1].map((section) => (
        <div key={section} aria-hidden="true" className="mb-12">
          <div className="mb-5 flex items-center gap-3">
            <Skeleton className="h-3 w-3 rounded-full" />
            <Skeleton className="h-7 w-40 rounded sm:h-8" />
            <Skeleton className="h-[26px] w-8" />
          </div>

          <div className="hidden overflow-hidden border border-tint-200 bg-surface shadow-sm md:block">
            <div className="flex items-center gap-4 border-b border-tint-200 bg-tint-50 px-4 py-3">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-4 flex-1 rounded" />
              ))}
            </div>
            <div className="divide-y divide-tint-100">
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex items-start gap-4 px-4 py-4">
                  <div className="w-[22%] space-y-2">
                    <Skeleton className="h-5 w-24 rounded" />
                    <Skeleton className="h-4 w-32 rounded" />
                  </div>
                  <Skeleton className="h-5 w-[18%] rounded" />
                  <Skeleton className="h-5 w-[8%] rounded" />
                  <Skeleton className="h-5 w-[10%] rounded" />
                  <Skeleton className="h-5 w-[12%] rounded" />
                  <Skeleton className="h-5 w-[10%] rounded" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 md:hidden">
            {[0, 1].map((card) => (
              <div key={card} className="border border-tint-200 border-t-4 border-t-slate-200 bg-surface p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <Skeleton className="h-7 w-28 rounded" />
                    <Skeleton className="h-4 w-36 rounded" />
                  </div>
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
                  <Skeleton className="col-span-2 h-10 rounded" />
                  <Skeleton className="h-10 rounded" />
                  <Skeleton className="h-10 rounded" />
                  <Skeleton className="h-10 rounded" />
                  <Skeleton className="h-10 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </Status>
  );
}

// ---------------------------------------------------------------------------
// Picture sections
// ---------------------------------------------------------------------------
/** A slider slide (Moments That Make Us Proud / Highlights From Our Center). `className` = same sizing as the slide. */
export function SliderSkeleton({ label, className = 'aspect-[16/10] w-full' }: { label: string; className?: string }) {
  return (
    <Status label={label}>
      <Skeleton className={`rounded-2xl ${className}`} />
    </Status>
  );
}

/** Gallery "Moments We Are Proud Of": the same bento grid + `.ach-card` tiles (4:3) as the real gallery. */
const BENTO: Record<number, string> = { 0: 'lg:col-span-2 lg:row-span-2', 4: 'lg:col-span-2' };
export function GallerySkeleton({ label }: { label: string }) {
  const count = rememberedCount('gallery', 6);
  return (
    <Status label={label}>
      <ul aria-hidden="true" className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:auto-rows-[16rem] lg:grid-cols-3">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className={`ach-card ${BENTO[i] ?? ''}`}>
            <Skeleton className="absolute inset-0 rounded-none" />
          </li>
        ))}
      </ul>
    </Status>
  );
}

/** Milestones timeline: the same `.ach-tl-*` markup as the real one (picture 4:3 + year + text). */
export function TimelineSkeleton({ label }: { label: string }) {
  const count = rememberedCount('milestones', 4);
  return (
    <Status label={label}>
      <ol aria-hidden="true" className="ach-timeline">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className={`ach-tl-item ${i % 2 === 0 ? 'ach-tl-item--media-start' : 'ach-tl-item--media-end'}`}>
            <figure className="ach-tl-media">
              <Skeleton className="absolute inset-0 rounded-none" />
            </figure>
            <span className="ach-tl-marker" />
            <div className="ach-tl-body">
              <Skeleton className="h-[33px] w-24 rounded" />
              <Skeleton className="mt-3 h-4 w-full rounded" />
              <Skeleton className="mt-2 h-4 w-11/12 rounded" />
              <Skeleton className="mt-2 h-4 w-2/3 rounded" />
            </div>
          </li>
        ))}
      </ol>
    </Status>
  );
}

/** "Our Fields of Activity" cards (3 columns on desktop). */
export function FieldsSkeleton({ label }: { label: string }) {
  return (
    <Status label={label} className="grid gap-5 md:grid-cols-3 lg:gap-8">
      {[0, 1, 2].map((i) => (
        <div key={i} aria-hidden="true" className="rounded-2xl border border-slate-200 bg-surface/70 p-6 sm:p-8">
          <Skeleton className="h-12 w-12 rounded-xl" />
          <Skeleton className="mt-6 h-8 w-2/3 rounded" />
          <Skeleton className="mt-4 h-4 w-full rounded" />
          <Skeleton className="mt-2 h-4 w-5/6 rounded" />
          <Skeleton className="mt-2 h-4 w-2/3 rounded" />
        </div>
      ))}
    </Status>
  );
}

/**
 * Whole-page skeleton for the App Router `loading.tsx` files: a hero band with the same paddings as `PageHero`
 * (or the full-height Home hero) followed by the page-specific skeletons passed as children.
 */
export function PageSkeleton({ children, home = false }: { children: React.ReactNode; home?: boolean }) {
  const { t } = useLang();
  return (
    <div role="status" aria-busy="true" aria-live="polite" className="min-h-screen bg-slate-50">
      <span className="sr-only">{t.achievements.loading}</span>
      <div
        aria-hidden="true"
        className={`hero-photo hero-dark relative border-b border-tint-200 ${
          home ? 'flex min-h-[90vh] items-center' : 'py-14 sm:py-20 lg:py-28'
        }`}
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-20">
          <Skeleton className="h-px w-16 bg-toxic-500/60" />
          <Skeleton className="mt-6 h-11 w-3/4 max-w-xl rounded sm:h-[60px] lg:h-[72px]" />
          <Skeleton className="mt-5 h-5 w-full max-w-2xl rounded sm:h-7" />
          {home && <Skeleton className="mt-8 h-12 w-48 rounded-full" />}
        </div>
      </div>
      {children}
    </div>
  );
}

/** Standard page body wrapper used by the loading files. */
export function PageBody({ children, narrow = false }: { children: React.ReactNode; narrow?: boolean }) {
  return (
    <div className={`mx-auto px-4 py-12 sm:px-6 sm:py-16 lg:px-20 lg:py-24 ${narrow ? 'max-w-6xl' : 'max-w-7xl'}`}>{children}</div>
  );
}
