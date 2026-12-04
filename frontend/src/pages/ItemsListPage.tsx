import { ItemCatalogGrid } from '../components/ItemCatalogGrid';
import { ItemFilterBar } from '../components/ItemFilterBar';
import { useItemCatalog } from '../hooks/useItemCatalog';
import styles from '../styles/ItemsListPage.module.css';

const ITEMS_LIMIT = 24;

export function ItemsListPage() {
  const {
    items,
    categories,
    q,
    setQ,
    type,
    setType,
    categoryId,
    setCategoryId,
    loading,
    hasError,
    hasActiveFilters,
    resetFilters,
    retry,
  } = useItemCatalog(ITEMS_LIMIT);

  return (
    <section className={styles.page} aria-labelledby="items-list-heading">
      <header className={styles.header}>
        <h1 id="items-list-heading" className={styles.title}>
          Cari Barang
        </h1>
        <p className={styles.subtitle}>
          Temukan laporan barang hilang dan ditemukan.
        </p>
      </header>

      <ItemFilterBar
        query={q}
        onQueryChange={setQ}
        type={type}
        onTypeChange={setType}
        categoryId={categoryId}
        onCategoryChange={setCategoryId}
        categories={categories}
      />

      <ItemCatalogGrid
        items={items}
        loading={loading}
        hasError={hasError}
        hasActiveFilters={hasActiveFilters}
        skeletonCount={6}
        errorTitle="Gagal memuat daftar barang"
        emptyTitle="Tidak ada barang yang ditemukan"
        emptyDescription="Belum ada laporan barang hilang atau ditemukan saat ini."
        onRetry={retry}
        onResetFilters={resetFilters}
      />
    </section>
  );
}
