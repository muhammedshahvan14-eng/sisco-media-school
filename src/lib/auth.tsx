import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AuthUser } from '../types.ts';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  authReady: boolean;
  setSession: (token: string, user: AuthUser) => void;
  logout: () => Promise<void>;
  authFetch: (input: string, init?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  token: null,
  authReady: false,
  setSession: () => {},
  logout: async () => {},
  authFetch: fetch,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Token held strictly in React memory; HttpOnly cookie maintains session across refreshes
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me', {
      credentials: 'include',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
    })
      .then(async (res) => {
        if (!res.ok) return null;
        const data = (await res.json()) as { user?: AuthUser };
        return data.user ?? null;
      })
      .then((restoredUser) => {
        if (active && restoredUser) {
          setUser(restoredUser);
        }
      })
      .catch(() => {
        // Ignore network errors during silent session restore
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const setSession = useCallback((nextToken: string, nextUser: AuthUser) => {
    setToken(nextToken);
    setUser(nextUser);
    setAuthReady(true);
  }, []);

  const logout = useCallback(async () => {
    setToken(null);
    setUser(null);
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
    } catch {
      // Ignore network errors when clearing session cookie
    }
  }, []);

  const authFetch = useCallback(
    async (input: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (!headers.has('X-Requested-With')) {
        headers.set('X-Requested-With', 'XMLHttpRequest');
      }
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(input, { ...init, credentials: 'include', headers });
    },
    [token]
  );

  return (
    <AuthContext.Provider value={{ user, token, authReady, setSession, logout, authFetch }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
