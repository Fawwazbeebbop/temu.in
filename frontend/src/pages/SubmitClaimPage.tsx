import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createClaim } from '../api/claims';
import { getItemById } from '../api/items';
import type { Item } from '../types';

/**
 * TODO (UI Figma — "Temu.in — Ajukan Klaim / Desktop"):
 * Tampilkan nama barang, alert petunjuk bukti kepemilikan, textarea Bukti kepemilikan,
 * tombol Kirim Klaim & Batal.
 */
export function SubmitClaimPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<Item | null>(null);
  const [proofDescription, setProofDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    void getItemById(id).then(setItem).catch(() => setItem(null));
  }, [id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!id) return;
    setError(null);
    try {
      await createClaim(id, { proofDescription });
      navigate('/claims');
    } catch {
      setError(
        'Gagal mengajukan klaim. Pastikan barang berstatus Ditemukan (FOUND) dan bukan milik Anda sendiri.',
      );
    }
  }

  return (
    <section>
      <h1>Ajukan Klaim</h1>
      {item && <p>{item.name}</p>}
      <p>
        Jelaskan ciri khusus barang sebagai bukti kepemilikan. Jangan kirim data
        sensitif.
      </p>
      {error && <p role="alert">{error}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>
            Bukti kepemilikan:{' '}
            <textarea
              required
              minLength={5}
              value={proofDescription}
              onChange={(e) => setProofDescription(e.target.value)}
              placeholder="Jelaskan ciri barang..."
            />
          </label>
        </div>
        <button type="submit">Kirim Klaim</button>{' '}
        <Link to={id ? `/items/${id}` : '/items'}>Batal</Link>
      </form>
    </section>
  );
}
