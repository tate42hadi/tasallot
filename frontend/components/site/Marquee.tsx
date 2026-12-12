'use client';

interface MarqueeProps {
  items: string[];
  reverse?: boolean;
  speed?: 'slow' | 'normal' | 'fast';
  className?: string;
  separator?: string;
}

const SPEED_MAP = {
  slow: '60s',
  normal: '30s',
  fast: '15s',
};

export function Marquee({
  items,
  reverse = false,
  speed = 'normal',
  className = '',
  separator = '✦',
}: MarqueeProps) {
  const doubled = [...items, ...items, ...items, ...items];
  const duration = SPEED_MAP[speed];

  return (
    <div className={`relative w-full overflow-hidden ${className}`}>
      <div
        className="flex whitespace-nowrap motion-reduce:!animate-none"
        style={{
          animation: `${reverse ? 'marquee-reverse' : 'marquee'} ${duration} linear infinite`,
        }}
      >
        {doubled.map((item, i) => (
          <span key={i} className="flex items-center">
            <span className="px-6">{item}</span>
            <span className="text-white/70">{separator}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
