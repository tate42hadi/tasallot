'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

interface CountUpProps {
  end: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
  grouping?: boolean;
  locale?: 'en' | 'fa';
  decimals?: number;
}

export function CountUp({
  end,
  duration = 2000,
  suffix = '',
  prefix = '',
  className = '',
  grouping = true,
  locale = 'en',
  decimals = 0,
}: CountUpProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const valueRef = useRef(0);
  const [visible, setVisible] = useState(false);
  const [value, setValue] = useState(0);

  const fmt = useMemo(
    () =>
      new Intl.NumberFormat(locale === 'fa' ? 'fa-IR' : 'en-US', {
        useGrouping: grouping,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    [locale, grouping, decimals]
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;

    const inViewport = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      return r.bottom > 0 && r.top < vh && r.width + r.height > 0;
    };
    const check = () => {
      if (inViewport()) setVisible(true);
    };

    let io: IntersectionObserver | undefined;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) setVisible(true);
        },
        { threshold: 0 }
      );
      io.observe(el);
    } else {
      setVisible(true);
    }

    const t1 = setTimeout(check, 300);
    const t2 = setTimeout(check, 1200);
    window.addEventListener('load', check);
    window.addEventListener('pageshow', check);
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);

    return () => {
      io?.disconnect();
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('load', check);
      window.removeEventListener('pageshow', check);
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const from = valueRef.current;
    if (reduce || from === end) {
      valueRef.current = end;
      setValue(end);
      return;
    }
    const dur = from === 0 ? duration : Math.max(400, duration * 0.4);
    let raf = 0;
    let begin: number | null = null;

    const tick = (ts: number) => {
      if (begin === null) begin = ts;
      const p = Math.min((ts - begin) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const raw = from + (end - from) * eased;
      const next = p === 1 ? end : Number(raw.toFixed(decimals));
      valueRef.current = next;
      setValue(next);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, end, duration, decimals, reduce]);

  const finalText = `${prefix}${fmt.format(end)}${suffix}`;
  const currentText = `${prefix}${fmt.format(value)}${suffix}`;

  return (
    <span ref={ref} className={`relative inline-block tabular-nums ${className}`}>
      <span className="opacity-0">{finalText}</span>
      <span aria-hidden="true" className="absolute inset-y-0 start-0 whitespace-nowrap">
        {currentText}
      </span>
    </span>
  );
}
