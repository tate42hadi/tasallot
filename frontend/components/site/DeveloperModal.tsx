'use client';

import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { ExternalLink, X } from 'lucide-react';
import { useLang } from '@/lib/language-context';
import type { Developer } from '@/lib/developers';

interface DeveloperModalProps {
  developer: Developer | null;
  onClose: () => void;
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function DeveloperModal({ developer, onClose }: DeveloperModalProps) {
  const { t, lang } = useLang();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!developer) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [developer, onClose]);

  if (!developer || typeof document === 'undefined') return null;

  const isFa = lang === 'fa';
  const name = isFa ? developer.full_nameFa : developer.full_name;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        dir={isFa ? 'rtl' : 'ltr'}
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto border border-tint-200 border-t-4 border-t-toxic-500 bg-surface p-6 text-center shadow-2xl animate-in zoom-in-95 fade-in duration-200 sm:p-8"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t.developers.close}
          className="absolute end-3 top-3 inline-flex h-9 w-9 items-center justify-center text-slate-600 transition-colors hover:text-toxic-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-toxic-500"
        >
          <X size={20} aria-hidden="true" />
        </button>

        <div className="relative mx-auto h-28 w-28 overflow-hidden rounded-full bg-tint-100 ring-2 ring-toxic-500/50">
          <Image
            src={developer.thumb}
            alt={`${t.developers.photoOf} ${name}`}
            fill
            sizes="112px"
            className="object-cover object-top"
          />
        </div>

        <h2 id={titleId} className="mt-5 font-display text-2xl font-bold text-slate-900">
          {name}
        </h2>
        <p className="mt-1 font-mono text-xs uppercase tracking-widest text-toxic-500">
          {isFa ? developer.roleFa : developer.role}
        </p>
        <p id={descId} className="mt-4 font-body text-sm leading-relaxed text-slate-600">
          {isFa ? developer.descriptionFa : developer.description}
        </p>

        <a
          href={developer.portfolio}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-2 bg-toxic-500 px-6 py-3 font-mono text-xs font-medium uppercase tracking-widest text-white transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-toxic-500 focus-visible:ring-offset-2"
        >
          {t.developers.portfolio}
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>
    </div>,
    document.body
  );
}
