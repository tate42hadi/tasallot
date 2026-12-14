'use client';

/**
 * Floating "Rate Us" chat button + popover, rendered on every page (see app/layout.tsx).
 *
 *  - Visitors (guests and logged-in users): pick 1-5 stars, write a message (name optional) and send it.
 *  - Superusers: the button shows a red badge with the number of unread messages, and the popover becomes the
 *    feedback inbox (sender, time, Google Play style stars). Opening it marks the messages as read.
 *
 * Django: POST /api/feedback/ (public), GET /api/feedback/ and PATCH /api/feedback/mark-read/ (superuser only).
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Inbox, Loader2, MessageCircle, RefreshCw, Send, Star, X } from 'lucide-react';
import { useAuth } from '@/components/site/AuthProvider';
import { useLang } from '@/lib/language-context';
import { FeedbackApiError, getFeedback, markFeedbackRead, postFeedback, type FeedbackItem } from '@/lib/api';

const ORANGE = '#FF5500';
const POLL_MS = 45_000;
const EASE = [0.22, 1, 0.36, 1] as const;

type SendState = 'idle' | 'sending' | 'sent';
type InboxState = 'idle' | 'loading' | 'ready' | 'error';

/** One row of five stars. Filled stars are orange, empty ones are a soft grey that works in light and dark mode. */
function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          strokeWidth={1.8}
          className={n <= value ? 'fill-[#FF5500] text-[#FF5500]' : 'fill-transparent text-slate-500/40'}
        />
      ))}
    </span>
  );
}

