"use client";

/** Navbar account button. Always visible (outside the mobile menu): "Login", or the user's badge with Logout. */

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LogIn, LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/site/AuthProvider";
import { getAdminUrl } from "@/lib/auth";
import { useLang } from "@/lib/language-context";

const SPRING = { type: "spring", stiffness: 400, damping: 22 } as const;

export default function AuthButton() {
  const { t } = useLang();
  const { user, token, ready, openAuth, signOut } = useAuth();
  const [adminBusy, setAdminBusy] = useState(false);
  const reduce = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node))
        setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const openAdminPanel = async () => {
    if (!token) return;
    setAdminBusy(true);
    try {
      const { url } = await getAdminUrl(token);
      window.location.href = url;
    } catch {
      setAdminBusy(false);
    }
  };
  // Same size as the Login button, so nothing jumps while the saved login is being read.
  if (!ready)
    return (
      <span aria-hidden="true" className="block h-10 w-[104px] sm:w-[114px]" />
    );

  if (!user) {
    return (
      <button
        type="button"
        onClick={() => openAuth("login")}
        className="login-btn"
      >
        <span className="login-btn__shine" aria-hidden="true" />
        <LogIn
          size={16}
          aria-hidden="true"
          className="login-btn__icon rtl:-scale-x-100"
        />
        <span className="login-btn__label">{t.auth.login}</span>
      </button>
    );
  }

  return (
    <div ref={wrapRef} className="relative">
      <motion.button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={`${t.auth.account}: ${user.username}`}
        whileHover={reduce ? undefined : { scale: 1.04 }}
        whileTap={reduce ? undefined : { scale: 0.95 }}
        transition={SPRING}
        className="inline-flex h-10 items-center gap-2 border border-slate-200 bg-surface ps-1.5 pe-1.5 font-mono text-xs uppercase tracking-widest text-slate-900 hover:border-toxic-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-toxic-500 sm:pe-3.5"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-toxic-500 text-sm font-bold text-white">
          {user.username.charAt(0).toUpperCase()}
        </span>
        <span className="hidden max-w-[110px] truncate sm:inline">
          {user.username}
        </span>
      </motion.button>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            role="menu"
            initial={reduce ? false : { opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="absolute end-0 top-full z-50 mt-2 w-60 border border-slate-200 bg-surface p-4 shadow-lg"
          >
            <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500">
              {t.auth.loggedInAs}
            </p>
            <p className="mt-1 truncate font-display text-lg font-bold text-slate-900">
              {user.username}
            </p>
            <p className="truncate font-body text-sm text-slate-600" dir="ltr">
              {user.email}
            </p>
            {user.is_staff && (
              <button
                type="button"
                role="menuitem"
                onClick={openAdminPanel}
                disabled={adminBusy}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 bg-toxic-500 px-4 py-2.5 font-mono text-xs uppercase tracking-widest text-white transition-colors hover:bg-toxic-600 disabled:opacity-60"
              >
                <ShieldCheck size={16} aria-hidden="true" />
                {t.auth.adminPanel}
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              onClick={async () => {
                setMenuOpen(false);
                await signOut();
              }}
              className={`${user.is_staff ? "mt-2" : "mt-4"} inline-flex w-full items-center justify-center gap-2 border border-slate-200 px-4 py-2.5 font-mono text-xs uppercase tracking-widest text-slate-900 transition-colors hover:border-toxic-500 hover:text-toxic-500`}
            >
              <LogOut
                size={16}
                aria-hidden="true"
                className="rtl:-scale-x-100"
              />
              {t.auth.logout}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
