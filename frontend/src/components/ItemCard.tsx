import { useState } from 'react';
import { Link } from 'react-router-dom';
import { resolveAssetUrl } from '../api/client';
import type { Item } from '../types';
import { formatEventDate } from '../utils/date';
import { ImagePlaceholder } from './ImagePlaceholder';
import styles from '../styles/ItemCard.module.css';

export interface ItemCardProps {
  item: Item;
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
          <ImagePlaceholder className={styles.placeholder} />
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
