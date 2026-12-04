import type { Category, ItemType } from '../types';
import styles from '../styles/ItemFilterBar.module.css';

export interface ItemFilterBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  type: ItemType | '';
  onTypeChange: (value: ItemType | '') => void;
  categoryId: number | '';
  onCategoryChange: (value: number | '') => void;
  categories: Category[];
}

function ChevronDownIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      className={styles.chevron}
      aria-hidden="true"
    >
      <path
        d="M4 6L8 10L12 6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ItemFilterBar({
  query,
  onQueryChange,
  type,
  onTypeChange,
  categoryId,
  onCategoryChange,
  categories,
}: ItemFilterBarProps) {
  return (
    <div className={styles.filterBar} role="search">
      <input
        type="search"
        className={styles.searchInput}
        placeholder="Cari nama barang, kategori, atau lokasi..."
        aria-label="Cari nama barang, kategori, atau lokasi"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />

      <div className={styles.selectWrapper}>
        <select
          className={styles.select}
          aria-label="Filter status barang"
          value={type}
          onChange={(e) => onTypeChange(e.target.value as ItemType | '')}
        >
          <option value="">Semua status</option>
          <option value="LOST">Hilang</option>
          <option value="FOUND">Ditemukan</option>
        </select>
        <ChevronDownIcon />
      </div>

      <div className={styles.selectWrapper}>
        <select
          className={styles.select}
          aria-label="Filter kategori barang"
          value={categoryId}
          onChange={(e) =>
            onCategoryChange(e.target.value ? Number(e.target.value) : '')
          }
        >
          <option value="">Semua kategori</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <ChevronDownIcon />
      </div>
    </div>
  );
}
