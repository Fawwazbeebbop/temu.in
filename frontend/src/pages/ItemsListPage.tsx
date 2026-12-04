import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCategories } from '../api/categories';
import { getItems } from '../api/items';
import type { Category, Item, ItemType } from '../types';

/**
 * TODO (UI Figma — "Temu.in — Cari Barang / Desktop"):
 * Terapkan search bar, filter status & kategori, serta grid kartu barang.
 */
export function ItemsListPage() {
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
    void getItems({ q, type, categoryId, limit: 24, sort: 'newest' })
      .then((res) => setItems(res.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [q, type, categoryId]);

  return (
    <section>
      <h1>Cari Barang</h1>
      <p>Temukan laporan barang hilang dan ditemukan.</p>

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
        <p>Memuat daftar barang...</p>
      ) : items.length === 0 ? (
        <p>Tidak ada barang yang ditemukan.</p>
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
