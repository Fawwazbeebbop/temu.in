import type { Item } from '../types';
import { ItemCard } from './ItemCard';
import { Skeleton } from './Skeleton';
import styles from '../styles/ItemCatalogGrid.module.css';

export interface ItemCatalogGridProps {
  items: Item[];
  loading: boolean;
  hasError: boolean;
  hasActiveFilters: boolean;
  skeletonCount?: number;
  errorTitle?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  onRetry: () => void;
  onResetFilters: () => void;
}

export function ItemCatalogGrid({
  items,
  loading,
  hasError,
  hasActiveFilters,
  skeletonCount = 6,
  errorTitle = 'Gagal memuat laporan',
  emptyTitle = 'Belum ada laporan yang cocok',
  emptyDescription = 'Belum ada laporan barang hilang atau ditemukan.',
  onRetry,
  onResetFilters,
}: ItemCatalogGridProps) {
  if (loading) {
    return (
      <div className={styles.grid} aria-busy="true" aria-label="Memuat laporan">
        {Array.from({ length: skeletonCount }, (_, index) => (
          <div key={index} className={styles.skeletonCard}>
            <div className={styles.skeletonMedia}>
              <Skeleton width="100%" height="100%" borderRadius={0} />
            </div>
            <div className={styles.skeletonBody}>
              <Skeleton width="34%" height={10} borderRadius={4} />
              <Skeleton width="72%" height={16} borderRadius={4} />
              <Skeleton width="52%" height={12} borderRadius={4} />
              <Skeleton width="100%" height={36} borderRadius={8} className={styles.skeletonBtnOffset} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (hasError) {
    return (
      <div className={styles.stateBox} role="alert">
        <p className={styles.stateTitle}>{errorTitle}</p>
        <p className={styles.stateDescription}>
          Periksa koneksi server lalu coba muat ulang.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className={styles.stateButton}
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className={styles.stateBox}>
        <p className={styles.stateTitle}>{emptyTitle}</p>
        <p className={styles.stateDescription}>
          {hasActiveFilters
            ? 'Coba ubah kata kunci pencarian atau reset filter yang aktif.'
            : emptyDescription}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className={styles.stateButton}
          >
            Reset Filter
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={styles.grid}>
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </div>
  );
}
