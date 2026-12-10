import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateMyProfile } from '../api/users';
import { ChangePasswordCard } from '../components/ChangePasswordCard';
import { FieldError } from '../components/FieldError';
import { Skeleton } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';
import { validateEmail, validateRequired } from '../utils/validation';
import styles from '../styles/ItemForm.module.css';

interface ProfileErrors {
  name?: string;
  email?: string;
}

function ProfileSkeleton() {
  return (
    <div
      className={`${styles.skeletonForm} ${styles.formPlain}`}
      aria-busy="true"
      aria-label="Memuat profil"
    >
      <Skeleton width="100%" height={44} borderRadius={10} />
      <Skeleton width="100%" height={44} borderRadius={10} />
      <div className={styles.actions}>
        <Skeleton width={144} height={40} borderRadius={8} />
        <Skeleton width={76} height={40} borderRadius={8} />
      </div>
    </div>
  );
}

export function ProfilePage() {
  const { user, isLoading, logout, refreshUser } = useAuth();
  const { showSuccess, showError } = useModal();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [fieldErrors, setFieldErrors] = useState<ProfileErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors: ProfileErrors = {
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
        message: 'Perubahan informasi profil Anda berhasil disimpan.',
      });
    } catch {
      showError({
        title: 'Gagal Memperbarui Profil',
        message: 'Terjadi kendala saat menyimpan profil. Silakan coba lagi.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <section className={styles.page} aria-labelledby="profile-heading">
      <header className={styles.header}>
        <h1 id="profile-heading" className={styles.title}>
          Profil Saya
        </h1>
        <p className={styles.subtitle}>Kelola informasi akun Anda.</p>
      </header>

      <div className={styles.card}>
        {isLoading ? (
          <ProfileSkeleton />
        ) : (
          <form
            className={`${styles.form} ${styles.formPlain}`}
            onSubmit={handleSubmit}
            noValidate
          >
            <div className={styles.field}>
              <label htmlFor="profile-name" className={styles.label}>
                Nama lengkap
              </label>
              <input
                id="profile-name"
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
              <label htmlFor="profile-email" className={styles.label}>
                Email
              </label>
              <input
                id="profile-email"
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

            <div className={styles.actions}>
              <button
                type="submit"
                disabled={isSubmitting}
                className={styles.submitButton}
              >
                {isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className={styles.cancelButton}
              >
                Keluar
              </button>
            </div>
          </form>
        )}
      </div>

      {!isLoading && <ChangePasswordCard />}
    </section>
  );
}
