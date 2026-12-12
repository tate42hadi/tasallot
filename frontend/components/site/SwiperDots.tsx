'use client';

/**
 * SwiperDots — the one pagination indicator used by every slider on the site.
 * Always centered, evenly spaced, and readable in light and dark mode:
 *  - tone="overlay": for sliders drawn over a photo (white dots)
 *  - tone="surface": for sliders on a page background (dots follow the theme text colour)
 * The active slide is a longer orange pill; every dot is a real button (min. 24px tap target).
 */

interface SwiperDotsProps {
  count: number;
  index: number;
  onSelect: (index: number) => void;
  label: (n: number) => string;
  tone?: 'overlay' | 'surface';
  className?: string;
}

export default function SwiperDots({ count, index, onSelect, label, tone = 'surface', className = '' }: SwiperDotsProps) {
  if (count < 2) return null;
  const base = tone === 'overlay' ? 'bg-white opacity-50 hover:opacity-90' : 'bg-current opacity-30 hover:opacity-60';

  return (
    <div className={`flex items-center justify-center ${tone === 'overlay' ? 'text-white' : 'text-slate-900'} ${className}`}>
      {Array.from({ length: count }, (_, i) => {
        const active = i === index;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(i)}
            aria-label={label(i + 1)}
            aria-current={active ? 'true' : undefined}
            className="group flex h-6 min-w-6 items-center justify-center px-1 focus-visible:outline-none"
          >
            <span
              className={`block h-2.5 rounded-full transition-all duration-300 group-focus-visible:ring-2 group-focus-visible:ring-toxic-500 group-focus-visible:ring-offset-2 ${
                active ? 'w-7 bg-toxic-500 opacity-100' : `w-2.5 ${base}`
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
