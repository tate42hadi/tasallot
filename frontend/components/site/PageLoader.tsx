'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

const MIN_VISIBLE_MS = 500;
const MAX_VISIBLE_MS = 4000;
const FADE_MS = 400;

export default function PageLoader() {
  const [phase, setPhase] = useState<'show' | 'hide' | 'gone'>('show');

  useEffect(() => {
    let finished = false;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const finish = () => {
      if (finished) return;
      finished = true;
      const wait = Math.max(0, MIN_VISIBLE_MS - performance.now());
      timers.push(setTimeout(() => setPhase('hide'), wait));
    };

    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish, { once: true });
    timers.push(setTimeout(finish, MAX_VISIBLE_MS));

    return () => {
      window.removeEventListener('load', finish);
      timers.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'hide') return;
    const id = setTimeout(() => setPhase('gone'), FADE_MS);
    return () => clearTimeout(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'gone') return;
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = previous;
    };
  }, [phase]);

  if (phase === 'gone') return null;

  return (
    <div className="page-loader" data-phase={phase} role="status" aria-live="polite">
      <span className="sr-only">Loading</span>
      <Image src="/images/logo.webp" alt="" aria-hidden="true" width={96} height={96} priority className="page-loader__logo" />
    </div>
  );
}
