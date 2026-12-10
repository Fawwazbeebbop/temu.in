import { useCallback, useEffect, useState, type ReactNode } from 'react';
import {
  approveClaim,
  getIncomingClaims,
  getMyClaims,
  rejectClaim,
} from '../api/claims';
import { Skeleton } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';
import type { Claim } from '../types';
import styles from '../styles/ClaimsPage.module.css';

const STATUS_CONFIG: Record<
  Claim['status'],
  { label: string; badgeClass: string }
> = {
  PENDING: { label: 'Diproses', badgeClass: styles.badgePending },
  APPROVED: { label: 'Disetujui', badgeClass: styles.badgeApproved },
  REJECTED: { label: 'Ditolak', badgeClass: styles.badgeRejected },
};

function ClaimsSkeleton() {
  return (
    <div
      className={styles.skeletonSection}
      aria-busy="true"
      aria-label="Memuat klaim"
    >
      <Skeleton width={170} height={18} borderRadius={6} />
      <Skeleton width={220} height={14} borderRadius={6} />
      <div className={styles.skeletonRow}>
        <div className={styles.skeletonLeft}>
          <Skeleton width={150} height={16} borderRadius={4} />
          <Skeleton width={76} height={22} borderRadius={9999} />
          <Skeleton width="65%" height={14} borderRadius={4} />
        </div>
        <div className={styles.skeletonActions}>
          <Skeleton width={72} height={34} borderRadius={8} />
          <Skeleton width={64} height={34} borderRadius={8} />
        </div>
      </div>
    </div>
  );
}

interface ClaimRowProps {
  claim: Claim;
  showClaimant?: boolean;
  contactRole?: 'reporter' | 'claimant';
  actions?: ReactNode;
}

function ClaimRow({
  claim,
  showClaimant = false,
  contactRole,
  actions,
}: ClaimRowProps) {
  const statusInfo = STATUS_CONFIG[claim.status];
  const contactEmail =
    claim.status === 'APPROVED'
      ? contactRole === 'reporter'
        ? claim.item?.reporter?.email
        : contactRole === 'claimant'
          ? claim.claimant?.email
          : undefined
      : undefined;

  return (
    <li className={styles.row}>
      <div className={styles.rowInfo}>
        <div className={styles.itemHeading}>
          <h3 className={styles.itemName}>{claim.item?.name ?? 'Barang'}</h3>
          {showClaimant && claim.claimant?.name && (
            <span className={styles.claimant}>oleh {claim.claimant.name}</span>
          )}
        </div>

        <span className={`${styles.badge} ${statusInfo.badgeClass}`}>
          {statusInfo.label}
        </span>

        <p className={styles.proofText}>{claim.proofDescription}</p>

        {claim.status === 'REJECTED' && claim.rejectionReason && (
          <p className={styles.rejectionNote}>
            Alasan penolakan: {claim.rejectionReason}
          </p>
        )}

        {claim.status === 'APPROVED' && contactEmail && (
          <p className={styles.handoverNote}>
            Kontak serah terima ({contactRole === 'reporter' ? 'Pelapor' : 'Pengklaim'}):{' '}
            <strong>{contactEmail}</strong>
          </p>
        )}
      </div>

      {actions && <div className={styles.rowActions}>{actions}</div>}
    </li>
  );
}

