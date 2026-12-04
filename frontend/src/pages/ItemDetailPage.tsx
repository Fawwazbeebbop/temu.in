import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { resolveAssetUrl } from '../api/client';
import { getItemById } from '../api/items';
import type { Item } from '../types';

/**
 * TODO (UI Figma — "Temu.in — Detail Barang / Desktop"):
 * Tampilkan foto, badge Ditemukan/Hilang, judul, kategori · tanggal, lokasi kejadian,
 * deskripsi barang, dan tombol "Ajukan Klaim" (khusus barang FOUND & status OPEN).
 */
export function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    void getItemById(id)
      .then(setItem)
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <p>Memuat detail barang...</p>;
  }

  if (!item) {
    return (
      <section>
        <p>Laporan tidak ditemukan.</p>
        <Link to="/items">← Kembali ke daftar</Link>
      </section>
    );
  }

  const imageSrc = resolveAssetUrl(item.imageUrl);

  return (
    <section>
      <p>
        <Link to="/items">← Kembali ke daftar</Link>
      </p>
      <span>{item.type === 'FOUND' ? 'Ditemukan' : 'Hilang'}</span>
      <h1>{item.name}</h1>
      <p>
        {item.category?.name} · {item.eventDate}
      </p>
      {imageSrc && <img src={imageSrc} alt={item.name} width={320} />}
      <h3>Lokasi kejadian</h3>
      <p>{item.location}</p>
      <h3>Deskripsi barang</h3>
      <p>{item.description}</p>

      {item.type === 'FOUND' && item.status === 'OPEN' && (
        <p>
          <Link to={`/items/${item.id}/claim`}>Ajukan Klaim</Link>
        </p>
      )}
    </section>
  );
}
