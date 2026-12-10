import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAdminClaims } from '../../api/admin';
import { approveClaim, rejectClaim } from '../../api/claims';
import { extractApiErrorMessage } from '../../api/client';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { Dropdown, type DropdownOption } from '../../components/Dropdown';
import { Skeleton } from '../../components/Skeleton';
import { useModal } from '../../context/ModalContext';
import type { Claim, ClaimStatus } from '../../types';
import { formatDisplayDate } from '../../utils/date';
import styles from '../../styles/AdminPages.module.css';

const PAGE_LIMIT = 10;

const STATUS_OPTIONS: DropdownOption<ClaimStatus | ''>[] = [
  { value: '', label: 'Semua status' },
  { value: 'PENDING', label: 'Diproses' },
  { value: 'APPROVED', label: 'Disetujui' },
  { value: 'REJECTED', label: 'Ditolak' },
];

const CLAIM_STATUS_CONFIG: Record<
  ClaimStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: { label: 'Diproses', badgeClass: styles.badgePending },
  APPROVED: { label: 'Disetujui', badgeClass: styles.badgeApproved },
  REJECTED: { label: 'Ditolak', badgeClass: styles.badgeRejected },
};

export function AdminClaimsPage() {
  const { confirmAction, confirmWithReason, showSuccess, showError } = useModal();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [status, setStatus] = useState<ClaimStatus | ''>('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const reload = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setHasError(false);

    void getAdminClaims({
      page,
      limit: PAGE_LIMIT,
      status,
    })
      .then((res) => {
        if (!cancelled) {
          setClaims(res.data);
          setTotal(res.meta.total);
          setTotalPages(res.meta.totalPages);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setHasError(true);
          setClaims([]);
          showError({
            title: 'Gagal Memuat Klaim',
            message: extractApiErrorMessage(
              err,
              'Daftar pengajuan klaim tidak dapat dimuat.',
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
  }, [page, status, reloadTick, reload, showError]);

  function handleDecision(claim: Claim, action: 'approve' | 'reject') {
    const isApprove = action === 'approve';
    const itemName = claim.item?.name ?? 'barang ini';
    const claimantName = claim.claimant?.name ?? 'pengguna';

    if (isApprove) {
      confirmAction({
        variant: 'info',
        confirmTone: 'primary',
        title: 'Setujui Pengajuan Klaim?',
        message: `Klaim dari "${claimantName}" atas barang "${itemName}" akan disetujui. Status barang akan berubah menjadi Diklaim dan klaim tertunda lainnya ditolak otomatis.`,
        confirmLabel: 'Setujui',
        busyLabel: 'Memproses...',
        onConfirm: async () => {
          setProcessingId(claim.id);
          try {
            await approveClaim(claim.id);
            showSuccess({
              title: 'Klaim Disetujui',
              message: `Klaim untuk "${itemName}" telah disetujui.`,
            });
            reload();
          } catch (err: unknown) {
            showError({
              title: 'Gagal Menyetujui Klaim',
              message: extractApiErrorMessage(
                err,
                'Terjadi kendala saat memproses pengajuan klaim.',
              ),
            });
          } finally {
            setProcessingId(null);
          }
        },
      });
      return;
    }

    confirmWithReason({
      variant: 'warning',
      confirmTone: 'danger',
      title: 'Tolak Pengajuan Klaim?',
      message: `Klaim dari "${claimantName}" atas barang "${itemName}" akan ditolak.`,
      reasonLabel: 'Alasan penolakan (opsional)',
      confirmLabel: 'Tolak',
      busyLabel: 'Memproses...',
      onConfirm: async (reason) => {
        setProcessingId(claim.id);
        try {
          await rejectClaim(claim.id, reason);
          showSuccess({
            title: 'Klaim Ditolak',
            message: `Klaim untuk "${itemName}" telah ditolak.`,
          });
          reload();
        } catch (err: unknown) {
          showError({
            title: 'Gagal Menolak Klaim',
            message: extractApiErrorMessage(
              err,
              'Terjadi kendala saat memproses pengajuan klaim.',
            ),
          });
        } finally {
          setProcessingId(null);
        }
      },
    });
  }

  return (
    <section className={styles.page} aria-labelledby="admin-claims-heading">
      <AdminPageHeader
        headingId="admin-claims-heading"
        title="Kelola Klaim"
        subtitle="Tinjau, setujui, atau tolak pengajuan klaim kepemilikan barang."
      />

      <div className={styles.card}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.cardTitle}>
            Daftar Klaim ({total})
          </h2>
          <div className={styles.filterSlot}>
            <Dropdown
              ariaLabel="Filter status klaim"
              value={status}
              onChange={(val) => {
                setStatus(val);
                setPage(1);
              }}
              options={STATUS_OPTIONS}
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
            <p className={styles.emptyTitle}>Gagal memuat daftar klaim</p>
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
        ) : claims.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyTitle}>Tidak ada pengajuan klaim</p>
            <p className={styles.emptyDescription}>
              {status
                ? 'Tidak ditemukan klaim dengan status yang dipilih.'
                : 'Pengajuan klaim kepemilikan barang dari pengguna akan tampil di sini.'}
            </p>
          </div>
        ) : (
          <>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Barang</th>
                    <th>Pengklaim</th>
                    <th>Bukti kepemilikan</th>
                    <th>Tanggal</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {claims.map((claim) => {
                    const statusInfo = CLAIM_STATUS_CONFIG[claim.status];
                    const isBusy = processingId === claim.id;

                    return (
                      <tr key={claim.id}>
                        <td className={styles.cellMuted}>
                          #{String(claim.id).padStart(3, '0')}
                        </td>
                        <td>
                          <div className={styles.cellStack}>
                            {claim.item ? (
                              <Link
                                to={`/admin/items/${claim.itemId}`}
                                state={{ returnTo: '/admin/claims' }}
                                className={styles.cellLink}
                              >
                                {claim.item.name}
                              </Link>
                            ) : (
                              <span className={styles.cellPrimary}>Barang #{claim.itemId}</span>
                            )}
                            <span className={styles.cellMuted}>
                              {claim.item?.category?.name ?? 'Lainnya'}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className={styles.cellStack}>
                            <span className={styles.cellPrimary}>
                              {claim.claimant?.name ?? '-'}
                            </span>
                            <span className={styles.cellMuted}>
                              {claim.claimant?.email ?? ''}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className={styles.cellStack}>
                            <span
                              className={styles.cellProof}
                              title={claim.proofDescription}
                            >
                              {claim.proofDescription}
                            </span>
                            {claim.status === 'REJECTED' &&
                              claim.rejectionReason && (
                                <span className={styles.cellMuted}>
                                  Alasan: {claim.rejectionReason}
                                </span>
                              )}
                          </div>
                        </td>
                        <td className={styles.cellMuted}>
                          {formatDisplayDate(claim.createdAt)}
                        </td>
                        <td>
                          <span className={`${styles.badge} ${statusInfo.badgeClass}`}>
                            {statusInfo.label}
                          </span>
                        </td>
                        <td>
                          <div className={styles.actionsGroup}>
                            {claim.status === 'PENDING' ? (
                              <>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDecision(claim, 'approve')}
                                  className={`${styles.btnPrimary} ${styles.btnPrimarySm}`}
                                >
                                  Setujui
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDecision(claim, 'reject')}
                                  className={styles.btnDangerOutline}
                                >
                                  Tolak
                                </button>
                              </>
                            ) : (
                              <Link
                                to={`/admin/items/${claim.itemId}`}
                                state={{ returnTo: '/admin/claims' }}
                                className={styles.btnOutline}
                              >
                                Detail Barang
                              </Link>
                            )}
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
                Halaman {page} dari {totalPages} · Total {total} klaim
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
