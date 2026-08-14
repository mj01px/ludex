import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { EmptyState } from './EmptyState';

export function RequirePermission({ permission, children }: { permission: string; children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <p className="text-sm text-neutral-500">Carregando...</p>;
  }

  if (!user) {
    return <Navigate to="/entrar" state={{ from: location.pathname }} replace />;
  }

  if (!user.permissions.includes(permission)) {
    return <EmptyState message="Essa área é restrita." />;
  }

  return <>{children}</>;
}
