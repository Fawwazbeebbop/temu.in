import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * TODO (UI Figma): Ganti kerangka navigasi polos ini dengan komponen Navbar & Footer
 * sesuai halaman Mockup Figma Temu.in (Dashboard | Cari Barang | Laporan Saya | Klaim | Profil | Masuk | + Buat Laporan).
 */
export function Layout() {
  const { user, logout } = useAuth();

  return (
    <div>
      <header>
        <nav>
          <strong>Temu.in</strong> | <Link to="/">Dashboard</Link> |{' '}
          <Link to="/items">Cari Barang</Link> |{' '}
          <Link to="/my-reports">Laporan Saya</Link> |{' '}
          <Link to="/claims">Klaim</Link> | <Link to="/profile">Profil</Link> |{' '}
          <Link to="/items/new">+ Buat Laporan</Link> |{' '}
          {user ? (
            <>
              <span>({user.name})</span>{' '}
              <button type="button" onClick={logout}>
                Keluar
              </button>
            </>
          ) : (
            <Link to="/login">Masuk</Link>
          )}
        </nav>
        <hr />
      </header>

      <main>
        <Outlet />
      </main>

      <footer>
        <hr />
        <small>temu.in © 2026 · Lost &amp; Found</small>
      </footer>
    </div>
  );
}
