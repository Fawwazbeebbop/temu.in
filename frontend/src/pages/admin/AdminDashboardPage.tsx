import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getAdminItems,
  getAdminStats,
  type AdminStats,
} from '../../api/admin';
import { extractApiErrorMessage } from '../../api/client';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { Skeleton } from '../../components/Skeleton';
import { useModal } from '../../context/ModalContext';
import type { Item } from '../../types';
import { formatDisplayDate } from '../../utils/date';
import styles from '../../styles/AdminPages.module.css';

const RECENT_ITEMS_LIMIT = 5;

export function AdminDashboardPage() {
  const { showError } = useModal();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentItems, setRecentItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const reload = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setHasError(false);

    void Promise.all([
      getAdminStats(),
      getAdminItems({ page: 1, limit: RECENT_ITEMS_LIMIT, sort: 'newest' }),
    ])
      .then(([statsData, itemsRes]) => {
        if (!cancelled) {
          setStats(statsData);
          setRecentItems(itemsRes.data);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setHasError(true);
          setStats(null);
          setRecentItems([]);
          showError({
            title: 'Gagal Memuat Dashboard',
            message: extractApiErrorMessage(
              err,
              'Ringkasan statistik dan laporan terbaru tidak dapat dimuat.',
            ),
            onRetry: reload,
          });
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reloadTick, reload, showError]);

  const statCards = [
    {
      label: 'Total laporan',
      value: stats ? stats.items.total : '—',
      hint: 'Semua laporan',
    },
    {
      label: 'Barang hilang',
      value: stats ? stats.items.lost : '—',
      hint: 'Status hilang',
    },
    {
      label: 'Barang ditemukan',
      value: stats ? stats.items.found : '—',
      hint: 'Status ditemukan',
    },
    {
      label: 'Klaim diproses',
      value: stats ? stats.claims.pending : '—',
      hint: 'Perlu ditinjau',
    },
  ];

  return (
    <section className={styles.page} aria-labelledby="admin-dashboard-heading">
      <AdminPageHeader
        headingId="admin-dashboard-heading"
        title="Dashboard Admin"
        subtitle="Pantau aktivitas dan laporan pada platform temu.in."
      />

      <div className={styles.statsGrid}>
        {loading
          ? statCards.map((card) => (
              <article key={card.label} className={styles.statCard} aria-busy="true">
                <p className={styles.statLabel}>{card.label}</p>
                <Skeleton width={48} height={32} borderRadius={8} />
                <p className={styles.statHint}>{card.hint}</p>
              </article>
            ))
          : statCards.map((card) => (
              <article key={card.label} className={styles.statCard}>
                <p className={styles.statLabel}>{card.label}</p>
                <p className={styles.statValue}>{card.value}</p>
                <p className={styles.statHint}>{card.hint}</p>
              </article>
            ))}
      </div>

      <div className={styles.dashboardSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Laporan terbaru</h2>
          <Link
            to="/admin/items"
            className={`${styles.btnOutline} ${styles.btnOutlineLg}`}
          >
            Lihat semua
          </Link>
        </div>

        <div className={styles.tableWrap}>
          {loading ? (
            <div style={{ padding: 20 }} className={styles.skeletonList} aria-busy="true">
              <Skeleton width="100%" height={44} borderRadius={10} />
              <Skeleton width="100%" height={44} borderRadius={10} />
              <Skeleton width="100%" height={44} borderRadius={10} />
              <Skeleton width="100%" height={44} borderRadius={10} />
            </div>
          ) : hasError ? (
            <div className={styles.emptyState} role="alert">
              <p className={styles.emptyTitle}>Gagal memuat data dashboard</p>
              <p className={styles.emptyDescription}>
                Periksa koneksi server lalu coba muat ulang.
              </p>
              <button
                type="button"
                onClick={reload}
                className={styles.btnOutline}
              >
                Coba Lagi
              </button>
            </div>
          ) : recentItems.length === 0 ? (
            <div className={styles.emptyState}>
              <p className={styles.emptyTitle}>Belum ada laporan masuk</p>
              <p className={styles.emptyDescription}>
                Laporan barang hilang atau ditemukan yang dibuat pengguna akan
                tampil di sini.
              </p>
            </div>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nama barang</th>
                  <th>Lokasi</th>
                  <th>Tanggal</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {recentItems.map((item) => (
                  <tr key={item.id}>
                    <td className={styles.cellMuted}>
                      #{String(item.id).padStart(3, '0')}
                    </td>
                    <td>
                      <span className={styles.cellPrimary}>{item.name}</span>
                    </td>
                    <td>{item.location}</td>
                    <td className={styles.cellMuted}>
                      {formatDisplayDate(item.eventDate)}
                    </td>
                    <td>
                      <span className={styles.cellStatusText}>
                        {item.type === 'FOUND' ? 'Ditemukan' : 'Hilang'}
                      </span>
                    </td>
                    <td>
                      <Link
                        to={`/admin/items/${item.id}`}
                        state={{ returnTo: '/admin' }}
                        className={styles.btnOutline}
                      >
                        Detail
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
