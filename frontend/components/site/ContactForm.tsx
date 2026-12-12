'use client';

/** "Leave Us a Message" — posts to Django (/api/contact/). Messages show up in the Django admin. */

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { Reveal } from '@/components/site/Reveal';
import { useAuth } from '@/components/site/AuthProvider';
import { useLang } from '@/lib/language-context';
import { postContactMessage } from '@/lib/api';

type Fields = { name: string; email: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;
type Status = 'idle' | 'loading' | 'success' | 'error';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_MESSAGE = 2000;

export default function ContactForm() {
  const { t } = useLang();
  const f = t.contact;
  const reduce = useReducedMotion();
  const { user } = useAuth();
  const [values, setValues] = useState<Fields>({ name: '', email: '', message: '' });
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [failure, setFailure] = useState('');

  // Logged in? Fill in the username and email from the account (still editable).
  useEffect(() => {
    if (user) setValues((v) => ({ ...v, name: v.name || user.username, email: v.email || user.email }));
  }, [user]);

  const validateField = (key: keyof Fields, value: string): string => {
    const v = value.trim();
    if (key === 'name') return v.length < 2 ? f.errName : '';
    if (key === 'email') return !EMAIL_RE.test(v) ? f.errEmail : '';
    return v.length < 10 ? f.errMessage : '';
  };
  const validateAll = (): Errors => {
    const out: Errors = {};
    (Object.keys(values) as (keyof Fields)[]).forEach((k) => {
      const msg = validateField(k, values[k]);
      if (msg) out[k] = msg;
    });
    return out;
  };

  const update = (key: keyof Fields, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: validateField(key, value) || undefined }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'loading') return;
    const found = validateAll();
    setErrors(found);
    if (Object.keys(found).length) return;

    setStatus('loading');
    try {
      await postContactMessage({ name: values.name.trim(), email: values.email.trim(), message: values.message.trim(), website: honeypot });
      setStatus('success');
      setValues({ name: '', email: '', message: '' });
    } catch (err) {
      setFailure((err as { status?: number }).status === 429 ? f.errorRate : f.errorText);
      setStatus('error');
    }
  };

  const field =
    'w-full border bg-surface px-4 py-3 font-body text-base text-slate-900 outline-none transition-colors placeholder:text-slate-500 focus:border-toxic-500 focus-visible:ring-2 focus-visible:ring-toxic-500/30';
  const inputClass = (k: keyof Fields) => `${field} ${errors[k] ? 'border-red-500' : 'border-slate-200'}`;

  return (
    <div className="mx-auto max-w-3xl">
      <Reveal className="mb-8 text-center sm:mb-10">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-toxic-500">{f.formEyebrow}</p>
        <h2 id="contact-form-title" className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {f.formTitle}
        </h2>
        <p className="mx-auto mt-4 max-w-xl font-body text-sm text-slate-600 sm:text-base">{f.formSubtitle}</p>
      </Reveal>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden border border-slate-200 border-t-4 border-t-toxic-500 bg-surface p-5 shadow-sm sm:p-8"
      >
        <AnimatePresence mode="wait" initial={false}>
          {status === 'success' ? (
            <motion.div
              key="ok"
              role="status"
              initial={reduce ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center py-10 text-center"
            >
              <motion.span initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.1 }}>
                <CheckCircle2 size={56} className="text-emerald-500" aria-hidden="true" />
              </motion.span>
              <h3 className="mt-4 font-display text-2xl font-bold text-slate-900">{f.successTitle}</h3>
              <p className="mt-2 max-w-md font-body text-slate-600">{f.successText}</p>
              <button
                type="button"
                onClick={() => setStatus('idle')}
                className="mt-6 font-mono text-xs uppercase tracking-widest text-toxic-500 underline-offset-4 hover:underline"
              >
                {f.sendAnother}
              </button>
            </motion.div>
          ) : (
            <motion.form key="form" noValidate onSubmit={onSubmit} aria-labelledby="contact-form-title" exit={{ opacity: 0 }} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="cf-name" className="mb-1.5 block font-mono text-xs uppercase tracking-widest text-slate-600">
                    {f.nameLabel}
                  </label>
                  <input
                    id="cf-name"
                    name="name"
                    autoComplete="name"
                    maxLength={100}
                    value={values.name}
                    onChange={(e) => update('name', e.target.value)}
                    onBlur={() => setErrors((p) => ({ ...p, name: validateField('name', values.name) || undefined }))}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? 'cf-name-err' : undefined}
                    placeholder={f.namePlaceholder}
                    className={inputClass('name')}
                  />
                  {errors.name && <p id="cf-name-err" role="alert" className="mt-1 font-body text-sm text-red-500">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="cf-email" className="mb-1.5 block font-mono text-xs uppercase tracking-widest text-slate-600">
                    {f.emailLabel}
                  </label>
                  <input
                    id="cf-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    dir="ltr"
                    value={values.email}
                    onChange={(e) => update('email', e.target.value)}
                    onBlur={() => setErrors((p) => ({ ...p, email: validateField('email', values.email) || undefined }))}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'cf-email-err' : undefined}
                    placeholder="name@example.com"
                    className={inputClass('email')}
                  />
                  {errors.email && <p id="cf-email-err" role="alert" className="mt-1 font-body text-sm text-red-500">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="cf-message" className="mb-1.5 block font-mono text-xs uppercase tracking-widest text-slate-600">
                  {f.messageLabel}
                </label>
                <textarea
                  id="cf-message"
                  name="message"
                  rows={6}
                  maxLength={MAX_MESSAGE}
                  value={values.message}
                  onChange={(e) => update('message', e.target.value)}
                  onBlur={() => setErrors((p) => ({ ...p, message: validateField('message', values.message) || undefined }))}
                  aria-invalid={!!errors.message}
                  aria-describedby={errors.message ? 'cf-message-err' : undefined}
                  placeholder={f.messagePlaceholder}
                  className={`${inputClass('message')} resize-y`}
                />
                <div className="mt-1 flex justify-between gap-4">
                  <p id="cf-message-err" role="alert" className="font-body text-sm text-red-500">{errors.message}</p>
                  <span className="shrink-0 font-mono text-xs text-slate-500">
                    {values.message.length}/{MAX_MESSAGE}
                  </span>
                </div>
              </div>

              {/* Honeypot: hidden from people, bots fill it in. */}
              <div aria-hidden="true" className="absolute -start-[9999px] h-0 w-0 overflow-hidden">
                <label>
                  Website
                  <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                </label>
              </div>

              <AnimatePresence>
                {status === 'error' && (
                  <motion.div
                    role="alert"
                    initial={reduce ? false : { opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-start gap-3 overflow-hidden border border-red-500/40 bg-red-500/10 p-4"
                  >
                    <AlertCircle size={20} className="mt-0.5 shrink-0 text-red-500" aria-hidden="true" />
                    <div>
                      <p className="font-display font-bold text-slate-900">{f.errorTitle}</p>
                      <p className="font-body text-sm text-slate-600">{failure}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                type="submit"
                disabled={status === 'loading'}
                whileHover={reduce || status === 'loading' ? undefined : { scale: 1.02 }}
                whileTap={reduce ? undefined : { scale: 0.97 }}
                className="inline-flex w-full items-center justify-center gap-2 bg-toxic-500 px-6 py-3.5 font-mono text-sm font-medium uppercase tracking-widest text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                    {f.sending}
                  </>
                ) : (
                  <>
                    {f.send}
                    <Send size={16} className="rtl:-scale-x-100" aria-hidden="true" />
                  </>
                )}
              </motion.button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