export function ClaimsPage() {
  const { user, isAdmin } = useAuth();
  const { confirmWithReason, showSuccess, showError } = useModal();
  const [myClaims, setMyClaims] = useState<Claim[]>([]);
  const [incomingClaims, setIncomingClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const reloadAll = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setHasError(false);

    void Promise.all([getMyClaims(), getIncomingClaims()])
      .then(([mine, incoming]) => {
        if (!cancelled) {
          setMyClaims(mine);
          setIncomingClaims(incoming);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHasError(true);
          setMyClaims([]);
          setIncomingClaims([]);
          showError({
            title: 'Gagal Memuat Klaim',
            message: 'Daftar klaim tidak dapat dimuat. Periksa koneksi server.',
            onRetry: reloadAll,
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
  }, [reloadTick, reloadAll, showError]);

  async function handleDecision(
    claimId: number,
    action: 'approve' | 'reject',
    reason?: string,
  ) {
    setProcessingId(claimId);
    try {
      if (action === 'approve') {
        await approveClaim(claimId);
        showSuccess({
          title: 'Klaim Disetujui',
          message: 'Status klaim berhasil diperbarui menjadi Disetujui.',
        });
      } else {
        await rejectClaim(claimId, reason);
        showSuccess({
          title: 'Klaim Ditolak',
          message: 'Status klaim berhasil diperbarui menjadi Ditolak.',
        });
      }
      reloadAll();
    } catch {
      showError({
        title:
          action === 'approve'
            ? 'Gagal Menyetujui Klaim'
            : 'Gagal Menolak Klaim',
        message: 'Terjadi kendala saat memproses klaim. Silakan coba lagi.',
      });
    } finally {
      setProcessingId(null);
    }
  }

  function handleRejectWithReason(claim: Claim) {
    confirmWithReason({
      title: 'Tolak Pengajuan Klaim?',
      message: `Klaim untuk barang "${claim.item?.name ?? 'ini'}" akan ditolak.`,
      reasonLabel: 'Alasan penolakan (opsional)',
      confirmLabel: 'Tolak',
      busyLabel: 'Memproses...',
      onConfirm: async (reason) => {
        await handleDecision(claim.id, 'reject', reason);
      },
    });
  }

  function renderDecisionActions(claim: Claim) {
    const canReview = Boolean(
      user &&
        claim.status === 'PENDING' &&
        (isAdmin || !claim.item || claim.item.reporterId === user.id),
    );
    if (!canReview) return undefined;

    const isProcessing = processingId === claim.id;
    return (
      <>
        <button
          type="button"
          disabled={isProcessing}
          onClick={() => void handleDecision(claim.id, 'approve')}
          className={styles.btnApprove}
        >
          {isProcessing ? 'Memproses...' : 'Setujui'}
        </button>
        <button
          type="button"
          disabled={isProcessing}
          onClick={() => handleRejectWithReason(claim)}
          className={styles.btnReject}
        >
          Tolak
        </button>
      </>
    );
  }

  return (
    <section className={styles.page} aria-labelledby="claims-page-heading">
      <header className={styles.header}>
        <h1 id="claims-page-heading" className={styles.title}>
          Klaim Barang
        </h1>
        <p className={styles.subtitle}>
          Pantau pengajuan dan kelola klaim terhadap laporan Anda.
        </p>
      </header>

      <div className={styles.card}>
        {loading ? (
          <ClaimsSkeleton />
        ) : hasError ? (
          <div className={styles.stateBox} role="alert">
            <p className={styles.stateTitle}>Gagal memuat daftar klaim</p>
            <p className={styles.stateDescription}>
              Periksa koneksi server lalu coba muat ulang.
            </p>
            <button
              type="button"
              onClick={reloadAll}
              className={styles.retryButton}
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <>
            <section
              className={styles.section}
              aria-labelledby="my-claims-heading"
            >
              <h2 id="my-claims-heading" className={styles.sectionTitle}>
                Klaim yang diajukan
              </h2>
              {myClaims.length === 0 ? (
                <p className={styles.emptyText}>
                  Belum ada klaim yang diajukan.
                </p>
              ) : (
                <ul className={styles.list}>
                  {myClaims.map((claim) => (
                    <ClaimRow
                      key={claim.id}
                      claim={claim}
                      contactRole="reporter"
                      actions={
                        isAdmin ? renderDecisionActions(claim) : undefined
                      }
                    />
                  ))}
                </ul>
              )}
            </section>

            <section
              className={styles.section}
              aria-labelledby="incoming-claims-heading"
            >
              <h2 id="incoming-claims-heading" className={styles.sectionTitle}>
                Klaim masuk
              </h2>
              {incomingClaims.length === 0 ? (
                <p className={styles.emptyText}>
                  Belum ada klaim masuk terhadap laporan Anda.
                </p>
              ) : (
                <ul className={styles.list}>
                  {incomingClaims.map((claim) => (
                    <ClaimRow
                      key={claim.id}
                      claim={claim}
                      showClaimant
                      contactRole="claimant"
                      actions={renderDecisionActions(claim)}
                    />
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </section>
  );
}
