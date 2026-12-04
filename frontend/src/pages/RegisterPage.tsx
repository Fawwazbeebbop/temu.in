import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthCard } from '../components/AuthCard';
import { useAuth } from '../context/AuthContext';
import styles from '../styles/AuthPage.module.css';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await register({ name, email, password });
      navigate('/', { replace: true });
    } catch {
      setError(
        'Gagal mendaftar. Pastikan email belum terdaftar dan password min. 6 karakter.',
      );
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
          required
          autoComplete="name"
          className={styles.input}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Masukkan nama lengkap"
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="register-email" className={styles.label}>
          Email
        </label>
        <input
          id="register-email"
          type="email"
          required
          autoComplete="email"
          className={styles.input}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Masukkan email"
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="register-password" className={styles.label}>
          Password
        </label>
        <input
          id="register-password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          className={styles.input}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Masukkan password"
        />
      </div>
    </AuthCard>
  );
}
