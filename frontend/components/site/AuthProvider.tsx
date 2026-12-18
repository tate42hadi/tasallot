'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import AuthModal from '@/components/site/AuthModal';
import {
  clearLogoutPending,
  clearSession,
  fetchMe,
  fetchSession,
  isLogoutPending,
  isRejection,
  loadSession,
  logoutUser,
  markLogoutPending,
  saveSession,
  type AuthUser,
  type Session,
} from '@/lib/auth';

export type AuthView = 'login' | 'signup';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  ready: boolean;
  modalOpen: boolean;
  modalView: AuthView;
  setModalView: (view: AuthView) => void;
  openAuth: (view?: AuthView) => void;
  closeAuth: () => void;
  signIn: (session: Session) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalView, setModalView] = useState<AuthView>('login');

  useEffect(() => {
    let cancelled = false;

    const adoptServerSession = async () => {
      if (isLogoutPending()) {
        try {
          await logoutUser();
          clearLogoutPending();
        } catch {
          /* still unreachable: try again on the next visit */
        }
        return;
      }
      try {
        const fresh = await fetchSession();
        if (cancelled) return;
        saveSession(fresh);
        setSession(fresh);
      } catch {
        /* no active server session: stay logged out */
      }
    };

    const saved = loadSession();
    setSession(saved);
    if (!saved) {
      adoptServerSession().finally(() => !cancelled && setReady(true));
      return () => {
        cancelled = true;
      };
    }

    setReady(true);
    fetchMe(saved.token)
      .then(({ user }) => {
        if (cancelled) return;
        const fresh = { token: saved.token, user };
        saveSession(fresh);
        setSession(fresh);
      })
      .catch(async (error) => {
        if (cancelled) return;
        if (isRejection(error)) {
          clearSession();
          setSession(null);
          await adoptServerSession();
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const openAuth = useCallback((view: AuthView = 'login') => {
    setModalView(view);
    setModalOpen(true);
  }, []);
  const closeAuth = useCallback(() => setModalOpen(false), []);

  const signIn = useCallback((next: Session) => {
    clearLogoutPending();
    saveSession(next);
    setSession(next);
  }, []);

  const signOut = useCallback(async () => {
    clearSession();
    setSession(null);
    try {
      await logoutUser();
    } catch {
      markLogoutPending();
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      ready,
      modalOpen,
      modalView,
      setModalView,
      openAuth,
      closeAuth,
      signIn,
      signOut,
    }),
    [session, ready, modalOpen, modalView, openAuth, closeAuth, signIn, signOut]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      <AuthModal />
    </AuthContext.Provider>
  );
}