export default function FeedbackWidget() {
  const { t, lang } = useLang();
  const f = t.feedback;
  const { user, token, ready } = useAuth();
  const reduce = useReducedMotion();
  const rtl = lang === 'fa';
  const isAdmin = ready && !!user?.is_superuser && !!token;

  const [open, setOpen] = useState(false);
  const openRef = useRef(open);
  openRef.current = open;

  // ---- visitor form -------------------------------------------------------------------------------------------
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot: real people never see or fill this
  const [sendState, setSendState] = useState<SendState>('idle');
  const [formError, setFormError] = useState('');

  // ---- admin inbox --------------------------------------------------------------------------------------------
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [inboxState, setInboxState] = useState<InboxState>('idle');
  const [fresh, setFresh] = useState<number[]>([]); // messages that were unread when the inbox was opened

  const shownRating = hover || rating;

  const loadInbox = useCallback(
    async (opts: { silent?: boolean; markRead?: boolean } = {}) => {
      if (!token) return;
      if (!opts.silent) setInboxState((s) => (s === 'ready' ? s : 'loading'));
      try {
        const data = await getFeedback(token);
        setItems(data.results);
        setUnread(data.unread_count);
        setInboxState('ready');
        if (opts.markRead) {
          const ids = data.results.filter((item) => !item.is_read).map((item) => item.id);
          if (ids.length > 0) {
            setFresh((prev) => prev.concat(ids.filter((id) => prev.indexOf(id) === -1)));
            const result = await markFeedbackRead(token, ids);
            setUnread(result.unread_count);
          }
        }
      } catch {
        if (!opts.silent) setInboxState('error');
      }
    },
    [token]
  );

  // Superuser: keep the badge fresh (when the tab is visible, on focus, and every 45 seconds).
  useEffect(() => {
    if (!isAdmin) {
      setItems([]);
      setUnread(0);
      setInboxState('idle');
      return;
    }
    const refresh = () => {
      if (document.visibilityState === 'visible') loadInbox({ silent: true, markRead: openRef.current });
    };
    loadInbox({ silent: true });
    const timer = setInterval(refresh, POLL_MS);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [isAdmin, loadInbox]);

  // Opening the inbox loads everything and marks the new messages as read.
  useEffect(() => {
    if (open && isAdmin) loadInbox({ markRead: true });
    if (!open) setFresh([]);
  }, [open, isAdmin, loadInbox]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sendState === 'sending') return;
    if (rating < 1) return setFormError(f.needRating);
    if (message.trim().length < 2) return setFormError(f.needMessage);

    setFormError('');
    setSendState('sending');
    try {
      await postFeedback(
        { rating, message: message.trim(), name: user ? undefined : name.trim() || undefined, website },
        token ?? undefined
      );
      setSendState('sent');
      setRating(0);
      setHover(0);
      setMessage('');
      setName('');
    } catch (err) {
      setSendState('idle');
      const status = err instanceof FeedbackApiError ? err.status : -1;
      setFormError(status === 0 ? f.errorNetwork : status === 429 ? f.errorLimit : f.errorGeneric);
    }
  };

  const average = useMemo(
    () => (items.length ? items.reduce((sum, item) => sum + item.rating, 0) / items.length : 0),
    [items]
  );
  const number = useMemo(
    () => new Intl.NumberFormat(rtl ? 'fa' : 'en', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    [rtl]
  );
  const integer = useMemo(() => new Intl.NumberFormat(rtl ? 'fa' : 'en', { useGrouping: false }), [rtl]);
  const when = useMemo(
    () =>
      new Intl.DateTimeFormat(rtl ? 'fa-IR-u-ca-gregory' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }),
    [rtl]
  );

  const badge = unread > 99 ? '99+' : integer.format(unread);
  const buttonLabel = isAdmin && unread > 0 ? `${f.open}: ${integer.format(unread)} ${f.unreadSuffix}` : f.open;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label={isAdmin ? f.adminTitle : f.title}
            dir={rtl ? 'rtl' : 'ltr'}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.94 }}
            transition={{ duration: 0.3, ease: EASE }}
            style={{ transformOrigin: 'bottom right' }}
            className="fixed bottom-24 right-4 z-50 flex max-h-[min(34rem,calc(100dvh_-_var(--nav-h)_-_7rem))] w-[calc(100vw_-_2rem)] max-w-[22rem] flex-col overflow-hidden rounded-2xl border border-tint-200 bg-surface shadow-2xl sm:right-6"
          >
            {/* header */}
            <header className="flex items-start justify-between gap-3 bg-toxic-500 px-5 py-4 text-white">
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold leading-tight">{isAdmin ? f.adminTitle : f.title}</h2>
                <p className="mt-0.5 font-body text-xs text-white/85">{isAdmin ? f.adminSubtitle : f.subtitle}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => loadInbox({ markRead: true })}
                    aria-label={f.refresh}
                    className="grid h-8 w-8 cursor-pointer place-items-center rounded-full transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <RefreshCw size={16} aria-hidden="true" className={inboxState === 'loading' ? 'animate-spin' : ''} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={f.close}
                  className="grid h-8 w-8 cursor-pointer place-items-center rounded-full transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </header>

            {isAdmin ? (
              /* ------------------------------------------------ admin inbox ------------------------------------ */
              <div className="flex min-h-0 flex-1 flex-col">
                {inboxState === 'ready' && items.length > 0 && (
                  <div className="flex items-center gap-3 border-b border-tint-200 px-5 py-3">
                    <span className="font-display text-3xl font-bold text-slate-900">{number.format(average)}</span>
                    <div>
                      <Stars value={Math.round(average)} size={15} />
                      <p className="mt-0.5 font-mono text-[11px] uppercase tracking-widest text-slate-500">
                        {integer.format(items.length)} {f.reviews}
                      </p>
                    </div>
                  </div>
                )}

                <div className="min-h-0 flex-1 overflow-y-auto" aria-live="polite">
                  {inboxState === 'loading' && (
                    <p className="flex items-center justify-center gap-2 px-5 py-10 font-body text-sm text-slate-600">
                      <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                      {f.loading}
                    </p>
                  )}

                  {inboxState === 'error' && (
                    <div role="alert" className="px-5 py-10 text-center">
                      <p className="font-body text-sm text-slate-600">{f.loadError}</p>
                      <button
                        type="button"
                        onClick={() => loadInbox({ markRead: true })}
                        className="mt-3 cursor-pointer rounded-full bg-toxic-500 px-4 py-1.5 font-body text-sm font-semibold text-white transition-opacity hover:opacity-90"
                      >
                        {f.retry}
                      </button>
                    </div>
                  )}

                  {inboxState === 'ready' && items.length === 0 && (
                    <div className="flex flex-col items-center px-5 py-12 text-center">
                      <Inbox size={30} className="text-slate-500/60" aria-hidden="true" />
                      <p className="mt-3 font-body text-sm text-slate-600">{f.empty}</p>
                    </div>
                  )}

                  {inboxState === 'ready' && items.length > 0 && (
                    <ul className="divide-y divide-tint-100">
                      {items.map((item, i) => {
                        const sender = item.sender || f.guest;
                        const isFresh = fresh.indexOf(item.id) !== -1;
                        return (
                          <motion.li
                            key={item.id}
                            initial={reduce ? false : { opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: Math.min(i, 8) * 0.04, ease: EASE }}
                            className={`px-5 py-4 ${isFresh ? 'bg-toxic-500/5' : ''}`}
                          >
                            <div className="flex items-start gap-3">
                              <span
                                aria-hidden="true"
                                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-tint-100 font-display text-sm font-bold uppercase text-slate-700"
                              >
                                {Array.from(sender)[0]}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="truncate font-body text-sm font-semibold text-slate-900">{sender}</p>
                                  {isFresh && (
                                    <span className="shrink-0 rounded-full bg-toxic-500 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-white">
                                      {f.newLabel}
                                    </span>
                                  )}
                                </div>
                                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                  <Stars value={item.rating} />
                                  <span className="font-body text-xs font-bold text-slate-900">
                                    {number.format(item.rating)}
                                  </span>
                                  <time dateTime={item.created_at} className="font-body text-xs text-slate-500">
                                    {when.format(new Date(item.created_at))}
                                  </time>
                                </div>
                                <p className="mt-2 whitespace-pre-wrap break-words font-body text-sm text-slate-700">
                                  {item.message}
                                </p>
                              </div>
                            </div>
                          </motion.li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            ) : sendState === 'sent' ? (
              /* ------------------------------------------------ thank you -------------------------------------- */
              <div role="status" className="flex flex-col items-center px-6 py-10 text-center">
                <motion.span
                  initial={reduce ? false : { scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                  className="grid h-16 w-16 place-items-center rounded-full bg-toxic-500/10 text-toxic-500"
                >
                  <CheckCircle2 size={34} aria-hidden="true" />
                </motion.span>
                <p className="mt-4 font-display text-xl font-bold text-slate-900">{f.thanksTitle}</p>
                <p className="mt-1 font-body text-sm text-slate-600">{f.thanksText}</p>
                <button
                  type="button"
                  onClick={() => setSendState('idle')}
                  className="mt-5 cursor-pointer rounded-full border border-tint-200 px-4 py-2 font-body text-sm font-semibold text-slate-700 transition-colors hover:border-toxic-500 hover:text-toxic-500"
                >
                  {f.sendAnother}
                </button>
              </div>
            ) : (
              /* ------------------------------------------------ visitor form ----------------------------------- */
              <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-5">
                <fieldset>
                  <legend className="font-mono text-xs uppercase tracking-widest text-slate-500">{f.rateLabel}</legend>
                  <div
                    role="group"
                    aria-label={f.rateLabel}
                    className="mt-2 flex items-center gap-1"
                    onMouseLeave={() => setHover(0)}
                  >
                    {[1, 2, 3, 4, 5].map((n) => {
                      const active = n <= shownRating;
                      return (
                        <motion.button
                          key={n}
                          type="button"
                          aria-pressed={rating === n}
                          aria-label={`${integer.format(n)} ${f.starLabel}`}
                          onClick={() => {
                            setRating(n);
                            setFormError('');
                          }}
                          onMouseEnter={() => setHover(n)}
                          onFocus={() => setHover(n)}
                          onBlur={() => setHover(0)}
                          whileHover={reduce ? undefined : { scale: 1.25, rotate: -8 }}
                          whileTap={reduce ? undefined : { scale: 0.88 }}
                          animate={reduce ? undefined : { scale: rating === n ? [1, 1.35, 1] : 1 }}
                          transition={{ duration: 0.35, ease: 'easeOut' }}
                          className="cursor-pointer rounded-md p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5500]"
                        >
                          <Star
                            size={30}
                            strokeWidth={1.7}
                            className={`transition-colors duration-200 ${
                              active ? 'fill-[#FF5500] text-[#FF5500]' : 'fill-transparent text-slate-500/40'
                            }`}
                            style={active ? { filter: `drop-shadow(0 2px 6px ${ORANGE}55)` } : undefined}
                          />
                        </motion.button>
                      );
                    })}
                    <span
                      aria-live="polite"
                      className="ms-2 min-w-[4.5rem] font-body text-sm font-semibold"
                      style={{ color: ORANGE }}
                    >
                      {shownRating > 0 ? f.ratingWords[shownRating - 1] : ''}
                    </span>
                  </div>
                </fieldset>

                {user ? (
                  <p className="font-body text-xs text-slate-500">
                    {f.sendingAs} <span className="font-semibold text-slate-700">{user.username}</span>
                  </p>
                ) : (
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={100}
                    autoComplete="name"
                    placeholder={f.namePlaceholder}
                    aria-label={f.namePlaceholder}
                    className="w-full rounded-xl border border-tint-200 bg-tint-50 px-4 py-2.5 font-body text-sm text-slate-900 placeholder:text-slate-500 focus:border-toxic-500 focus:outline-none focus:ring-2 focus:ring-toxic-500/30"
                  />
                )}

                <textarea
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    setFormError('');
                  }}
                  maxLength={1000}
                  rows={4}
                  placeholder={f.messagePlaceholder}
                  aria-label={f.messagePlaceholder}
                  className="w-full resize-none rounded-xl border border-tint-200 bg-tint-50 px-4 py-3 font-body text-sm text-slate-900 placeholder:text-slate-500 focus:border-toxic-500 focus:outline-none focus:ring-2 focus:ring-toxic-500/30"
                />

                {/* honeypot */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="absolute -left-[9999px] h-0 w-0 opacity-0"
                />

                <div aria-live="polite" className="min-h-[1.25rem]">
                  {formError && (
                    <p role="alert" className="font-body text-xs font-medium text-red-600">
                      {formError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={sendState === 'sending'}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-toxic-500 px-5 py-2.5 font-body text-sm font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-toxic-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                >
                  {sendState === 'sending' ? (
                    <>
                      <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                      {f.sending}
                    </>
                  ) : (
                    <>
                      <Send size={16} aria-hidden="true" className="rtl:-scale-x-100" />
                      {f.send}
                    </>
                  )}
                </button>
              </form>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* floating action button */}
      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={buttonLabel}
        aria-expanded={open}
        whileHover={reduce ? undefined : { scale: 1.08 }}
        whileTap={reduce ? undefined : { scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 380, damping: 18 }}
        className="fixed bottom-6 right-6 z-50 grid h-14 w-14 cursor-pointer place-items-center rounded-full bg-toxic-500 text-white shadow-lg shadow-black/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-toxic-500 focus-visible:ring-offset-2"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={open ? 'close' : 'chat'}
            initial={reduce ? false : { opacity: 0, rotate: -90, scale: 0.6 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, rotate: 90, scale: 0.6 }}
            transition={{ duration: 0.2 }}
            className="grid place-items-center"
          >
            {open ? <X size={24} aria-hidden="true" /> : <MessageCircle size={26} aria-hidden="true" />}
          </motion.span>
        </AnimatePresence>

        {isAdmin && unread > 0 && (
          <span className="absolute -right-1 -top-1 grid h-6 min-w-[1.5rem] place-items-center">
            {!open && !reduce && <span className="absolute inset-0 animate-ping rounded-full bg-red-500/60" aria-hidden="true" />}
            <span className="relative grid h-6 min-w-[1.5rem] place-items-center rounded-full bg-red-600 px-1.5 font-body text-[11px] font-bold leading-none text-white ring-2 ring-surface">
              {badge}
            </span>
          </span>
        )}
      </motion.button>
    </>
  );
}
