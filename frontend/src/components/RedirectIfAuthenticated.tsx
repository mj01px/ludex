import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * Guards the auth pages (login, register, verify-email). An already-authenticated
 * user has no business on these screens, so they're bounced to the catalog (or
 * back to wherever they were headed before being sent to sign in).
 */
export function RedirectIfAuthenticated({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Wait out the initial refresh-token check so we don't flash the login form
  // to a user who turns out to be logged in.
  if (isLoading) {
    return null;
  }

  if (user) {
    const redirectTo = (location.state as { from?: string } | null)?.from ?? '/catalog';
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
}
