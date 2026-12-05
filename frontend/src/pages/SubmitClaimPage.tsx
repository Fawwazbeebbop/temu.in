import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { createClaim } from '../api/claims';
import { getItemById } from '../api/items';
import { FieldError } from '../components/FieldError';
import { Skeleton } from '../components/Skeleton';
import { useModal } from '../context/ModalContext';
import type { Item } from '../types';
import { readFromNav } from '../utils/navigation';
import { validateRequired } from '../utils/validation';
import styles from '../styles/ItemForm.module.css';

function SubmitClaimSkeleton() {
  return (
    <div className={styles.skeletonForm} aria-busy="true" aria-label="Memuat form klaim">
      <Skeleton width="100%" height={42} borderRadius={8} />
      <Skeleton width="100%" height={116} borderRadius={10} />
      <div className={styles.actions}>
        <Skeleton width={116} height={40} borderRadius={8} />
        <Skeleton width={76} height={40} borderRadius={8} />
      </div>
    </div>
  );
}

export function SubmitClaimPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const routeLocation = useLocation();
  const fromNav = readFromNav(routeLocation.state);
  const cancelState = fromNav ? { fromNav } : undefined;
  const { showSuccess, showError } = useModal();
  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [proofDescription, setProofDescription] = useState('');
  const [proofError, setProofError] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const retryLoad = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setLoadError('Laporan barang tidak ditemukan.');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLoadError(null);

    void getItemById(id)
      .then((data) => {
        if (!cancelled) setItem(data);
      })
      .catch(() => {
        if (!cancelled) {
          setItem(null);
          setLoadError('Data barang untuk pengajuan klaim tidak dapat dimuat.');
          showError({
            title: 'Gagal Memuat Barang',
            message: 'Data barang untuk pengajuan klaim tidak dapat dimuat.',
            onRetry: retryLoad,
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, reloadTick, retryLoad, showError]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!id) return;

    const trimmed = proofDescription.trim();
    const validationError =
      validateRequired(proofDescription, 'Bukti kepemilikan') ??
      (trimmed.length < 5
        ? 'Bukti kepemilikan minimal 5 karakter.'
        : undefined);

    if (validationError) {
      setProofError(validationError);
      return;
    }

    setProofError(undefined);
    setError(null);
    setIsSubmitting(true);
    try {
      await createClaim(id, { proofDescription: trimmed });
      navigate('/claims');
      showSuccess({
        title: 'Klaim Berhasil Diajukan',
        message:
          'Pengajuan klaim Anda telah dikirim untuk ditinjau pemilik laporan.',
      });
    } catch {
      const msg =
        'Gagal mengajukan klaim. Pastikan barang berstatus Ditemukan (FOUND) dan bukan milik Anda sendiri.';
      setError(msg);
      showError({
        title: 'Gagal Mengajukan Klaim',
        message: msg,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const cancelPath = id ? `/items/${id}` : '/items';

  return (
    <section className={styles.page} aria-labelledby="submit-claim-heading">
      <header className={styles.header}>
        <h1 id="submit-claim-heading" className={styles.title}>
          Ajukan Klaim
        </h1>
        {loading ? (
          <Skeleton width={160} height={16} borderRadius={6} />
        ) : (
          item && <p className={styles.subtitle}>{item.name}</p>
        )}
      </header>

      <div className={styles.card}>
        {loading ? (
          <SubmitClaimSkeleton />
        ) : loadError ? (
          <div className={styles.stateBox} role="alert">
            <p className={styles.stateTitle}>{loadError}</p>
            <p className={styles.stateDescription}>
              Periksa koneksi server lalu coba muat ulang.
            </p>
            <div className={styles.stateActions}>
              <button
                type="button"
                onClick={retryLoad}
                className={styles.retryButton}
              >
                Coba Lagi
              </button>
              <Link
                to={cancelPath}
                state={cancelState}
                className={styles.cancelButton}
              >
                Kembali
              </Link>
            </div>
          </div>
        ) : (
          <>
            <p className={styles.infoBanner}>
              Jelaskan ciri khusus barang sebagai bukti kepemilikan. Jangan
              kirim data sensitif.
            </p>

            {error && (
              <p className={styles.errorBanner} role="alert">
                {error}
              </p>
            )}

            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              <div className={styles.field}>
                <label htmlFor="claim-proof" className={styles.label}>
                  Bukti kepemilikan
                </label>
                <textarea
                  id="claim-proof"
                  rows={4}
                  aria-invalid={Boolean(proofError) || undefined}
                  className={
                    proofError
                      ? `${styles.textarea} ${styles.textareaError}`
                      : styles.textarea
                  }
                  value={proofDescription}
                  onChange={(e) => {
                    setProofDescription(e.target.value);
                    if (proofError) setProofError(undefined);
                  }}
                  placeholder="Jelaskan ciri khusus barang..."
                />
                <FieldError message={proofError} />
              </div>

              <div className={styles.actions}>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={styles.submitButton}
                >
                  {isSubmitting ? 'Mengirim...' : 'Kirim Klaim'}
                </button>
                <Link
                  to={cancelPath}
                  state={cancelState}
                  className={styles.cancelButton}
                >
                  Batal
                </Link>
              </div>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
