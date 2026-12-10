import { useEffect, useState, type FormEvent } from 'react';
import { extractApiErrorMessage } from '../../api/client';
import { updateMyProfile } from '../../api/users';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { ChangePasswordCard } from '../../components/ChangePasswordCard';
import { FieldError } from '../../components/FieldError';
import { Skeleton } from '../../components/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useModal } from '../../context/ModalContext';
import { formatDisplayDate } from '../../utils/date';
import { validateEmail, validateRequired } from '../../utils/validation';
import styles from '../../styles/AdminPages.module.css';

interface AdminProfileErrors {
  name?: string;
  email?: string;
}

export function AdminProfilePage() {
  const { user, isLoading, refreshUser } = useAuth();
  const { showSuccess, showError } = useModal();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [fieldErrors, setFieldErrors] = useState<AdminProfileErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors: AdminProfileErrors = {
      name: validateRequired(name, 'Nama lengkap'),
      email: validateEmail(email),
    };

    if (nextErrors.name || nextErrors.email) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      await updateMyProfile({ name: name.trim(), email: email.trim() });
      await refreshUser();
      showSuccess({
        title: 'Profil Diperbarui',
        message: 'Informasi akun admin Anda berhasil disimpan.',
      });
    } catch (err: unknown) {
      showError({
        title: 'Gagal Memperbarui Profil',
        message: extractApiErrorMessage(
          err,
          'Terjadi kendala saat menyimpan profil. Silakan coba lagi.',
        ),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className={styles.page} aria-labelledby="admin-profile-heading">
      <AdminPageHeader
        headingId="admin-profile-heading"
        title="Profil Admin"
        subtitle="Kelola identitas dan informasi akun administrator platform temu.in."
      />

      <div className={styles.profileSummary}>
        <article className={styles.profileMetaCard}>
          <p className={styles.profileMetaLabel}>Nama akun</p>
          <p className={styles.profileMetaValue}>
            {user?.name ?? 'Administrator'}
          </p>
        </article>
        <article className={styles.profileMetaCard}>
          <p className={styles.profileMetaLabel}>Hak akses</p>
          <p className={styles.profileMetaValue}>Administrator (ADMIN)</p>
        </article>
        <article className={styles.profileMetaCard}>
          <p className={styles.profileMetaLabel}>Terdaftar sejak</p>
          <p className={styles.profileMetaValue}>
            {formatDisplayDate(user?.createdAt)}
          </p>
        </article>
      </div>

      <div className={styles.card}>
        <h2 className={styles.cardTitle}>Pengaturan Informasi Akun</h2>

        {isLoading ? (
          <div className={styles.skeletonList} aria-busy="true">
            <Skeleton width="100%" height={42} borderRadius={10} />
            <Skeleton width="100%" height={42} borderRadius={10} />
            <Skeleton width={160} height={40} borderRadius={10} />
          </div>
        ) : (
          <form className={styles.formGrid} onSubmit={handleSubmit} noValidate>
            <div className={styles.field}>
              <label htmlFor="admin-profile-name" className={styles.label}>
                Nama lengkap
              </label>
              <input
                id="admin-profile-name"
                type="text"
                autoComplete="name"
                aria-invalid={Boolean(fieldErrors.name) || undefined}
                className={
                  fieldErrors.name
                    ? `${styles.input} ${styles.inputError}`
                    : styles.input
                }
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) {
                    setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                placeholder="Masukkan nama lengkap"
              />
              <FieldError message={fieldErrors.name} />
            </div>

            <div className={styles.field}>
              <label htmlFor="admin-profile-email" className={styles.label}>
                Email
              </label>
              <input
                id="admin-profile-email"
                type="email"
                autoComplete="email"
                aria-invalid={Boolean(fieldErrors.email) || undefined}
                className={
                  fieldErrors.email
                    ? `${styles.input} ${styles.inputError}`
                    : styles.input
                }
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                placeholder="Masukkan email"
              />
              <FieldError message={fieldErrors.email} />
            </div>

            <div className={styles.formActions}>
              <button
                type="submit"
                disabled={isSubmitting}
                className={styles.btnPrimary}
              >
                {isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        )}
      </div>

      {!isLoading && <ChangePasswordCard />}
    </section>
  );
}
