import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
  refresh as refreshRequest,
  resendCode as resendCodeRequest,
  verifyEmail as verifyEmailRequest,
} from '../api/auth';
import { registerAuthAccessor } from '../lib/api';
import { clearStoredRefreshToken, getStoredRefreshToken, setStoredRefreshToken } from '../lib/authStorage';
import type { AuthTokens, AuthUser } from '../types/auth';
import { AuthContext } from './authContextInstance';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const accessTokenRef = useRef<string | null>(null);

  const applyTokens = useCallback((tokens: AuthTokens) => {
    accessTokenRef.current = tokens.accessToken;
    setStoredRefreshToken(tokens.refreshToken);
    setUser(tokens.user);
  }, []);

  const clearAuth = useCallback(() => {
    accessTokenRef.current = null;
    clearStoredRefreshToken();
    setUser(null);
  }, []);

  const refreshAccessToken = useCallback(async (): Promise<string | null> => {
    const storedRefreshToken = getStoredRefreshToken();
    if (!storedRefreshToken) {
      return null;
    }
    try {
      const response = await refreshRequest(storedRefreshToken);
      applyTokens(response.data);
      return response.data.accessToken;
    } catch {
      clearAuth();
      return null;
    }
  }, [applyTokens, clearAuth]);

  useEffect(() => {
    registerAuthAccessor({
      getAccessToken: () => accessTokenRef.current,
      refreshAccessToken,
      onAuthFailure: clearAuth,
    });
    return () => registerAuthAccessor(null);
  }, [refreshAccessToken, clearAuth]);

  useEffect(() => {
    let cancelled = false;
    refreshAccessToken().finally(() => {
      if (!cancelled) {
        setIsLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await loginRequest(email, password);
      applyTokens(response.data);
    },
    [applyTokens],
  );

  const register = useCallback(async (email: string, password: string, displayName: string) => {
    const response = await registerRequest(email, password, displayName);
    return response.data;
  }, []);

  const verifyEmail = useCallback(
    async (email: string, code: string) => {
      const response = await verifyEmailRequest(email, code);
      applyTokens(response.data);
    },
    [applyTokens],
  );

  const resendCode = useCallback(async (email: string) => {
    await resendCodeRequest(email);
  }, []);

  const logout = useCallback(async () => {
    const storedRefreshToken = getStoredRefreshToken();
    if (storedRefreshToken) {
      await logoutRequest(storedRefreshToken).catch(() => undefined);
    }
    clearAuth();
  }, [clearAuth]);

  const value = useMemo(
    () => ({ user, isLoading, login, register, verifyEmail, resendCode, logout }),
    [user, isLoading, login, register, verifyEmail, resendCode, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
