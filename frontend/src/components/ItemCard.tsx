import { useState } from 'react';
import { Link } from 'react-router-dom';
import { resolveAssetUrl } from '../api/client';
import type { Item } from '../types';
import styles from '../styles/ItemCard.module.css';

export interface ItemCardProps {
  item: Item;
}

function formatEventDate(value: string): string {
  if (!value) return '-';
  // Backend may return ISO datetime or YYYY-MM-DD
  return value.length >= 10 ? value.slice(0, 10) : value;
}

function PlaceholderIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="8.5" cy="10" r="1.5" fill="currentColor" />
      <path
        d="M5 17L10 12.5L13.5 15.5L16.5 13L19 17"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ItemCard({ item }: ItemCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc = resolveAssetUrl(item.imageUrl);
  const isFound = item.type === 'FOUND';

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        {imageSrc && !imageFailed ? (
          <img
            src={imageSrc}
            alt={item.name}
            className={styles.image}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className={styles.placeholder}>
            <PlaceholderIcon />
            <span>Tanpa Foto</span>
          </div>
        )}

        <span
          className={`${styles.badge} ${
            isFound ? styles.badgeFound : styles.badgeLost
          }`}
        >
          {isFound ? 'Ditemukan' : 'Hilang'}
        </span>
      </div>

      <div className={styles.body}>
        <p className={styles.category}>
          {item.category?.name ?? 'LAINNYA'}
        </p>
        <h3 className={styles.title} title={item.name}>
          {item.name}
        </h3>
        <p className={styles.meta}>{item.location}</p>
        <p className={styles.meta}>{formatEventDate(item.eventDate)}</p>

        <Link to={`/items/${item.id}`} className={styles.detailButton}>
          Lihat Detail →
        </Link>
      </div>
    </article>
  );
}
