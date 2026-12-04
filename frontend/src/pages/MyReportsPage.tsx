import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteItem, getMyItems } from '../api/items';
import type { Item } from '../types';

/**
 * TODO (UI Figma — "Temu.in — Laporan Saya / Desktop"):
 * Tampilkan tombol "+ Buat Laporan" serta daftar baris laporan milik user
 * dengan tombol Detail, Edit, dan Hapus.
 */
export function MyReportsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMine = useCallback(() => {
    setLoading(true);
    void getMyItems()
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadMine();
  }, [loadMine]);

  async function handleDelete(id: number) {
    if (!window.confirm('Hapus laporan ini?')) return;
    await deleteItem(id);
    loadMine();
  }

  return (
    <section>
      <h1>Laporan Saya</h1>
      <p>Kelola laporan barang yang telah Anda buat.</p>
      <p>
        <Link to="/items/new">+ Buat Laporan</Link>
      </p>

      {loading ? (
        <p>Memuat laporan...</p>
      ) : items.length === 0 ? (
        <p>Anda belum membuat laporan.</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <strong>{item.name}</strong> (
              {item.type === 'FOUND' ? 'Ditemukan' : 'Hilang'}) — {item.location}{' '}
              | <Link to={`/items/${item.id}`}>Detail</Link> |{' '}
              <Link to={`/items/${item.id}/edit`}>Edit</Link> |{' '}
              <button type="button" onClick={() => void handleDelete(item.id)}>
                Hapus
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
