export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard' },
  { to: '/items', label: 'Cari Barang' },
  { to: '/my-reports', label: 'Laporan Saya' },
  { to: '/claims', label: 'Klaim' },
  { to: '/profile', label: 'Profil' },
  { to: '/about', label: 'About Us' },
] as const;

export type NavPath = (typeof NAV_ITEMS)[number]['to'];

export const ADMIN_NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/items', label: 'Kelola Laporan', end: false },
  { to: '/admin/claims', label: 'Kelola Klaim', end: false },
  { to: '/admin/users', label: 'Kelola Pengguna', end: false },
  { to: '/admin/profile', label: 'Profil Admin', end: false },
] as const;

export type AdminNavPath = (typeof ADMIN_NAV_ITEMS)[number]['to'];

export interface NavOriginState {
  fromNav?: NavPath;
  returnTo?: string;
}

const VALID_NAV_PATHS = new Set<string>(NAV_ITEMS.map((item) => item.to));

export function readFromNav(state: unknown): NavPath | null {
  if (!state || typeof state !== 'object') return null;
  const candidate = (state as NavOriginState).fromNav;
  return candidate && VALID_NAV_PATHS.has(candidate) ? candidate : null;
}

export function readReturnTo(state: unknown): string | null {
  if (!state || typeof state !== 'object') return null;
  const candidate = (state as NavOriginState).returnTo;
  return typeof candidate === 'string' && candidate.startsWith('/')
    ? candidate
    : null;
}

/**
 * Menentukan menu navbar yang aktif secara eksplisit berdasarkan route dan
 * asal navigasi (`state.fromNav`), agar sub-route seperti `/items/new` atau
 * `/items/:id/edit` tidak salah menyorot `Cari Barang`.
 */
export function resolveActiveNavPath(
  pathname: string,
  state: unknown,
): NavPath | null {
  const fromNav = readFromNav(state);

  if (pathname === '/') return '/';
  if (pathname === '/my-reports' || pathname.startsWith('/my-reports/')) {
    return '/my-reports';
  }
  if (pathname === '/claims' || pathname.startsWith('/claims/')) {
    return '/claims';
  }
  if (pathname === '/profile' || pathname.startsWith('/profile/')) {
    return '/profile';
  }
  if (pathname === '/about' || pathname.startsWith('/about/')) {
    return '/about';
  }
  if (pathname === '/items/new') {
    return fromNav;
  }
  if (/^\/items\/[^/]+\/edit\/?$/.test(pathname)) {
    return fromNav ?? '/my-reports';
  }
  if (/^\/items\/[^/]+\/claim\/?$/.test(pathname)) {
    return '/claims';
  }
  if (pathname === '/items' || /^\/items\/[^/]+\/?$/.test(pathname)) {
    return fromNav ?? '/items';
  }
  return null;
}
