import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getHomePathForRole } from '../utils/auth';

export function NotFoundPage() {
  const { user } = useAuth();
  const homePath = user ? getHomePathForRole(user.role) : '/';

  return (
    <section
      aria-labelledby="not-found-heading"
      style={{
        minHeight: '70vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        style={{
          maxWidth: 460,
          width: '100%',
          backgroundColor: '#ffffff',
          border: '1px solid var(--color-border)',
          borderRadius: 16,
          padding: 32,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            padding: '4px 12px',
            borderRadius: 9999,
            backgroundColor: 'var(--color-surface-tint)',
            color: 'var(--color-primary)',
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          404
        </span>
        <h1
          id="not-found-heading"
          style={{
            margin: 0,
            fontSize: 22,
            fontWeight: 800,
            color: '#0f172a',
          }}
        >
          Halaman Tidak Ditemukan
        </h1>
        <p
          style={{
            margin: 0,
            fontSize: 14,
            color: '#64748b',
            lineHeight: 1.5,
          }}
        >
          Alamat yang Anda tuju tidak tersedia atau telah dipindahkan.
        </p>
        <Link
          to={homePath}
          style={{
            marginTop: 8,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: 40,
            padding: '0 18px',
            borderRadius: 10,
            backgroundColor: 'var(--color-primary)',
            color: '#ffffff',
            fontSize: 13.5,
            fontWeight: 600,
          }}
        >
          Kembali ke Beranda
        </Link>
      </div>
    </section>
  );
}
