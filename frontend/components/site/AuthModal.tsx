'use client';



import { useEffect, useId, useRef, useState } from 'react';
import type { ComponentProps, ElementType, FormEvent, KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail, Phone, User, X } from 'lucide-react';
import { useAuth, type AuthView } from '@/components/site/AuthProvider';
import { useLang } from '@/lib/language-context';
import { AuthApiError, loginUser, registerUser } from '@/lib/auth';
import type { TranslationDict } from '@/lib/translations';

type T = TranslationDict['auth'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[\w.@+-]{3,30}$/;
const MOBILE_RE = /^\+?[0-9\s\-()]+$/;

// ---------------------------------------------------------------------------------------------------------------------
// Small building blocks
// ---------------------------------------------------------------------------------------------------------------------
function Field({
  id,
  label,
  icon: Icon,
  error,
  trailing,
  children,
}: {
  id: string;
  label: string;
  icon: ElementType;
  error?: string;
  trailing?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-mono text-xs uppercase tracking-widest text-slate-600">
        {label}
      </label>
      <div className="relative">
        <Icon size={17} aria-hidden="true" className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        {children}
        {trailing}
      </div>
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-err`}
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden pt-1 font-body text-sm text-red-500"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

const inputClass = (hasError: boolean) =>
  `w-full border bg-surface py-3 ps-11 pe-4 font-body text-base text-slate-900 outline-none transition-colors placeholder:text-slate-500 focus:border-toxic-500 focus-visible:ring-2 focus-visible:ring-toxic-500/30 ${
    hasError ? 'border-red-500' : 'border-slate-200'
  }`;

function PasswordToggle({ shown, onToggle, t }: { shown: boolean; onToggle: () => void; t: T }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? t.hidePassword : t.showPassword}
      aria-pressed={shown}
      className="absolute inset-y-0 end-0 flex w-12 items-center justify-center text-slate-500 transition-colors hover:text-toxic-500 focus:outline-none focus-visible:text-toxic-500"
    >
      {shown ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
    </button>
  );
}

function Banner({ kind, tick, children }: { kind: 'error' | 'success'; tick: number; children: ReactNode }) {
  const reduce = useReducedMotion();
  const isError = kind === 'error';
  return (
    <motion.div
      key={tick}
      role={isError ? 'alert' : 'status'}
      initial={reduce ? false : { opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0, x: isError && !reduce ? [0, -8, 8, -5, 5, 0] : 0 }}
      transition={{ duration: 0.45 }}
      className={`flex items-start gap-3 border p-3.5 ${isError ? 'border-red-500/40 bg-red-500/10' : 'border-emerald-500/40 bg-emerald-500/10'}`}
    >
      {isError ? (
        <AlertCircle size={20} className="mt-0.5 shrink-0 text-red-500" aria-hidden="true" />
      ) : (
        <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-500" aria-hidden="true" />
      )}
      <p className="font-body text-sm text-slate-800">{children}</p>
    </motion.div>
  );
}

function ActionButton({ primary = false, children, ...rest }: { primary?: boolean; children: ReactNode } & ComponentProps<typeof motion.button>) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      whileHover={reduce || rest.disabled ? undefined : { scale: 1.03, boxShadow: primary ? '0 0 24px rgba(255,85,0,0.55)' : '0 0 18px rgba(37,99,235,0.35)' }}
      whileTap={reduce ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
      className={`inline-flex items-center justify-center gap-2 px-5 py-3.5 font-mono text-sm font-medium uppercase tracking-widest transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-toxic-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 ${
        primary ? 'flex-1 bg-toxic-500 text-white' : 'border border-slate-200 bg-surface text-slate-900 hover:border-toxic-500 hover:text-toxic-500'
      }`}
      {...rest}
    >
      {children}
    </motion.button>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Login
// ---------------------------------------------------------------------------------------------------------------------
function LoginForm({ t, titleId, notice, initialUsername, onSwitch, onDone }: { t: T; titleId: string; notice: string; initialUsername: string; onSwitch: () => void; onDone: () => void }) {
  const { signIn } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState(initialUsername);
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    const found: typeof errors = {};
    if (username.trim().length < 3) found.username = t.errUsername;
    if (!password) found.password = t.errLoginPassword;
    setErrors(found);
    setError('');
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      const session = await loginUser(username.trim(), password);
      signIn(session);
      onDone(); // closes the modal
      router.push('/');
    } catch (err) {
      const status = err instanceof AuthApiError ? err.status : -1;
      setError(
        err instanceof AuthApiError && status === 409 && err.detail
          ? err.detail
          : status === 401
            ? t.invalidCredentials
            : status === 0
              ? t.networkError
              : status === 429
                ? t.rateLimited
                : t.genericError,
      );
      setTick((n) => n + 1);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div>
        <h2 id={titleId} className="font-display text-3xl font-bold tracking-tight text-slate-900">
          {t.titleLogin}
        </h2>
        <p className="mt-1.5 font-body text-sm text-slate-600">{t.textLogin}</p>
      </div>

      {notice && <Banner kind="success" tick={0}>{notice}</Banner>}
      {error && <Banner kind="error" tick={tick}>{error}</Banner>}

      <Field id="auth-login-username" label={t.usernameLabel} icon={User} error={errors.username}>
        <input
          id="auth-login-username"
          name="username"
          autoComplete="username"
          dir="ltr"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          aria-invalid={!!errors.username}
          aria-describedby={errors.username ? 'auth-login-username-err' : undefined}
          placeholder={t.usernamePlaceholder}
          className={inputClass(!!errors.username)}
        />
      </Field>

      <Field id="auth-login-password" label={t.passwordLabel} icon={Lock} error={errors.password} trailing={<PasswordToggle shown={show} onToggle={() => setShow((v) => !v)} t={t} />}>
        <input
          id="auth-login-password"
          name="password"
          type={show ? 'text' : 'password'}
          autoComplete="current-password"
          dir="ltr"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={!!errors.password}
          aria-describedby={errors.password ? 'auth-login-password-err' : undefined}
          placeholder={t.passwordPlaceholder}
          className={`${inputClass(!!errors.password)} pe-12`}
        />
      </Field>

      <div className="flex flex-wrap gap-3 pt-1">
        <ActionButton primary type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" aria-hidden="true" />
              {t.loggingIn}
            </>
          ) : (
            t.login
          )}
        </ActionButton>
        <ActionButton type="button" onClick={onSwitch}>
          {t.signUp}
        </ActionButton>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Sign up
// ---------------------------------------------------------------------------------------------------------------------
type SignUpFields = 'username' | 'email' | 'password' | 'mobile_number';

function SignUpForm({ t, titleId, onSwitch, onRegistered }: { t: T; titleId: string; onSwitch: () => void; onRegistered: (username: string) => void }) {
  const [values, setValues] = useState<Record<SignUpFields, string>>({ username: '', email: '', password: '', mobile_number: '' });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<SignUpFields, string>>>({});
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);
  const [loading, setLoading] = useState(false);

  const set = (key: SignUpFields) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((p) => ({ ...p, [key]: undefined }));
  };

  const validate = () => {
    const found: Partial<Record<SignUpFields, string>> = {};
    if (!USERNAME_RE.test(values.username.trim())) found.username = t.errUsernameFormat;
    if (!EMAIL_RE.test(values.email.trim())) found.email = t.errEmail;
    if (values.password.length < 8) found.password = t.errPassword;
    const digits = values.mobile_number.replace(/\D/g, '');
    if (!MOBILE_RE.test(values.mobile_number.trim()) || digits.length < 7 || digits.length > 15) found.mobile_number = t.errMobile;
    return found;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    const found = validate();
    setErrors(found);
    setError('');
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      await registerUser({
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
        mobile_number: values.mobile_number.trim(),
      });
      onRegistered(values.username.trim());
    } catch (err) {
      if (err instanceof AuthApiError && err.status === 400 && Object.keys(err.fields).length) {
        // Messages from Django ("This username is already taken.", password rules, ...) go under their field.
        const fields = err.fields;
        const mapped: Partial<Record<SignUpFields, string>> = {};
        (['username', 'email', 'password', 'mobile_number'] as SignUpFields[]).forEach((k) => {
          if (fields[k]) mapped[k] = fields[k];
        });
        setErrors(mapped);
        if (!Object.keys(mapped).length) {
          setError(err.detail || t.genericError);
          setTick((n) => n + 1);
        }
      } else {
        const status = err instanceof AuthApiError ? err.status : -1;
        setError(status === 0 ? t.networkError : status === 429 ? t.rateLimited : t.genericError);
        setTick((n) => n + 1);
      }
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div>
        <h2 id={titleId} className="font-display text-3xl font-bold tracking-tight text-slate-900">
          {t.titleSignup}
        </h2>
        <p className="mt-1.5 font-body text-sm text-slate-600">{t.textSignup}</p>
      </div>

      {error && <Banner kind="error" tick={tick}>{error}</Banner>}

      <Field id="auth-su-username" label={t.usernameLabel} icon={User} error={errors.username}>
        <input id="auth-su-username" name="username" autoComplete="username" dir="ltr" maxLength={30} value={values.username} onChange={set('username')} aria-invalid={!!errors.username} aria-describedby={errors.username ? 'auth-su-username-err' : undefined} placeholder={t.usernamePlaceholder} className={inputClass(!!errors.username)} />
      </Field>
      <Field id="auth-su-email" label={t.emailLabel} icon={Mail} error={errors.email}>
        <input id="auth-su-email" name="email" type="email" autoComplete="email" dir="ltr" value={values.email} onChange={set('email')} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'auth-su-email-err' : undefined} placeholder="name@example.com" className={inputClass(!!errors.email)} />
      </Field>
      <Field id="auth-su-password" label={t.passwordLabel} icon={Lock} error={errors.password} trailing={<PasswordToggle shown={show} onToggle={() => setShow((v) => !v)} t={t} />}>
        <input id="auth-su-password" name="password" type={show ? 'text' : 'password'} autoComplete="new-password" dir="ltr" maxLength={128} value={values.password} onChange={set('password')} aria-invalid={!!errors.password} aria-describedby={errors.password ? 'auth-su-password-err' : undefined} placeholder={t.passwordPlaceholder} className={`${inputClass(!!errors.password)} pe-12`} />
      </Field>
      <Field id="auth-su-mobile" label={t.mobileLabel} icon={Phone} error={errors.mobile_number}>
        <input id="auth-su-mobile" name="mobile_number" type="tel" autoComplete="tel" dir="ltr" maxLength={20} value={values.mobile_number} onChange={set('mobile_number')} aria-invalid={!!errors.mobile_number} aria-describedby={errors.mobile_number ? 'auth-su-mobile-err' : undefined} placeholder="+93 700 000 000" className={inputClass(!!errors.mobile_number)} />
      </Field>

      <div className="flex flex-wrap gap-3 pt-1">
        <ActionButton primary type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" aria-hidden="true" />
              {t.creating}
            </>
          ) : (
            t.createAccount
          )}
        </ActionButton>
        <ActionButton type="button" onClick={onSwitch}>
          <ArrowLeft size={16} aria-hidden="true" className="rtl:-scale-x-100" />
          {t.backToLogin}
        </ActionButton>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Modal
// ---------------------------------------------------------------------------------------------------------------------
export default function AuthModal() {
  const { t, lang } = useLang();
  const a = t.auth;
  const { modalOpen, modalView, setModalView, closeAuth } = useAuth();
  const reduce = useReducedMotion();
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const [dir, setDir] = useState(1);
  const [notice, setNotice] = useState('');
  const [prefill, setPrefill] = useState('');

  // Escape closes; page scroll is locked while the modal is open; focus returns to the button on close.
  useEffect(() => {
    if (!modalOpen) return;
    lastFocus.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeAuth();
    document.addEventListener('keydown', onKey);
    const focusTimer = window.setTimeout(() => dialogRef.current?.querySelector<HTMLElement>('input')?.focus(), 80);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      lastFocus.current?.focus?.();
      setNotice('');
      setPrefill('');
    };
  }, [modalOpen, closeAuth]);

  // Keep Tab inside the dialog.
  const trapTab = (e: ReactKeyboardEvent) => {
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button, input, a[href], [tabindex]:not([tabindex="-1"])')).filter((el) => !el.hasAttribute('disabled'));
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const switchTo = (view: AuthView) => {
    setDir(view === 'signup' ? 1 : -1);
    setModalView(view);
  };

  const rtl = lang === 'fa';
  const slide = {
    enter: (d: number) => ({ opacity: 0, x: reduce ? 0 : (rtl ? -1 : 1) * d * 48 }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => ({ opacity: 0, x: reduce ? 0 : (rtl ? -1 : 1) * d * -48 }),
  };

  return (
    <AnimatePresence>
      {modalOpen && (
        <motion.div
          key="auth-backdrop"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeAuth();
          }}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onKeyDown={trapTab}
            initial={reduce ? false : { opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="relative flex w-[90vw] min-h-[75vh] max-h-[680px] max-w-4xl flex-col overflow-hidden border border-slate-200 bg-surface shadow-2xl md:h-[80vh] md:w-[80vw] md:flex-row"
          >
            <button
              type="button"
              onClick={closeAuth}
              aria-label={a.close}
              className="absolute end-3 top-3 z-20 flex h-9 w-9 items-center justify-center text-slate-600 transition-colors hover:text-toxic-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-toxic-500"
            >
              <X size={20} aria-hidden="true" />
            </button>

            {/* Brand panel (tablet and up) */}
            <aside className="relative hidden w-5/12 shrink-0 flex-col justify-between overflow-hidden bg-[#0b132b] p-8 text-white md:flex">
              <motion.div aria-hidden="true" animate={reduce ? undefined : { x: [0, 30, 0], y: [0, 24, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} className="absolute -start-16 -top-16 h-64 w-64 rounded-full bg-toxic-500/40 blur-3xl" />
              <motion.div aria-hidden="true" animate={reduce ? undefined : { x: [0, -30, 0], y: [0, -26, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }} className="absolute -bottom-20 -end-16 h-72 w-72 rounded-full bg-azure/40 blur-3xl" />
              <div className="relative z-10 flex items-center gap-3">
                <Image src="/images/logo-132.webp" alt="" width={44} height={44} className="h-11 w-11 object-contain" />
                <span className="font-display text-xl font-bold tracking-tight">{rtl ? 'تسلط' : 'TASALLOT'}</span>
              </div>
              <div className="relative z-10">
                <p className="font-mono text-xs uppercase tracking-[0.3em] text-toxic-500">{a.sideLabel}</p>
                <h3 className="mt-3 font-display text-3xl font-bold leading-tight">{a.sideTitle}</h3>
                <ul className="mt-6 space-y-3">
                  {[a.side1, a.side2, a.side3].map((line) => (
                    <li key={line} className="flex items-start gap-3 font-body text-sm text-white/80">
                      <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-toxic-500" aria-hidden="true" />
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            {/* Forms */}
            <div className="relative flex-1 overflow-y-auto overflow-x-hidden p-6 pt-14 sm:p-10 md:pt-10">
              <div className="mx-auto flex min-h-full max-w-md flex-col justify-center">
                <div className="mb-6 flex items-center gap-3 md:hidden">
                  <Image src="/images/logo-132.webp" alt="" width={36} height={36} className="h-9 w-9 object-contain" />
                  <span className="font-display text-lg font-bold tracking-tight text-slate-900">{rtl ? 'تسلط' : 'TASALLOT'}</span>
                </div>
                <AnimatePresence mode="wait" initial={false} custom={dir}>
                  <motion.div key={modalView} custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25, ease: 'easeOut' }}>
                    {modalView === 'login' ? (
                      <LoginForm t={a} titleId={titleId} notice={notice} initialUsername={prefill} onSwitch={() => switchTo('signup')} onDone={closeAuth} />
                    ) : (
                      <SignUpForm
                        t={a}
                        titleId={titleId}
                        onSwitch={() => switchTo('login')}
                        onRegistered={(username) => {
                          setNotice(a.signupSuccess);
                          setPrefill(username);
                          switchTo('login');
                        }}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
