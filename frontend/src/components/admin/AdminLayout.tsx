import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ADMIN_NAV_ITEMS } from '../../utils/navigation';
import { BrandMark } from '../BrandMark';
import styles from '../../styles/AdminLayout.module.css';

export function AdminLayout() {
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className={styles.shell}>
      {drawerOpen && (
        <div
          className={styles.backdrop}
          aria-hidden="true"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <aside
        className={
          drawerOpen
            ? `${styles.sidebar} ${styles.sidebarOpen}`
            : styles.sidebar
        }
        aria-label="Sidebar Admin"
      >
        <div className={styles.sidebarHeader}>
          <Link
            to="/admin"
            className={styles.brandLink}
            aria-label="Dashboard Admin temu.in"
          >
            <BrandMark height={32} />
          </Link>
          <button
            type="button"
            className={styles.closeDrawerBtn}
            aria-label="Tutup menu admin"
            onClick={() => setDrawerOpen(false)}
          >
            ✕
          </button>
        </div>

        <p className={styles.sectionLabel}>Admin Panel</p>

        <nav className={styles.nav} aria-label="Navigasi Admin">
          {ADMIN_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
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

        <div className={styles.sidebarFooter}>

          <button
            type="button"
            onClick={handleLogout}
            className={styles.sidebarLogoutBtn}
          >
            Keluar
          </button>
        </div>
      </aside>

      <div className={styles.contentColumn}>
        <header className={styles.mobileBar}>
          <button
            type="button"
            className={styles.menuButton}
            aria-label="Buka menu navigasi admin"
            onClick={() => setDrawerOpen(true)}
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M3 5.5H17M3 10H17M3 14.5H17"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <Link
            to="/admin"
            className={styles.brandLink}
            aria-label="Dashboard Admin temu.in"
          >
            <BrandMark height={26} />
          </Link>
        </header>

        <main className={styles.main}>
          <div key={location.pathname} className={styles.pageTransition}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
