'use client';

import { useLang } from '@/lib/language-context';
import PageHero from '@/components/site/PageHero';
import BestStudents from '@/components/site/BestStudents';

/** /best-students: same hero, spacing and card styling as the Achievements page, with live data from Django. */
export default function BestStudentsView() {
  const { t } = useLang();
  const b = t.bestStudents;

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHero page="achievements" title={b.title} subtitle={b.subtitle} eyebrow={t.home.est} />
      <BestStudents showHeading={false} />
    </div>
  );
}
