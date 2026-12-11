import axios from 'axios';
import type { Category, Item, ItemType } from '../types';

export const DEMO_CATEGORIES: Category[] = [
  { id: 1, name: 'Aksesori' },
  { id: 2, name: 'Elektronik' },
  { id: 3, name: 'Tas' },
  { id: 4, name: 'Dokumen' },
  { id: 5, name: 'Lainnya' },
];

export const DEMO_ITEMS: Item[] = [
  {
    id: 1,
    reporterId: 2,
    categoryId: 1,
    type: 'FOUND',
    name: 'Dompet Cokelat',
    description: 'Dompet berwarna cokelat ditemukan di area meja baca.',
    location: 'Perpustakaan Kampus',
    eventDate: '2026-12-02',
    imageUrl: null,
    status: 'OPEN',
    createdAt: '2026-12-02T09:00:00.000Z',
    updatedAt: '2026-12-02T09:00:00.000Z',
    category: DEMO_CATEGORIES[0],
    reporter: {
      id: 2,
      name: 'Budi Santoso',
      email: 'budi@student.telkomuniversity.ac.id',
    },
  },
  {
    id: 2,
    reporterId: 1,
    categoryId: 2,
    type: 'LOST',
    name: 'Ponsel Hitam',
    description: 'Ponsel hitam dengan casing gelap hilang setelah kelas.',
    location: 'Gedung Kuliah',
    eventDate: '2026-12-02',
    imageUrl: null,
    status: 'OPEN',
    createdAt: '2026-12-02T08:00:00.000Z',
    updatedAt: '2026-12-02T08:00:00.000Z',
    category: DEMO_CATEGORIES[1],
    reporter: {
      id: 1,
      name: 'Pengguna Demo',
      email: 'demo@example.com',
    },
  },
  {
    id: 3,
    reporterId: 2,
    categoryId: 1,
    type: 'FOUND',
    name: 'Kunci Motor',
    description: 'Satu set kunci motor ditemukan di dekat pos parkir timur.',
    location: 'Area Parkir',
    eventDate: '2026-12-01',
    imageUrl: null,
    status: 'OPEN',
    createdAt: '2026-12-01T14:30:00.000Z',
    updatedAt: '2026-12-01T14:30:00.000Z',
    category: DEMO_CATEGORIES[0],
    reporter: {
      id: 2,
      name: 'Budi Santoso',
      email: 'budi@student.telkomuniversity.ac.id',
    },
  },
  {
    id: 4,
    reporterId: 1,
    categoryId: 3,
    type: 'LOST',
    name: 'Tas Ransel',
    description:
      'Tas ransel hitam berisi buku catatan tertinggal di meja kantin.',
    location: 'Kantin Kampus',
    eventDate: '2026-11-30',
    imageUrl: null,
    status: 'OPEN',
    createdAt: '2026-11-30T12:15:00.000Z',
    updatedAt: '2026-11-30T12:15:00.000Z',
    category: DEMO_CATEGORIES[2],
    reporter: {
      id: 1,
      name: 'Pengguna Demo',
      email: 'demo@example.com',
    },
  },
  {
    id: 5,
    reporterId: 2,
    categoryId: 4,
    type: 'FOUND',
    name: 'Kartu Mahasiswa',
    description: 'Kartu tanda mahasiswa ditemukan di koridor lantai 2.',
    location: 'Gedung Kuliah',
    eventDate: '2026-11-30',
    imageUrl: null,
    status: 'OPEN',
    createdAt: '2026-11-30T10:00:00.000Z',
    updatedAt: '2026-11-30T10:00:00.000Z',
    category: DEMO_CATEGORIES[3],
    reporter: {
      id: 2,
      name: 'Budi Santoso',
      email: 'budi@student.telkomuniversity.ac.id',
    },
  },
];

/**
 * Mengembalikan true jika request gagal karena server backend belum terjangkau
 * (mis. deploy frontend-only di Vercel tanpa backend online).
 */
export function isNetworkUnavailableError(error: unknown): boolean {
  return axios.isAxiosError(error) && !error.response;
}

export function filterDemoItems(params: {
  q?: string;
  type?: ItemType | '';
  categoryId?: number | '';
  limit?: number;
}): Item[] {
  const keyword = params.q?.trim().toLowerCase() ?? '';
  const filtered = DEMO_ITEMS.filter((item) => {
    if (params.type && item.type !== params.type) {
      return false;
    }
    if (params.categoryId && item.categoryId !== params.categoryId) {
      return false;
    }
    if (keyword) {
      const haystack = [
        item.name,
        item.location,
        item.category?.name ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(keyword)) {
        return false;
      }
    }
    return true;
  });

  return params.limit ? filtered.slice(0, params.limit) : filtered;
}

export function findDemoItemById(id: string | number): Item | null {
  const numericId = Number(id);
  if (!Number.isFinite(numericId)) {
    return null;
  }
  return DEMO_ITEMS.find((item) => item.id === numericId) ?? null;
}
