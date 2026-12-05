import type { Category, ItemType } from '../types';
import { Dropdown, type DropdownOption } from './Dropdown';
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

const STATUS_OPTIONS: DropdownOption<ItemType | ''>[] = [
  { value: '', label: 'Semua status' },
  { value: 'LOST', label: 'Hilang' },
  { value: 'FOUND', label: 'Ditemukan' },
];

export function ItemFilterBar({
  query,
  onQueryChange,
  type,
  onTypeChange,
  categoryId,
  onCategoryChange,
  categories,
}: ItemFilterBarProps) {
  const categoryOptions: DropdownOption[] = [
    { value: '', label: 'Semua kategori' },
    ...categories.map((cat) => ({
      value: String(cat.id),
      label: cat.name,
    })),
  ];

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

      <div className={styles.dropdownSlot}>
        <Dropdown
          ariaLabel="Filter status barang"
          value={type}
          onChange={onTypeChange}
          options={STATUS_OPTIONS}
        />
      </div>

      <div className={styles.dropdownSlot}>
        <Dropdown
          ariaLabel="Filter kategori barang"
          value={categoryId === '' ? '' : String(categoryId)}
          onChange={(val) => onCategoryChange(val ? Number(val) : '')}
          options={categoryOptions}
        />
      </div>
    </div>
  );
}
