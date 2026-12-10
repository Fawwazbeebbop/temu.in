import { useId, useState, type FormEvent } from 'react';
import { extractApiErrorMessage, TOKEN_STORAGE_KEY } from '../api/client';
import { updateMyPassword } from '../api/users';
import { useModal } from '../context/ModalContext';
import { validateRequired } from '../utils/validation';
import { FieldError } from './FieldError';
import styles from '../styles/ItemForm.module.css';

interface PasswordErrors {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

export function ChangePasswordCard() {
  const formId = useId();
  const { showSuccess, showError } = useModal();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<PasswordErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors: PasswordErrors = {
      currentPassword: validateRequired(currentPassword, 'Password saat ini'),
      newPassword:
        validateRequired(newPassword, 'Password baru') ??
        (newPassword.length < 6
          ? 'Password baru minimal 6 karakter.'
          : newPassword === currentPassword
            ? 'Password baru harus berbeda dari password saat ini.'
            : undefined),
      confirmPassword:
        validateRequired(confirmPassword, 'Konfirmasi password baru') ??
        (confirmPassword !== newPassword
          ? 'Konfirmasi password tidak cocok.'
          : undefined),
    };

    if (
      nextErrors.currentPassword ||
      nextErrors.newPassword ||
      nextErrors.confirmPassword
    ) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const res = await updateMyPassword({
        currentPassword,
        newPassword,
      });
      localStorage.setItem(TOKEN_STORAGE_KEY, res.accessToken);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showSuccess({
        title: 'Password Diperbarui',
        message: 'Password Anda berhasil diubah dan sesi lain telah dicabut.',
      });
    } catch (err: unknown) {
      showError({
        title: 'Gagal Mengubah Password',
        message: extractApiErrorMessage(
          err,
          'Terjadi kendala saat mengubah password. Periksa kembali password saat ini.',
        ),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={styles.card}>
      <h2
        style={{
          margin: '0 0 14px',
          fontSize: 17,
          fontWeight: 700,
          color: '#0f172a',
        }}
      >
        Keamanan Akun &amp; Ubah Password
      </h2>
      <form
        className={`${styles.form} ${styles.formPlain}`}
        onSubmit={handleSubmit}
        noValidate
      >
        <div className={styles.field}>
          <label htmlFor={`${formId}-current`} className={styles.label}>
            Password saat ini
          </label>
          <input
            id={`${formId}-current`}
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(fieldErrors.currentPassword) || undefined}
            className={
              fieldErrors.currentPassword
                ? `${styles.input} ${styles.inputError}`
                : styles.input
            }
            value={currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value);
              if (fieldErrors.currentPassword) {
                setFieldErrors((prev) => ({
                  ...prev,
                  currentPassword: undefined,
                }));
              }
            }}
            placeholder="Masukkan password saat ini"
          />
          <FieldError message={fieldErrors.currentPassword} />
        </div>

        <div className={styles.rowTwo}>
          <div className={styles.field}>
            <label htmlFor={`${formId}-new`} className={styles.label}>
              Password baru
            </label>
            <input
              id={`${formId}-new`}
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(fieldErrors.newPassword) || undefined}
              className={
                fieldErrors.newPassword
                  ? `${styles.input} ${styles.inputError}`
                  : styles.input
              }
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (fieldErrors.newPassword) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    newPassword: undefined,
                  }));
                }
              }}
              placeholder="Minimal 6 karakter"
            />
            <FieldError message={fieldErrors.newPassword} />
          </div>

          <div className={styles.field}>
            <label htmlFor={`${formId}-confirm`} className={styles.label}>
              Konfirmasi password baru
            </label>
            <input
              id={`${formId}-confirm`}
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(fieldErrors.confirmPassword) || undefined}
              className={
                fieldErrors.confirmPassword
                  ? `${styles.input} ${styles.inputError}`
                  : styles.input
              }
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    confirmPassword: undefined,
                  }));
                }
              }}
              placeholder="Ulangi password baru"
            />
            <FieldError message={fieldErrors.confirmPassword} />
          </div>
        </div>

        <div className={styles.actions}>
          <button
            type="submit"
            disabled={isSubmitting}
            className={styles.submitButton}
          >
            {isSubmitting ? 'Menyimpan...' : 'Ubah Password'}
          </button>
        </div>
      </form>
    </div>
  );
}
