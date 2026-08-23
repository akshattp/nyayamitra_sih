'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

const SESSION_KEY = 'nyayamitra_session';

interface AuthContextValue {
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  isAuthenticated: false,
  isLoading: true,
  login: () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Read session from localStorage on mount
    try {
      const session = localStorage.getItem(SESSION_KEY);
      setIsAuthenticated(session === 'active');
    } catch {
      setIsAuthenticated(false);
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(() => {
    try {
      localStorage.setItem(SESSION_KEY, 'active');
    } catch {
      // ignore
    }
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(async () => {
    console.log('[NyayaMitra] logout() called — clearing session');
    try {
      // Clear session flag
      localStorage.removeItem(SESSION_KEY);
      // Clear any other cached keys
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith('firebase:') || key.startsWith('nyayamitra'))) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      sessionStorage.clear();

      // Attempt Firebase signOut if available
      try {
        const { getAuth, signOut } = await import('firebase/auth');
        const auth = getAuth();
        await signOut(auth);
        console.log('[NyayaMitra] Firebase signOut() resolved');
      } catch {
        console.log('[NyayaMitra] Firebase not configured — skipping signOut()');
      }
    } catch (err) {
      console.error('[NyayaMitra] logout() error:', err);
    }

    // Update state BEFORE navigating — prevents ProtectedLayout from bouncing back
    setIsAuthenticated(false);
    console.log('[NyayaMitra] isAuthenticated set to false — navigating to /login');

    // Replace history so back-button cannot return to protected page
    router.replace('/login');
  }, [router]);

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
