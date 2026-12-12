/**
 * Website accounts (Django: /api/auth/register/, /api/auth/login/, /api/auth/logout/, /api/auth/me/).
 * The login token is kept in localStorage so the visitor stays logged in after a refresh.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
const STORAGE_KEY = 'tasallot-auth';
const LOGOUT_PENDING_KEY = 'tasallot-logout-pending';
const REQUEST_TIMEOUT_MS = 10_000;

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  is_staff?: boolean;
  is_superuser?: boolean;
}

export interface Session {
  token: string;
  user: AuthUser;
}

/** status 0 = the server could not be reached. `fields` holds per-field messages from Django. */
export class AuthApiError extends Error {
  status: number;
  detail: string;
  fields: Record<string, string>;

  constructor(status: number, detail = '', fields: Record<string, string> = {}) {
    super(detail || `Request failed (${status})`);
    this.status = status;
    this.detail = detail;
    this.fields = fields;
  }
}

/** A real account always has a numeric id and a non-empty username. Anything else is an empty / ghost user. */
export function isValidUser(user: unknown): user is AuthUser {
  const u = user as Partial<AuthUser> | null | undefined;
  return !!u && typeof u.id === 'number' && typeof u.username === 'string' && u.username.trim().length > 0;
}

/** Only these statuses mean "the server rejected this login". Network errors and 5xx must NOT log the visitor out. */
export const isRejection = (error: unknown): boolean =>
  error instanceof AuthApiError && (error.status === 401 || error.status === 403);

async function request<T>(path: string, init: { method: string; body?: unknown; token?: string }): Promise<T> {
  let response: Response;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: init.method,
      cache: 'no-store',
      credentials: 'include',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(init.token ? { Authorization: `Token ${init.token}` } : {}),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new AuthApiError(0); // server down, offline or timed out
  } finally {
    clearTimeout(timer);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const fields: Record<string, string> = {};
    let detail = typeof data?.detail === 'string' ? data.detail : '';
    for (const [key, value] of Object.entries(data ?? {})) {
      if (key === 'detail') continue;
      const first = Array.isArray(value) ? value[0] : value;
      if (typeof first === 'string') fields[key] = first;
    }
    if (!detail && fields.non_field_errors) detail = fields.non_field_errors;
    throw new AuthApiError(response.status, detail, fields);
  }
  return data as T;
}

export const registerUser = (payload: { username: string; email: string; password: string; mobile_number: string }) =>
  request<{ message: string; user: AuthUser }>('/api/auth/register/', { method: 'POST', body: payload });

export const loginUser = async (username: string, password: string) => {
  const data = await request<Session>('/api/auth/login/', { method: 'POST', body: { username, password } });
  if (!data?.token || !isValidUser(data.user)) throw new AuthApiError(500, 'Unexpected login response.');
  return data;
};

export const fetchMe = async (token: string) => {
  const data = await request<{ user: AuthUser }>('/api/auth/me/', { method: 'GET', token });
  // A 200 with an empty user is not a login: treat it exactly like a rejected token.
  if (!isValidUser(data?.user)) throw new AuthApiError(401, 'Invalid session.');
  return data;
};

/** Works without a token on purpose, so logging out still succeeds when the saved token is already invalid. */
export const logoutUser = (token?: string) =>
  request<{ detail: string }>('/api/auth/logout/', { method: 'POST', token });

export const fetchSession = async () => {
  const data = await request<Session>('/api/auth/session/', { method: 'GET' });
  if (!data?.token || !isValidUser(data.user)) throw new AuthApiError(401, 'No active session.');
  return data;
};
export const getAdminUrl = (token: string) => request<{ url: string }>('/api/auth/admin-ticket/', { method: 'POST', token });

// --- saved session ---------------------------------------------------------------------------------------------
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365 * 10;

function readCookie(): string | null {
  const match = document.cookie.split('; ').find((c) => c.startsWith(`${STORAGE_KEY}=`));
  return match ? decodeURIComponent(match.slice(STORAGE_KEY.length + 1)) : null;
}

function parseSession(raw: string | null): Session | null {
  try {
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    return parsed?.token && isValidUser(parsed?.user) ? parsed : null;
  } catch {
    return null;
  }
}

export function loadSession(): Session | null {
  let fromStorage: Session | null = null;
  try {
    fromStorage = parseSession(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    /* storage blocked */
  }
  if (fromStorage) return fromStorage;
  const fromCookie = parseSession(readCookie());
  if (fromCookie) saveSession(fromCookie); // restore the main copy
  return fromCookie;
}

export function saveSession(session: Session): void {

  const raw = JSON.stringify(session);
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    /* private mode */
  }
  try {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${STORAGE_KEY}=${encodeURIComponent(raw)}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
    void navigator.storage?.persist?.()?.catch(() => undefined);
  } catch {
    /* ignore */
  }
}

export function clearSession(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  document.cookie = `${STORAGE_KEY}=; path=/; max-age=0; SameSite=Lax`;
}

// --- logout that could not reach the server ------------------------------------------------------------------------
// If the visitor logs out while Django is unreachable, the server session survives. We remember that, finish the
// logout on the next visit, and do not silently log them back in from the leftover session in the meantime.
export const markLogoutPending = (): void => {
  try {
    window.localStorage.setItem(LOGOUT_PENDING_KEY, '1');
  } catch {
    /* ignore */
  }
};
export const isLogoutPending = (): boolean => {
  try {
    return window.localStorage.getItem(LOGOUT_PENDING_KEY) === '1';
  } catch {
    return false;
  }
};
export const clearLogoutPending = (): void => {
  try {
    window.localStorage.removeItem(LOGOUT_PENDING_KEY);
  } catch {
    /* ignore */
  }
};
