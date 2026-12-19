'use client';

import Image from 'next/image';
import { useLang } from '@/lib/language-context';
import { pickLang, useSiteMedia } from '@/lib/cms';
import { Reveal } from '@/components/site/Reveal';
import { ZigZagSkeleton } from '@/components/site/Skeletons';

const pad = (n: number) => String(n).padStart(2, '0');

export default function HighlightsZigZag({ priority = false }: { priority?: boolean }) {
  const { t, lang } = useLang();
  const { items, loading } = useSiteMedia('highlights');
  const rtl = lang === 'fa';

  if (loading) return <ZigZagSkeleton label={t.achievements.loading} />;
  if (items.length === 0) return null;

  return (
    <ol dir="ltr" className="space-y-12 sm:space-y-16 lg:space-y-24">
      {items.map((item, i) => {
        const imageOnRight = i % 2 === 0;
        const title = pickLang(item.title, lang);
        return (
          <li key={item.id} className="grid items-center gap-6 md:grid-cols-2 md:gap-10 lg:gap-16">
            <Reveal
              from={imageOnRight ? 'right' : 'left'}
              className={`md:row-start-1 ${imageOnRight ? 'md:col-start-2' : 'md:col-start-1'}`}
            >
              <figure className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-tint-200 bg-tint-100 shadow-md">
                <Image
                  src={item.image}
                  alt={pickLang(item.alt, lang)}
                  fill
                  priority={priority && i === 0}
                  sizes="(min-width: 1024px) 560px, (min-width: 768px) 45vw, 92vw"
                  className="object-cover"
                />
              </figure>
            </Reveal>
            <Reveal
              from={imageOnRight ? 'left' : 'right'}
              delay={0.08}
              dir={rtl ? 'rtl' : 'ltr'}
              className={`md:row-start-1 ${imageOnRight ? 'md:col-start-1' : 'md:col-start-2'}`}
            >
              <p className="font-mono text-xs tracking-[0.3em] text-toxic-500">{pad(i + 1)}</p>
              {title && (
                <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h3>
              )}
              <p className="mt-4 font-body text-base leading-relaxed text-slate-700 sm:text-lg">{pickLang(item.caption, lang)}</p>
            </Reveal>
          </li>
        );
      })}
    </ol>
  );
}
