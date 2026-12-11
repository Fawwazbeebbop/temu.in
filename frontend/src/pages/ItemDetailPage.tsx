import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { extractApiErrorMessage, resolveAssetUrl } from '../api/client';
import { deleteItem, getItemById } from '../api/items';
import { ImagePlaceholder } from '../components/ImagePlaceholder';
import { Skeleton } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';
import {
  findDemoItemById,
  isNetworkUnavailableError,
} from '../data/demoCatalog';
import type { Item } from '../types';
import { formatEventDate } from '../utils/date';
import { readFromNav, readReturnTo } from '../utils/navigation';
import styles from '../styles/ItemDetailPage.module.css';

function ItemDetailSkeleton() {
  return (
    <div
      className={styles.card}
      aria-busy="true"
      aria-label="Memuat detail barang"
    >
      <div className={styles.mediaWrap}>
        <Skeleton width="100%" height="100%" borderRadius={12} />
      </div>
      <div className={styles.skeletonDetails}>
        <Skeleton width={88} height={24} borderRadius={9999} />
        <Skeleton width="70%" height={30} borderRadius={8} />
        <Skeleton width="42%" height={14} borderRadius={6} />
        <div className={styles.skeletonBlock}>
          <Skeleton width={120} height={14} borderRadius={4} />
          <Skeleton width="55%" height={14} borderRadius={4} />
        </div>
        <div className={styles.skeletonBlock}>
          <Skeleton width={130} height={14} borderRadius={4} />
          <Skeleton width="90%" height={14} borderRadius={4} />
          <Skeleton width="68%" height={14} borderRadius={4} />
        </div>
        <Skeleton width={132} height={40} borderRadius={8} />
      </div>
    </div>
  );
}

export function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const routeLocation = useLocation();
  const isAdminRoute = routeLocation.pathname.startsWith('/admin');
  const fromNav = readFromNav(routeLocation.state);
  const returnTo = readReturnTo(routeLocation.state);
  const backPath = returnTo ?? fromNav ?? (isAdminRoute ? '/admin/items' : '/items');

  const { user, isAdmin } = useAuth();
  const { confirmDelete, showSuccess, showError } = useModal();

  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  const retryLoad = useCallback(() => {
    setRetryTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setItem(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setHasError(false);
    setImageFailed(false);

    void getItemById(id)
      .then((data) => {
        if (!cancelled) {
          setItem(data);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          if (isNetworkUnavailableError(err)) {
            const fallbackItem = findDemoItemById(id);
            if (fallbackItem) {
              setItem(fallbackItem);
              return;
            }
          }
          setHasError(true);
          setItem(null);
          showError({
            title: 'Gagal Memuat Detail',
            message: 'Detail laporan barang tidak dapat dimuat saat ini.',
            onRetry: retryLoad,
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
  }, [id, retryTick, retryLoad, showError]);

  const imageSrc = item ? resolveAssetUrl(item.imageUrl) : null;
  const canManage = Boolean(
    user && item && (user.id === item.reporterId || isAdmin),
  );
  const canClaim = Boolean(
    !isAdminRoute &&
      item &&
      item.type === 'FOUND' &&
      item.status === 'OPEN' &&
      user?.id !== item.reporterId,
  );

  function handleDelete() {
    if (!item) return;
    const target = item;
    confirmDelete({
      title: 'Hapus Laporan?',
      message: `Laporan "${target.name}" akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan.`,
      confirmLabel: 'Hapus',
      busyLabel: 'Menghapus...',
      onConfirm: async () => {
        setIsDeleting(true);
        try {
          await deleteItem(target.id);
          navigate(backPath, { replace: true });
          showSuccess({
            title: 'Laporan Dihapus',
            message: `Laporan "${target.name}" berhasil dihapus.`,
          });
        } catch (err: unknown) {
          showError({
            title: 'Gagal Menghapus Laporan',
            message: extractApiErrorMessage(
              err,
              'Terjadi kendala saat menghapus laporan.',
            ),
          });
        } finally {
          setIsDeleting(false);
        }
      },
    });
  }

  return (
    <section className={styles.page} aria-labelledby="item-detail-heading">
      <Link to={backPath} className={styles.backLink}>
        ← Kembali ke daftar
      </Link>

      {loading ? (
        <ItemDetailSkeleton />
      ) : hasError ? (
        <div className={styles.stateCard} role="alert">
          <p className={styles.stateTitle}>Gagal memuat detail laporan</p>
          <p className={styles.stateDescription}>
            Laporan tidak dapat dimuat saat ini atau tidak tersedia.
          </p>
          <button
            type="button"
            onClick={retryLoad}
            className={styles.stateAction}
          >
            Coba Lagi
          </button>
        </div>
      ) : !item ? (
        <div className={styles.stateCard}>
          <p className={styles.stateTitle}>Laporan tidak ditemukan</p>
          <p className={styles.stateDescription}>
            Laporan barang yang Anda cari mungkin sudah dihapus.
          </p>
          <Link
            to={isAdminRoute ? '/admin/items' : '/items'}
            className={styles.stateAction}
          >
            Lihat Semua Barang
          </Link>
        </div>
      ) : (
        <article className={styles.card}>
          <div className={styles.mediaWrap}>
            {imageSrc && !imageFailed ? (
              <img
                src={imageSrc}
                alt={item.name}
                className={styles.image}
                onError={() => setImageFailed(true)}
              />
            ) : (
              <ImagePlaceholder className={styles.placeholder} iconSize={36} />
            )}
          </div>

          <div className={styles.details}>
            <div className={styles.badges}>
              <span
                className={`${styles.badge} ${
                  item.type === 'FOUND' ? styles.badgeFound : styles.badgeLost
                }`}
              >
                {item.type === 'FOUND' ? 'Ditemukan' : 'Hilang'}
              </span>
              {item.status === 'CLAIMED' && (
                <span className={`${styles.badge} ${styles.badgeClaimed}`}>
                  Sudah Diklaim
                </span>
              )}
            </div>

            <h1 id="item-detail-heading" className={styles.title}>
              {item.name}
            </h1>
            <p className={styles.metaLine}>
              {item.category?.name ?? 'Lainnya'} ·{' '}
              {formatEventDate(item.eventDate)}
            </p>

            <div className={styles.infoBlock}>
              <h2 className={styles.infoHeading}>Lokasi kejadian</h2>
              <p className={styles.infoText}>{item.location}</p>
            </div>

            <div className={styles.infoBlock}>
              <h2 className={styles.infoHeading}>Deskripsi barang</h2>
              <p className={styles.infoText}>{item.description}</p>
            </div>

            {(canClaim || canManage) && (
              <div className={styles.actionsRow}>
                {canClaim && (
                  <Link
                    to={`/items/${item.id}/claim`}
                    state={fromNav ? { fromNav } : undefined}
                    className={styles.claimButton}
                  >
                    Ajukan Klaim
                  </Link>
                )}

                {canManage && (
                  <>
                    <Link
                      to={
                        isAdminRoute
                          ? `/admin/items/${item.id}/edit`
                          : `/items/${item.id}/edit`
                      }
                      state={{
                        ...(fromNav ? { fromNav } : {}),
                        ...(returnTo ? { returnTo } : {}),
                      }}
                      className={styles.editButton}
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={handleDelete}
                      className={styles.deleteButton}
                    >
                      {isDeleting ? 'Menghapus...' : 'Hapus'}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </article>
      )}
    </section>
  );
}
