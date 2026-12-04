import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCategories } from '../api/categories';
import { getItems } from '../api/items';
import type { Category, Item, ItemType } from '../types';

/**
 * TODO (UI Figma — "Temu.in — Dashboard / Desktop"):
 * - Hero banner "Barang hilang? Temukan kembali." + tombol Cari Barang & + Buat Laporan
 * - Seksi "Laporan terbaru" + search input, dropdown Semua status (Hilang/Ditemukan), dropdown Semua kategori
 * - Grid kartu barang (badge Hilang/Ditemukan, kategori, nama, lokasi, tanggal, tombol Lihat Detail)
 */
export function DashboardPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [q, setQ] = useState('');
  const [type, setType] = useState<ItemType | ''>('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    void getItems({ q, type, categoryId, limit: 6, sort: 'newest' })
      .then((res) => setItems(res.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [q, type, categoryId]);

  return (
    <section>
      <h1>Dashboard — Barang hilang? Temukan kembali.</h1>
      <p>
        <Link to="/items">Cari Barang</Link> |{' '}
        <Link to="/items/new">+ Buat Laporan</Link>
      </p>

      <h2>Laporan terbaru</h2>
      <div>
        <input
          type="search"
          placeholder="Cari nama barang, kategori, atau lokasi..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />{' '}
        <select
          value={type}
          onChange={(e) => setType(e.target.value as ItemType | '')}
        >
          <option value="">Semua status</option>
          <option value="LOST">Hilang</option>
          <option value="FOUND">Ditemukan</option>
        </select>{' '}
        <select
          value={categoryId}
          onChange={(e) =>
            setCategoryId(e.target.value ? Number(e.target.value) : '')
          }
        >
          <option value="">Semua kategori</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p>Memuat laporan...</p>
      ) : items.length === 0 ? (
        <p>Belum ada laporan yang cocok.</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <strong>[{item.type === 'FOUND' ? 'Ditemukan' : 'Hilang'}]</strong>{' '}
              {item.name} — {item.category?.name} · {item.location} (
              {item.eventDate}){' '}
              <Link to={`/items/${item.id}`}>Lihat Detail →</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
