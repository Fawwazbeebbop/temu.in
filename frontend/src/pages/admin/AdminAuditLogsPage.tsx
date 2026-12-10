import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAdminAuditLogs } from '../../api/admin';
import { extractApiErrorMessage } from '../../api/client';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { Dropdown, type DropdownOption } from '../../components/Dropdown';
import { Skeleton } from '../../components/Skeleton';
import { useModal } from '../../context/ModalContext';
import type { AdminAuditLog } from '../../types';
import { formatDisplayDate } from '../../utils/date';
import styles from '../../styles/AdminPages.module.css';

const PAGE_LIMIT = 15;

const ACTION_OPTIONS: DropdownOption[] = [
  { value: '', label: 'Semua aktivitas' },
  { value: 'UPDATE_USER_ROLE', label: 'Ubah Role Pengguna' },
  { value: 'UPDATE_USER_STATUS', label: 'Ubah Status Akun' },
  { value: 'APPROVE_CLAIM', label: 'Setujui Klaim' },
  { value: 'REJECT_CLAIM', label: 'Tolak Klaim' },
  { value: 'UPDATE_ITEM', label: 'Edit Laporan' },
  { value: 'DELETE_ITEM', label: 'Hapus Laporan' },
  { value: 'CREATE_CATEGORY', label: 'Tambah Kategori' },
  { value: 'UPDATE_CATEGORY', label: 'Ubah Kategori' },
  { value: 'DELETE_CATEGORY', label: 'Hapus Kategori' },
];

export function AdminAuditLogsPage() {
  const { showError } = useModal();
  const [logs, setLogs] = useState<AdminAuditLog[]>([]);
  const [action, setAction] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const reload = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setHasError(false);

    void getAdminAuditLogs({
      page,
      limit: PAGE_LIMIT,
      action,
    })
      .then((res) => {
        if (!cancelled) {
          setLogs(res.data);
          setTotal(res.meta.total);
          setTotalPages(res.meta.totalPages);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setHasError(true);
          setLogs([]);
          showError({
            title: 'Gagal Memuat Log Aktivitas',
            message: extractApiErrorMessage(
              err,
              'Riwayat aktivitas admin tidak dapat dimuat.',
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
  }, [page, action, reloadTick, reload, showError]);

  return (
    <section className={styles.page} aria-labelledby="admin-audit-heading">
      <AdminPageHeader
        headingId="admin-audit-heading"
        title="Log Aktivitas Admin"
        subtitle="Audit trail perubahan role, status akun, moderasi laporan, klaim, dan kategori."
        actions={
          <Link
            to="/admin/users"
            className={`${styles.btnOutline} ${styles.btnOutlineLg}`}
          >
            ← Kembali ke Pengguna
          </Link>
        }
      />

      <div className={styles.card}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.cardTitle}>Riwayat Aktivitas ({total})</h2>
          <div className={styles.filterSlot}>
            <Dropdown
              ariaLabel="Filter jenis aktivitas"
              value={action}
              onChange={(val) => {
                setAction(val);
                setPage(1);
              }}
              options={ACTION_OPTIONS}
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
            <p className={styles.emptyTitle}>Gagal memuat log aktivitas</p>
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
        ) : logs.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyTitle}>Belum ada aktivitas tercatat</p>
            <p className={styles.emptyDescription}>
              Setiap aksi administratif penting akan otomatis tercatat di sini.
            </p>
          </div>
        ) : (
          <>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Admin</th>
                    <th>Aksi</th>
                    <th>Target</th>
                    <th>Detail</th>
                    <th>Tanggal</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((entry) => (
                    <tr key={entry.id}>
                      <td className={styles.cellMuted}>
                        #{String(entry.id).padStart(3, '0')}
                      </td>
                      <td>
                        <span className={styles.cellPrimary}>
                          {entry.adminEmail}
                        </span>
                      </td>
                      <td>
                        <span className={`${styles.badge} ${styles.badgeAdmin}`}>
                          {entry.action}
                        </span>
                      </td>
                      <td className={styles.cellMuted}>
                        {entry.targetType}
                        {entry.targetId ? ` #${entry.targetId}` : ''}
                      </td>
                      <td>{entry.details ?? '-'}</td>
                      <td className={styles.cellMuted}>
                        {formatDisplayDate(entry.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className={styles.pagination}>
              <p className={styles.paginationInfo}>
                Halaman {page} dari {totalPages} · Total {total} log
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
