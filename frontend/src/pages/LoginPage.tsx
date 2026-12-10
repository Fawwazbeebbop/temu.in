import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthCard } from '../components/AuthCard';
import { FieldError } from '../components/FieldError';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';
import { resolvePostLoginPath } from '../utils/auth';
import { validateEmail, validateRequired } from '../utils/validation';
import styles from '../styles/AuthPage.module.css';

interface LoginErrors {
  email?: string;
  password?: string;
}

export function LoginPage() {
  const { login } = useAuth();
  const { showError } = useModal();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<LoginErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors: LoginErrors = {
      email: validateEmail(email),
      password: validateRequired(password, 'Password'),
    };

    if (nextErrors.email || nextErrors.password) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setError(null);
    setIsSubmitting(true);
    try {
      const loggedInUser = await login({ email: email.trim(), password });
      const targetPath = resolvePostLoginPath(
        loggedInUser.role,
        location.state,
      );
      navigate(targetPath, { replace: true });
    } catch {
      const msg = 'Email atau password salah.';
      setError(msg);
      showError({
        title: 'Gagal Masuk',
        message: msg,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard
      headingId="login-heading"
      title="Selamat datang kembali"
      subtitle="Masuk untuk mengelola laporan dan klaim."
      error={error}
      submitLabel="Masuk"
      submittingLabel="Memproses..."
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
      footerText="Belum punya akun?"
      footerLinkLabel="Daftar"
      footerLinkTo="/register"
    >
      <div className={styles.field}>
        <label htmlFor="login-email" className={styles.label}>
          Email
        </label>
        <input
          id="login-email"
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
        <label htmlFor="login-password" className={styles.label}>
          Password
        </label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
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
