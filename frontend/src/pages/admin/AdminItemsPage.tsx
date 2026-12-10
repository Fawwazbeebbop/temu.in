import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAdminItems } from '../../api/admin';
import { getCategories } from '../../api/categories';
import { extractApiErrorMessage } from '../../api/client';
import { deleteItem } from '../../api/items';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { Dropdown, type DropdownOption } from '../../components/Dropdown';
import { Skeleton } from '../../components/Skeleton';
import { useModal } from '../../context/ModalContext';
import type { Category, Item, ItemStatus, ItemType } from '../../types';
import { formatDisplayDate } from '../../utils/date';
import styles from '../../styles/AdminPages.module.css';

const PAGE_LIMIT = 10;
const SEARCH_DEBOUNCE_MS = 250;

const TYPE_OPTIONS: DropdownOption<ItemType | ''>[] = [
  { value: '', label: 'Semua jenis' },
  { value: 'LOST', label: 'Hilang' },
  { value: 'FOUND', label: 'Ditemukan' },
];

const STATUS_OPTIONS: DropdownOption<ItemStatus | ''>[] = [
  { value: '', label: 'Semua status' },
  { value: 'OPEN', label: 'Terbuka' },
  { value: 'CLAIMED', label: 'Diklaim' },
];

export function AdminItemsPage() {
  const { confirmDelete, showSuccess, showError } = useModal();
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [type, setType] = useState<ItemType | ''>('');
  const [status, setStatus] = useState<ItemStatus | ''>('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const reload = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQ(q.trim());
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [q]);

  useEffect(() => {
    let cancelled = false;
    void getCategories()
      .then((list) => {
        if (!cancelled) setCategories(list);
      })
      .catch(() => {
        if (!cancelled) setCategories([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setHasError(false);

    void getAdminItems({
      search: debouncedQ,
      type,
      status,
      categoryId,
      page,
      limit: PAGE_LIMIT,
      sort: 'newest',
    })
      .then((res) => {
        if (!cancelled) {
          setItems(res.data);
          setTotal(res.meta.total);
          setTotalPages(res.meta.totalPages);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setHasError(true);
          setItems([]);
          showError({
            title: 'Gagal Memuat Laporan',
            message: extractApiErrorMessage(
              err,
              'Daftar laporan barang tidak dapat dimuat.',
            ),
            onRetry: reload,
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
  }, [debouncedQ, type, status, categoryId, page, reloadTick, reload, showError]);

  const categoryOptions: DropdownOption[] = [
    { value: '', label: 'Semua kategori' },
    ...categories.map((cat) => ({
      value: String(cat.id),
      label: cat.name,
    })),
  ];

  function handleDelete(item: Item) {
    confirmDelete({
      title: 'Hapus Laporan Barang?',
      message: `Laporan "${item.name}" akan dihapus permanen beserta klaim terkaitnya.`,
      confirmLabel: 'Hapus',
      busyLabel: 'Menghapus...',
      onConfirm: async () => {
        setDeletingId(item.id);
        try {
          await deleteItem(item.id);
          showSuccess({
            title: 'Laporan Dihapus',
            message: `Laporan "${item.name}" berhasil dihapus.`,
          });
          reload();
        } catch (err: unknown) {
          showError({
            title: 'Gagal Menghapus Laporan',
            message: extractApiErrorMessage(
              err,
              'Terjadi kendala saat menghapus laporan.',
            ),
          });
        } finally {
          setDeletingId(null);
        }
      },
    });
  }

  return (
    <section className={styles.page} aria-labelledby="admin-items-heading">
      <AdminPageHeader
        headingId="admin-items-heading"
        title="Kelola Laporan"
        subtitle="Pantau, edit, atau hapus seluruh laporan barang hilang dan ditemukan."
        actions={
          <>
            <Link
              to="/admin/categories"
              className={`${styles.btnOutline} ${styles.btnOutlineLg}`}
            >
              Kelola Kategori
            </Link>
            <Link
              to="/admin/items/new"
              state={{ returnTo: '/admin/items' }}
              className={styles.btnPrimary}
            >
              + Buat Laporan
            </Link>
          </>
        }
      />

      <div className={styles.card}>
        <div className={styles.filtersRow} role="search">
          <div className={styles.searchWrap}>
            <input
              type="search"
              className={styles.input}
              placeholder="Cari nama barang, kategori, atau lokasi..."
              aria-label="Cari laporan barang"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <div className={styles.filterSlot}>
            <Dropdown
              ariaLabel="Filter jenis barang"
              value={type}
              onChange={(val) => {
                setType(val);
                setPage(1);
              }}
              options={TYPE_OPTIONS}
            />
          </div>

          <div className={styles.filterSlot}>
            <Dropdown
              ariaLabel="Filter status barang"
              value={status}
              onChange={(val) => {
                setStatus(val);
                setPage(1);
              }}
              options={STATUS_OPTIONS}
            />
          </div>

          <div className={styles.filterSlot}>
            <Dropdown
              ariaLabel="Filter kategori barang"
              value={categoryId === '' ? '' : String(categoryId)}
              onChange={(val) => {
                setCategoryId(val ? Number(val) : '');
                setPage(1);
              }}
              options={categoryOptions}
            />
          </div>
        </div>

        {loading ? (
          <div className={styles.skeletonList} aria-busy="true">
            <Skeleton width="100%" height={48} borderRadius={10} />
            <Skeleton width="100%" height={48} borderRadius={10} />
            <Skeleton width="100%" height={48} borderRadius={10} />
            <Skeleton width="100%" height={48} borderRadius={10} />
          </div>
        ) : hasError ? (
          <div className={styles.emptyState} role="alert">
            <p className={styles.emptyTitle}>Gagal memuat daftar laporan</p>
            <p className={styles.emptyDescription}>
              Periksa koneksi server lalu coba muat ulang.
            </p>
            <button
              type="button"
              onClick={reload}
              className={styles.btnOutline}
            >
              Coba Lagi
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyTitle}>Tidak ada laporan yang cocok</p>
            <p className={styles.emptyDescription}>
              Coba ubah filter atau kata kunci pencarian.
            </p>
          </div>
        ) : (
          <>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nama Barang</th>
                    <th>Pelapor</th>
                    <th>Lokasi</th>
                    <th>Tanggal</th>
                    <th>Jenis / Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => {
                    const isDeleting = deletingId === item.id;
                    return (
                      <tr key={item.id}>
                        <td className={styles.cellMuted}>
                          #{String(item.id).padStart(3, '0')}
                        </td>
                        <td>
                          <div className={styles.cellStack}>
                            <span className={styles.cellPrimary}>
                              {item.name}
                            </span>
                            <span className={styles.cellMuted}>
                              {item.category?.name ?? 'Lainnya'}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className={styles.cellStack}>
                            <span>{item.reporter?.name ?? '-'}</span>
                            <span className={styles.cellMuted}>
                              {item.reporter?.email ?? ''}
                            </span>
                          </div>
                        </td>
                        <td>{item.location}</td>
                        <td className={styles.cellMuted}>
                          {formatDisplayDate(item.eventDate)}
                        </td>
                        <td>
                          <div className={styles.actionsGroup}>
                            <span
                              className={`${styles.badge} ${
                                item.type === 'FOUND'
                                  ? styles.badgeFound
                                  : styles.badgeLost
                              }`}
                            >
                              {item.type === 'FOUND' ? 'Ditemukan' : 'Hilang'}
                            </span>
                            <span
                              className={`${styles.badge} ${
                                item.status === 'OPEN'
                                  ? styles.badgeOpen
                                  : styles.badgeClaimed
                              }`}
                            >
                              {item.status === 'OPEN' ? 'Terbuka' : 'Diklaim'}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className={styles.actionsGroup}>
                            <Link
                              to={`/admin/items/${item.id}`}
                              state={{ returnTo: '/admin/items' }}
                              className={styles.btnOutline}
                            >
                              Detail
                            </Link>
                            <Link
                              to={`/admin/items/${item.id}/edit`}
                              state={{ returnTo: '/admin/items' }}
                              className={styles.btnOutline}
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => handleDelete(item)}
                              className={styles.btnDanger}
                            >
                              {isDeleting ? 'Menghapus...' : 'Hapus'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className={styles.pagination}>
              <p className={styles.paginationInfo}>
                Halaman {page} dari {totalPages} · Total {total} laporan
              </p>
              <div className={styles.paginationButtons}>
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className={styles.btnOutline}
                >
                  ← Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className={styles.btnOutline}
                >
                  Berikutnya →
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
