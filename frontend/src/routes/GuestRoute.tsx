import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { PageLoadingSkeleton } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';
import { resolvePostLoginPath } from '../utils/auth';

export function GuestRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <PageLoadingSkeleton />;
  }

  if (user) {
    return (
      <Navigate
        to={resolvePostLoginPath(user.role, location.state)}
        replace
      />
    );
  }

  return <Outlet />;
}
