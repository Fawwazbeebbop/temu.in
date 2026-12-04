import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrandMark } from './BrandMark';
import styles from '../styles/Layout.module.css';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/items', label: 'Cari Barang', end: false },
  { to: '/my-reports', label: 'Laporan Saya', end: false },
  { to: '/claims', label: 'Klaim', end: false },
  { to: '/profile', label: 'Profil', end: false },
] as const;

interface IndicatorMetrics {
  left: number;
  top: number;
  width: number;
  height: number;
  visible: boolean;
}

export function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const isFirstRender = useRef(true);
  const navRef = useRef<HTMLElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const [indicator, setIndicator] = useState<IndicatorMetrics>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    visible: false,
  });

  const activePath = NAV_ITEMS.find((item) =>
    item.end
      ? location.pathname === item.to
      : location.pathname === item.to ||
        location.pathname.startsWith(`${item.to}/`),
  )?.to;

  const updateIndicator = useCallback(() => {
    if (!activePath) {
      setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const activeEl = linkRefs.current[activePath];
    if (!activeEl) {
      return;
    }
    setIndicator({
      left: activeEl.offsetLeft,
      top: activeEl.offsetTop,
      width: activeEl.offsetWidth,
      height: activeEl.offsetHeight,
      visible: true,
    });
  }, [activePath]);

  useLayoutEffect(() => {
    updateIndicator();
  }, [updateIndicator]);

  useEffect(() => {
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [updateIndicator]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  const isLoginPage = location.pathname === '/login';

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.leftGroup}>
            <Link to="/" className={styles.brand}>
              <BrandMark size={24} />
              <span>temu.in</span>
            </Link>

            <nav ref={navRef} className={styles.nav} aria-label="Navigasi utama">
              <span
                className={styles.activeIndicator}
                aria-hidden="true"
                style={{
                  width: indicator.width,
                  height: indicator.height,
                  opacity: indicator.visible ? 1 : 0,
                  transform: `translate3d(${indicator.left}px, ${indicator.top}px, 0)`,
                }}
              />
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  ref={(el) => {
                    linkRefs.current[item.to] = el;
                  }}
                  className={({ isActive }) =>
                    isActive
                      ? `${styles.navLink} ${styles.navLinkActive}`
                      : styles.navLink
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className={styles.actions}>
            {user ? (
              <>
                <span className={styles.userChip}>{user.name}</span>
                <button
                  type="button"
                  onClick={logout}
                  className={styles.btnSecondary}
                >
                  Keluar
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className={
                  isLoginPage
                    ? `${styles.btnSecondary} ${styles.btnSecondaryActive}`
                    : styles.btnSecondary
                }
              >
                Masuk
              </Link>
            )}
            <Link to="/items/new" className={styles.btnPrimary}>
              + Buat Laporan
            </Link>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div key={location.pathname} className={styles.pageTransition}>
          <Outlet />
        </div>
      </main>

      <footer className={styles.footer}>
        <small className={styles.footerText}>
          temu.in © 2026 · Lost &amp; Found
        </small>
      </footer>
    </div>
  );
}
