import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteItem, getMyItems } from '../api/items';
import { Skeleton } from '../components/Skeleton';
import { useModal } from '../context/ModalContext';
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
  const { confirmDelete, showSuccess, showError } = useModal();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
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
          showError({
            title: 'Gagal Memuat Laporan',
            message:
              'Daftar laporan Anda tidak dapat dimuat. Periksa koneksi server lalu coba lagi.',
            onRetry: reloadMine,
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
  }, [reloadTick, reloadMine, showError]);

  function handleDelete(targetItem: Item) {
    confirmDelete({
      title: 'Hapus Laporan?',
      message: `Laporan "${targetItem.name}" akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan.`,
      confirmLabel: 'Hapus',
      busyLabel: 'Menghapus...',
      onConfirm: async () => {
        setDeletingId(targetItem.id);
        try {
          await deleteItem(targetItem.id);
          setItems((prev) => prev.filter((item) => item.id !== targetItem.id));
          showSuccess({
            title: 'Laporan Dihapus',
            message: `Laporan "${targetItem.name}" berhasil dihapus.`,
          });
        } catch {
          showError({
            title: 'Gagal Menghapus Laporan',
            message: `Laporan "${targetItem.name}" gagal dihapus. Silakan coba lagi.`,
          });
        } finally {
          setDeletingId(null);
        }
      },
    });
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
          <Link
            to="/items/new"
            state={{ fromNav: '/my-reports' }}
            className={styles.createButton}
          >
            + Buat Laporan
          </Link>
        </div>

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
                      state={{ fromNav: '/my-reports' }}
                      className={styles.actionOutline}
                    >
                      Detail
                    </Link>
                    <Link
                      to={`/items/${item.id}/edit`}
                      state={{ fromNav: '/my-reports' }}
                      className={styles.actionOutline}
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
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
