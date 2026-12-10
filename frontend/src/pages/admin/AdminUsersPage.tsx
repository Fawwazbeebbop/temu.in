import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getAdminUsers,
  updateAdminUserRole,
  updateAdminUserStatus,
} from '../../api/admin';
import { extractApiErrorMessage } from '../../api/client';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { Dropdown, type DropdownOption } from '../../components/Dropdown';
import { Skeleton } from '../../components/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useModal } from '../../context/ModalContext';
import type { User, UserRole } from '../../types';
import { formatDisplayDate } from '../../utils/date';
import styles from '../../styles/AdminPages.module.css';

const PAGE_LIMIT = 10;
const SEARCH_DEBOUNCE_MS = 250;

const ROLE_OPTIONS: DropdownOption<UserRole | ''>[] = [
  { value: '', label: 'Semua role' },
  { value: 'USER', label: 'User' },
  { value: 'ADMIN', label: 'Admin' },
];

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const { confirmAction, showSuccess, showError } = useModal();
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [role, setRole] = useState<UserRole | ''>('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const reload = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setHasError(false);

    void getAdminUsers({
      page,
      limit: PAGE_LIMIT,
      search: debouncedSearch,
      role,
    })
      .then((res) => {
        if (!cancelled) {
          setUsers(res.data);
          setTotal(res.meta.total);
          setTotalPages(res.meta.totalPages);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setHasError(true);
          setUsers([]);
          showError({
            title: 'Gagal Memuat Pengguna',
            message: extractApiErrorMessage(
              err,
              'Daftar pengguna tidak dapat dimuat.',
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
  }, [page, debouncedSearch, role, reloadTick, reload, showError]);

  function handleRoleChange(targetUser: User) {
    const nextRole: UserRole = targetUser.role === 'ADMIN' ? 'USER' : 'ADMIN';
    const promoting = nextRole === 'ADMIN';

    confirmAction({
      variant: promoting ? 'info' : 'warning',
      confirmTone: promoting ? 'primary' : 'danger',
      title: promoting ? 'Jadikan Admin?' : 'Turunkan ke User?',
      message: promoting
        ? `Akun "${targetUser.name}" (${targetUser.email}) akan diberikan hak akses penuh sebagai Admin.`
        : `Hak akses Admin untuk "${targetUser.name}" (${targetUser.email}) akan dicabut menjadi User biasa.`,
      confirmLabel: promoting ? 'Jadikan Admin' : 'Jadikan User',
      busyLabel: 'Menyimpan...',
      onConfirm: async () => {
        setUpdatingId(targetUser.id);
        try {
          const updated = await updateAdminUserRole(targetUser.id, nextRole);
          setUsers((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item)),
          );
          showSuccess({
            title: 'Role Diperbarui',
            message: `Role "${updated.name}" berhasil diubah menjadi ${updated.role}.`,
          });
        } catch (err: unknown) {
          showError({
            title: 'Gagal Mengubah Role',
            message: extractApiErrorMessage(
              err,
              'Terjadi kendala saat memperbarui role pengguna.',
            ),
          });
        } finally {
          setUpdatingId(null);
        }
      },
    });
  }

  function handleStatusChange(targetUser: User) {
    const currentActive = targetUser.isActive ?? true;
    const nextActive = !currentActive;

    confirmAction({
      variant: nextActive ? 'info' : 'warning',
      confirmTone: nextActive ? 'primary' : 'danger',
      title: nextActive ? 'Aktifkan Akun Pengguna?' : 'Nonaktifkan Akun Pengguna?',
      message: nextActive
        ? `Akun "${targetUser.name}" akan diaktifkan kembali dan dapat masuk ke platform.`
        : `Akun "${targetUser.name}" akan dinonaktifkan dan sesi login aktifnya langsung dicabut.`,
      confirmLabel: nextActive ? 'Aktifkan' : 'Nonaktifkan',
      busyLabel: 'Memproses...',
      onConfirm: async () => {
        setUpdatingId(targetUser.id);
        try {
          const updated = await updateAdminUserStatus(
            targetUser.id,
            nextActive,
          );
          setUsers((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item)),
          );
          showSuccess({
            title: 'Status Akun Diperbarui',
            message: `Akun "${updated.name}" kini berstatus ${
              updated.isActive ? 'Aktif' : 'Nonaktif'
            }.`,
          });
        } catch (err: unknown) {
          showError({
            title: 'Gagal Mengubah Status Akun',
            message: extractApiErrorMessage(
              err,
              'Terjadi kendala saat mengubah status pengguna.',
            ),
          });
        } finally {
          setUpdatingId(null);
        }
      },
    });
  }

  return (
    <section className={styles.page} aria-labelledby="admin-users-heading">
      <AdminPageHeader
        headingId="admin-users-heading"
        title="Kelola Pengguna"
        subtitle="Lihat daftar akun terdaftar, atur hak akses (USER / ADMIN), dan status aktif akun."
        actions={
          <Link
            to="/admin/audit-logs"
            className={`${styles.btnOutline} ${styles.btnOutlineLg}`}
          >
            Log Aktivitas
          </Link>
        }
      />

      <div className={styles.card}>
        <div className={styles.filtersRow} role="search">
          <div className={styles.searchWrap}>
            <input
              type="search"
              className={styles.input}
              placeholder="Cari nama atau email pengguna..."
              aria-label="Cari pengguna"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className={styles.filterSlot}>
            <Dropdown
              ariaLabel="Filter role pengguna"
              value={role}
              onChange={(val) => {
                setRole(val);
                setPage(1);
              }}
              options={ROLE_OPTIONS}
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
            <p className={styles.emptyTitle}>Gagal memuat daftar pengguna</p>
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
        ) : users.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyTitle}>Tidak ada pengguna yang cocok</p>
            <p className={styles.emptyDescription}>
              Coba ubah kata kunci pencarian atau filter role.
            </p>
          </div>
        ) : (
          <>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nama</th>
                    <th>Email</th>
                    <th>Role / Status</th>
                    <th>Bergabung</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((item) => {
                    const isSelf = currentUser?.id === item.id;
                    const isUpdating = updatingId === item.id;
                    const isTargetAdmin = item.role === 'ADMIN';
                    const isUserActive = item.isActive ?? true;

                    return (
                      <tr key={item.id}>
                        <td className={styles.cellMuted}>
                          #{String(item.id).padStart(3, '0')}
                        </td>
                        <td>
                          <span className={styles.cellPrimary}>
                            {item.name}
                            {isSelf ? ' (Anda)' : ''}
                          </span>
                        </td>
                        <td>{item.email}</td>
                        <td>
                          <div className={styles.actionsGroup}>
                            <span
                              className={`${styles.badge} ${
                                isTargetAdmin
                                  ? styles.badgeAdmin
                                  : styles.badgeUser
                              }`}
                            >
                              {item.role}
                            </span>
                            <span
                              className={`${styles.badge} ${
                                isUserActive
                                  ? styles.badgeApproved
                                  : styles.badgeRejected
                              }`}
                            >
                              {isUserActive ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </div>
                        </td>
                        <td className={styles.cellMuted}>
                          {formatDisplayDate(item.createdAt)}
                        </td>
                        <td>
                          {isSelf ? (
                            <span className={styles.cellMuted}>Akun aktif</span>
                          ) : (
                            <div className={styles.actionsGroup}>
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => handleRoleChange(item)}
                                className={
                                  isTargetAdmin
                                    ? styles.btnDangerOutline
                                    : styles.btnOutline
                                }
                              >
                                {isTargetAdmin
                                  ? 'Jadikan User'
                                  : 'Jadikan Admin'}
                              </button>
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => handleStatusChange(item)}
                                className={
                                  isUserActive
                                    ? styles.btnDangerOutline
                                    : styles.btnOutline
                                }
                              >
                                {isUserActive ? 'Nonaktifkan' : 'Aktifkan'}
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className={styles.pagination}>
              <p className={styles.paginationInfo}>
                Halaman {page} dari {totalPages} · Total {total} pengguna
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
