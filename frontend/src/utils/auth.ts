import type { User, UserRole } from '../types';

const USER_ONLY_PREFIXES = ['/my-reports', '/claims', '/profile'];

function isUserOnlyPath(pathname: string): boolean {
  return USER_ONLY_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function isAdmin(
  user: Pick<User, 'role'> | null | undefined,
): boolean {
  return user?.role === 'ADMIN';
}

export function hasRole(
  user: Pick<User, 'role'> | null | undefined,
  ...roles: UserRole[]
): boolean {
  return Boolean(user && roles.includes(user.role));
}

export function getHomePathForRole(role: UserRole): string {
  return role === 'ADMIN' ? '/admin' : '/';
}

export function canAccessPath(role: UserRole, pathname: string): boolean {
  if (pathname === '/login' || pathname === '/register') {
    return false;
  }
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return role === 'ADMIN';
  }
  if (isUserOnlyPath(pathname)) {
    return role === 'USER';
  }
  return true;
}

export function resolvePostLoginPath(role: UserRole, state: unknown): string {
  const from = (
    state as { from?: { pathname?: string; search?: string } } | null
  )?.from;

  if (from?.pathname) {
    if (role === 'ADMIN') {
      if (
        from.pathname === '/admin' ||
        from.pathname.startsWith('/admin/')
      ) {
        return `${from.pathname}${from.search ?? ''}`;
      }
      return getHomePathForRole(role);
    }

    if (canAccessPath(role, from.pathname)) {
      return `${from.pathname}${from.search ?? ''}`;
    }
  }

  return getHomePathForRole(role);
}
