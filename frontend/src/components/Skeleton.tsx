import type { CSSProperties } from 'react';
import styles from '../styles/Skeleton.module.css';

export interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
  className?: string;
}

export function Skeleton({
  width = '100%',
  height = 16,
  borderRadius = 6,
  className,
}: SkeletonProps) {
  const inlineStyle: CSSProperties = {
    width,
    height,
    borderRadius,
  };

  return (
    <span
      className={
        className ? `${styles.skeleton} ${className}` : styles.skeleton
      }
      style={inlineStyle}
      aria-hidden="true"
    />
  );
}

export function PageLoadingSkeleton() {
  return (
    <div
      className={styles.pageSkeleton}
      aria-busy="true"
      aria-label="Memuat halaman"
    >
      <div className={styles.pageSkeletonHeader}>
        <Skeleton width={220} height={28} borderRadius={8} />
        <Skeleton width={320} height={14} borderRadius={6} />
      </div>
      <div className={styles.pageSkeletonCard}>
        <Skeleton width={140} height={38} borderRadius={8} />
        <Skeleton width="100%" height={56} borderRadius={10} />
        <Skeleton width="100%" height={56} borderRadius={10} />
      </div>
    </div>
  );
}
