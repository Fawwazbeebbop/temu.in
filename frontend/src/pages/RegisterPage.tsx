import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthCard } from '../components/AuthCard';
import { FieldError } from '../components/FieldError';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';
import { getHomePathForRole } from '../utils/auth';
import { validateEmail, validateRequired } from '../utils/validation';
import styles from '../styles/AuthPage.module.css';

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
}

export function RegisterPage() {
  const { register } = useAuth();
  const { showSuccess, showError } = useModal();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<RegisterErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const passwordRequired = validateRequired(password, 'Password');
    const passwordError =
      passwordRequired ??
      (password.length < 6 ? 'Password minimal 6 karakter.' : undefined);

    const nextErrors: RegisterErrors = {
      name: validateRequired(name, 'Nama lengkap'),
      email: validateEmail(email),
      password: passwordError,
    };

    if (nextErrors.name || nextErrors.email || nextErrors.password) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setError(null);
    setIsSubmitting(true);
    try {
      const registeredUser = await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      navigate(getHomePathForRole(registeredUser.role), { replace: true });
      showSuccess({
        title: 'Akun Berhasil Dibuat',
        message: 'Selamat datang di temu.in! Anda sudah masuk.',
      });
    } catch {
      const msg =
        'Gagal mendaftar. Pastikan email belum terdaftar dan password min. 6 karakter.';
      setError(msg);
      showError({
        title: 'Pendaftaran Gagal',
        message: msg,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard
      headingId="register-heading"
      title="Buat akun"
      subtitle="Mulai membantu menemukan barang."
      error={error}
      submitLabel="Daftar"
      submittingLabel="Mendaftar..."
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
      footerText="Sudah punya akun?"
      footerLinkLabel="Masuk"
      footerLinkTo="/login"
    >
      <div className={styles.field}>
        <label htmlFor="register-name" className={styles.label}>
          Nama lengkap
        </label>
        <input
          id="register-name"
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
        <label htmlFor="register-email" className={styles.label}>
          Email
        </label>
        <input
          id="register-email"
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

      <div className={styles.field}>
        <label htmlFor="register-password" className={styles.label}>
          Password
        </label>
        <input
          id="register-password"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(fieldErrors.password) || undefined}
          className={
            fieldErrors.password
              ? `${styles.input} ${styles.inputError}`
              : styles.input
          }
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }
          }}
          placeholder="Masukkan password"
        />
        <FieldError message={fieldErrors.password} />
      </div>
    </AuthCard>
  );
}
