# Temu.in — Frontend (React + Vite + TypeScript)

Kerangka teknis frontend **Temu.in** yang sudah terhubung ke HTTP REST API backend. Seluruh halaman saat ini masih berupa HTML polos tanpa framework CSS agar tim frontend leluasa menerapkan styling sesuai halaman **Mockup** di Figma.

## Cara Menjalankan

1. Pastikan backend sudah berjalan di `http://localhost:3000/api`.
2. Masuk ke folder `frontend/`, salin `.env`, pasang paket, lalu jalankan dev server:
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```
3. Buka `http://localhost:5173`.

## Struktur Folder

```text
src/
├── api/            # Axios client (client.ts) + fungsi pemanggil endpoint per modul
├── components/     # Tempat komponen reusable (Layout/Navbar, Button, Card, Badge, SearchBar)
├── context/        # AuthContext.tsx (menyimpan JWT & profil user login)
├── pages/          # 11 halaman sesuai layar Mockup Figma
├── routes/         # AppRouter.tsx & ProtectedRoute.tsx
└── types/          # Tipe TypeScript sesuai response backend
```

## Pemetaan Route ↔ Layar Figma ↔ Endpoint Backend

| Route | Layar di Figma | File Halaman | Wajib Login | Endpoint Utama |
|---|---|---|---|---|
| `/` | Dashboard | `src/pages/DashboardPage.tsx` | Tidak | `GET /api/items?limit=6&sort=newest`, `GET /api/categories` |
| `/login` | Login | `src/pages/LoginPage.tsx` | Tidak | `POST /api/auth/login` |
| `/register` | Register | `src/pages/RegisterPage.tsx` | Tidak | `POST /api/auth/register` |
| `/items` | Cari Barang | `src/pages/ItemsListPage.tsx` | Tidak | `GET /api/items?q=&type=&categoryId=`, `GET /api/categories` |
| `/items/:id` | Detail Barang | `src/pages/ItemDetailPage.tsx` | Tidak | `GET /api/items/:id` |
| `/items/new` | Buat Laporan | `src/pages/CreateItemPage.tsx` | Ya | `POST /api/items` (`multipart/form-data`) |
| `/items/:id/edit` | Edit Laporan | `src/pages/EditItemPage.tsx` | Ya | `GET /api/items/:id`, `PATCH /api/items/:id` |
| `/my-reports` | Laporan Saya | `src/pages/MyReportsPage.tsx` | Ya | `GET /api/items/me`, `DELETE /api/items/:id` |
| `/items/:id/claim` | Ajukan Klaim | `src/pages/SubmitClaimPage.tsx` | Ya | `POST /api/items/:id/claims` |
| `/claims` | Klaim Barang | `src/pages/ClaimsPage.tsx` | Ya | `GET /api/claims/me`, `GET /api/claims/incoming`, `PATCH /api/claims/:id/approve\|reject` |
| `/profile` | Profil | `src/pages/ProfilePage.tsx` | Ya | `GET /api/users/me`, `PATCH /api/users/me` |

## Catatan untuk Pengembangan UI
- Tidak ada library CSS bawaan yang dipasang; silakan tambahkan Tailwind CSS, CSS Modules, atau styling lain sesuai kesepakatan tim.
- Untuk menampilkan gambar laporan (`item.imageUrl`), gunakan helper `resolveAssetUrl(item.imageUrl)` dari `src/api/client.ts`.
