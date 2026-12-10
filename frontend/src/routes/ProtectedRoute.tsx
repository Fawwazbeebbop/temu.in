import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { PageLoadingSkeleton } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';
import type { UserRole } from '../types';
import { getHomePathForRole, hasRole } from '../utils/auth';

export interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const { showError } = useModal();
  const location = useLocation();

  const isRoleForbidden = Boolean(
    !isLoading &&
      user &&
      allowedRoles &&
      allowedRoles.length > 0 &&
      !hasRole(user, ...allowedRoles),
  );

  useEffect(() => {
    if (isRoleForbidden) {
      showError({
        title: 'Akses Ditolak',
        message: 'Anda tidak memiliki akses ke halaman tersebut',
      });
    }
  }, [isRoleForbidden, showError]);

  if (isLoading) {
    return <PageLoadingSkeleton />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (isRoleForbidden) {
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }

  return <Outlet />;
}
