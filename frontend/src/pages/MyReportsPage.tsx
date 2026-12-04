import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteItem, getMyItems } from '../api/items';
import { Skeleton } from '../components/Skeleton';
import type { Item } from '../types';
import styles from '../styles/MyReportsPage.module.css';

function MyReportsSkeleton() {
  return (
    <div className={styles.skeletonList} aria-busy="true" aria-label="Memuat laporan">
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className={styles.skeletonRow}>
          <div className={styles.skeletonLeft}>
            <Skeleton width={160} height={16} borderRadius={4} />
            <Skeleton width={120} height={14} borderRadius={4} />
          </div>
          <div className={styles.skeletonActions}>
            <Skeleton width={64} height={32} borderRadius={8} />
            <Skeleton width={56} height={32} borderRadius={8} />
            <Skeleton width={68} height={32} borderRadius={8} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MyReportsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const reloadMine = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setHasError(false);

    void getMyItems()
      .then((data) => {
        if (!cancelled) {
          setItems(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHasError(true);
          setItems([]);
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
  }, [reloadTick]);

  async function handleDelete(id: number) {
    if (!window.confirm('Hapus laporan ini?')) return;
    setActionError(null);
    setDeletingId(id);
    try {
      await deleteItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setActionError('Gagal menghapus laporan. Silakan coba lagi.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className={styles.page} aria-labelledby="my-reports-heading">
      <header className={styles.header}>
        <h1 id="my-reports-heading" className={styles.title}>
          Laporan Saya
        </h1>
        <p className={styles.subtitle}>
          Kelola laporan barang yang telah Anda buat.
        </p>
      </header>

      <div className={styles.card}>
        <div className={styles.toolbar}>
          <Link to="/items/new" className={styles.createButton}>
            + Buat Laporan
          </Link>
        </div>

        {actionError && (
          <p className={styles.errorBanner} role="alert">
            {actionError}
          </p>
        )}

        {loading ? (
          <MyReportsSkeleton />
        ) : hasError ? (
          <div className={styles.stateBox} role="alert">
            <p className={styles.stateTitle}>Gagal memuat laporan Anda</p>
            <p className={styles.stateDescription}>
              Periksa koneksi server lalu coba muat ulang.
            </p>
            <button
              type="button"
              onClick={reloadMine}
              className={styles.retryButton}
            >
              Coba Lagi
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className={styles.stateBox}>
            <p className={styles.stateTitle}>Anda belum membuat laporan</p>
            <p className={styles.stateDescription}>
              Klik tombol &ldquo;+ Buat Laporan&rdquo; di atas untuk melaporkan barang
              hilang atau ditemukan.
            </p>
          </div>
        ) : (
          <ul className={styles.list}>
            {items.map((item) => {
              const isFound = item.type === 'FOUND';
              const isDeleting = deletingId === item.id;

              return (
                <li key={item.id} className={styles.row}>
                  <div className={styles.rowInfo}>
                    <h2 className={styles.itemName}>{item.name}</h2>
                    <div className={styles.rowMeta}>
                      <span
                        className={`${styles.badge} ${
                          isFound ? styles.badgeFound : styles.badgeLost
                        }`}
                      >
                        {isFound ? 'Ditemukan' : 'Hilang'}
                      </span>
                      <span className={styles.location}>{item.location}</span>
                    </div>
                  </div>

                  <div className={styles.rowActions}>
                    <Link
                      to={`/items/${item.id}`}
                      className={styles.actionOutline}
                    >
                      Detail
                    </Link>
                    <Link
                      to={`/items/${item.id}/edit`}
                      className={styles.actionOutline}
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleDelete(item.id)}
                      disabled={isDeleting}
                      className={styles.actionDanger}
                    >
                      {isDeleting ? 'Menghapus...' : 'Hapus'}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
