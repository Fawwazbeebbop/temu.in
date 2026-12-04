import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateMyProfile } from '../api/users';
import { useAuth } from '../context/AuthContext';

/**
 * TODO (UI Figma — "Temu.in — Profil / Desktop"):
 * Terapkan kartu Profil Saya (Nama lengkap, Email, tombol Simpan Perubahan & Keluar).
 */
export function ProfilePage() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    try {
      await updateMyProfile({ name, email });
      await refreshUser();
      setMessage('Profil berhasil diperbarui.');
    } catch {
      setMessage('Gagal memperbarui profil.');
    }
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <section>
      <h1>Profil Saya</h1>
      <p>Kelola informasi akun Anda.</p>
      {message && <p>{message}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>
            Nama lengkap:{' '}
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
        </div>
        <div>
          <label>
            Email:{' '}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
        </div>
        <button type="submit">Simpan Perubahan</button>{' '}
        <button type="button" onClick={handleLogout}>
          Keluar
        </button>
      </form>
    </section>
  );
}
