import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getCategories } from '../api/categories';
import { getItemById, updateItem } from '../api/items';
import type { Category, ItemType } from '../types';

/**
 * TODO (UI Figma — "Temu.in — Edit Laporan / Desktop"):
 * Terapkan tampilan form Edit Laporan sesuai Figma.
 */
export function EditItemPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [type, setType] = useState<ItemType>('LOST');
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [location, setLocation] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void getCategories().then(setCategories);
    if (id) {
      void getItemById(id).then((item) => {
        setType(item.type);
        setName(item.name);
        setCategoryId(String(item.categoryId));
        setLocation(item.location);
        setEventDate(item.eventDate);
        setDescription(item.description);
      });
    }
  }, [id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!id) return;
    setError(null);
    const fd = new FormData();
    fd.append('type', type);
    fd.append('name', name);
    fd.append('categoryId', categoryId);
    fd.append('location', location);
    fd.append('eventDate', eventDate);
    fd.append('description', description);
    if (image) {
      fd.append('image', image);
    }

    try {
      await updateItem(id, fd);
      navigate('/my-reports');
    } catch {
      setError('Gagal menyimpan perubahan.');
    }
  }

  return (
    <section>
      <h1>Edit Laporan</h1>
      {error && <p role="alert">{error}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>
            Jenis laporan:{' '}
            <select
              value={type}
              onChange={(e) => setType(e.target.value as ItemType)}
            >
              <option value="LOST">Hilang</option>
              <option value="FOUND">Ditemukan</option>
            </select>
          </label>
        </div>
        <div>
          <label>
            Nama barang:{' '}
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
            Kategori:{' '}
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div>
          <label>
            Lokasi:{' '}
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </label>
        </div>
        <div>
          <label>
            Tanggal kejadian:{' '}
            <input
              type="date"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
            />
          </label>
        </div>
        <div>
          <label>
            Deskripsi:{' '}
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
        </div>
        <div>
          <label>
            Foto barang (opsional):{' '}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>
        <button type="submit">Simpan Perubahan</button>{' '}
        <Link to="/my-reports">Batal</Link>
      </form>
    </section>
  );
}
