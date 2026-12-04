import { Link } from 'react-router-dom';
import { HeroBanner } from '../components/HeroBanner';
import { ItemCatalogGrid } from '../components/ItemCatalogGrid';
import { ItemFilterBar } from '../components/ItemFilterBar';
import { useItemCatalog } from '../hooks/useItemCatalog';
import styles from '../styles/DashboardPage.module.css';

const RECENT_ITEMS_LIMIT = 6;

export function DashboardPage() {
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
  } = useItemCatalog(RECENT_ITEMS_LIMIT);

  return (
    <div className={styles.page}>
      <HeroBanner />

      <section
        className={styles.recentSection}
        aria-labelledby="recent-reports-heading"
      >
        <div className={styles.sectionHeader}>
          <h2 id="recent-reports-heading" className={styles.sectionTitle}>
            Laporan terbaru
          </h2>
          <Link to="/items" className={styles.viewAllLink}>
            Lihat semua →
          </Link>
        </div>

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
          skeletonCount={RECENT_ITEMS_LIMIT}
          errorTitle="Gagal memuat laporan terbaru"
          emptyDescription="Jadilah yang pertama membuat laporan barang hilang atau ditemukan."
          onRetry={retry}
          onResetFilters={resetFilters}
        />
      </section>
    </div>
  );
}
