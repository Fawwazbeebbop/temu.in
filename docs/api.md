# Kontrak REST API — Temu.in

Seluruh endpoint menggunakan protokol **HTTP** dengan format JSON (kecuali upload foto laporan yang menggunakan `multipart/form-data`) dan prefix `/api`. Dokumentasi interaktif Swagger tersedia saat server berjalan di `http://localhost:3000/api/docs`.

## Autentikasi
Endpoint yang bertanda **Bearer JWT** mewajibkan header:
```http
Authorization: Bearer <accessToken>
```

---

## Daftar Endpoint

### 1. Health
| Method | Endpoint | Akses | Deskripsi |
|---|---|---|---|
| `GET` | `/api/health` | Publik | Mengecek status API dan koneksi database MySQL |

Contoh response `200 OK`:
```json
{
  "status": "ok",
  "db": "up",
  "timestamp": "2026-12-04T11:00:00.000Z"
}
```

### 2. Auth & Users
| Method | Endpoint | Akses | Deskripsi |
|---|---|---|---|
| `POST` | `/api/auth/register` | Publik | Registrasi akun (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Publik | Login dan menerima `accessToken` + data `user` |
| `GET` | `/api/auth/me` | Bearer JWT | Profil user dari token saat ini |
| `GET` | `/api/users/me` | Bearer JWT | Profil user saat ini (untuk halaman Profil) |
| `PATCH` | `/api/users/me` | Bearer JWT | Ubah `name` dan/atau `email` |

Contoh response `POST /api/auth/login`:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "name": "Pengguna Demo",
    "email": "demo@example.com",
    "role": "USER"
  }
}
```

### 3. Categories
| Method | Endpoint | Akses | Deskripsi |
|---|---|---|---|
| `GET` | `/api/categories` | Publik | Daftar kategori barang |
| `POST` | `/api/categories` | Admin | Tambah kategori |
| `PATCH` | `/api/categories/:id` | Admin | Ubah nama kategori |
| `DELETE` | `/api/categories/:id` | Admin | Hapus kategori |

### 4. Items (Laporan Barang)
| Method | Endpoint | Akses | Deskripsi |
|---|---|---|---|
| `GET` | `/api/items` | Publik | Daftar laporan (query: `q`, `type`, `categoryId`, `status`, `sort`, `page`, `limit`) |
| `GET` | `/api/items/me` | Bearer JWT | Daftar laporan yang dibuat oleh user saat ini |
| `GET` | `/api/items/:id` | Publik | Detail satu laporan barang |
| `POST` | `/api/items` | Bearer JWT | Buat laporan (`multipart/form-data`, field file opsional: `image`) |
| `PATCH` | `/api/items/:id` | Pemilik / Admin | Edit laporan (`multipart/form-data`, field file opsional: `image`) |
| `DELETE` | `/api/items/:id` | Pemilik / Admin | Hapus laporan |

Pemetaan nilai enum ↔ tampilan UI:
- `type`: `LOST` = **Hilang**, `FOUND` = **Ditemukan**
- `status`: `OPEN` = terbuka, `CLAIMED` = sudah diklaim

Contoh response `GET /api/items`:
```json
{
  "data": [
    {
      "id": 1,
      "reporterId": 2,
      "categoryId": 1,
      "type": "FOUND",
      "name": "Dompet Cokelat",
      "description": "Dompet berwarna cokelat ditemukan di area meja baca.",
      "location": "Perpustakaan Kampus",
      "eventDate": "2026-12-02",
      "imageUrl": null,
      "status": "OPEN",
      "category": { "id": 1, "name": "Aksesori" },
      "reporter": { "id": 2, "name": "Budi Santoso", "email": "budi@student.telkomuniversity.ac.id" }
    }
  ],
  "meta": {
    "page": 1,
    "limit": 12,
    "total": 5,
    "totalPages": 1
  }
}
```

### 5. Claims (Klaim Kepemilikan)
| Method | Endpoint | Akses | Deskripsi |
|---|---|---|---|
| `POST` | `/api/items/:id/claims` | Bearer JWT | Ajukan klaim dengan body `{ "proofDescription": "..." }` |
| `GET` | `/api/claims/me` | Bearer JWT | Daftar klaim yang diajukan oleh user saat ini |
| `GET` | `/api/claims/incoming` | Bearer JWT | Daftar klaim masuk terhadap barang yang dilaporkan user saat ini |
| `GET` | `/api/items/:id/claims` | Pelapor / Admin | Daftar klaim untuk satu barang tertentu |
| `PATCH` | `/api/claims/:id/approve` | Pelapor / Admin | Setujui klaim (otomatis mengubah barang menjadi `CLAIMED` & menolak klaim lain) |
| `PATCH` | `/api/claims/:id/reject` | Pelapor / Admin | Tolak klaim |

Aturan bisnis klaim:
1. Klaim **hanya berlaku untuk barang `FOUND` (Ditemukan)**; mengklaim laporan `LOST` ditolak `400 Bad Request`.
2. Pelapor tidak dapat mengklaim laporannya sendiri (`400 Bad Request`).
3. Satu user hanya dapat memiliki satu klaim berstatus `PENDING` per barang (`409 Conflict`).
4. Hanya pelapor barang atau admin yang dapat menyetujui atau menolak klaim (`403 Forbidden`).

### 6. Admin
Seluruh endpoint `/api/admin/*` wajib menyertakan Bearer JWT dengan role `ADMIN` (role `USER` ditolak `403 Forbidden`, tanpa token ditolak `401 Unauthorized`).

| Method | Endpoint | Role | Deskripsi |
|---|---|---|---|
| `GET` | `/api/admin/stats` | `ADMIN` | Ringkasan statistik `users`, `items`, dan `claims` |
| `GET` | `/api/admin/users` | `ADMIN` | Daftar pengguna terpaginasi (query: `page`, `limit`, `search`, `role`) |
| `PATCH` | `/api/admin/users/:id/role` | `ADMIN` | Ubah role pengguna (`{ "role": "USER" \| "ADMIN" }`) |
| `GET` | `/api/admin/claims` | `ADMIN` | Daftar seluruh klaim terpaginasi (query: `page`, `limit`, `status`) |
| `GET` | `/api/admin/items` | `ADMIN` | Daftar seluruh laporan barang beserta pelapor (query: `page`, `limit`, `search`, `status`, `type`, `categoryId`, `sort`) |

Catatan pengelolaan oleh Admin:
- Untuk menyetujui atau menolak klaim, Admin menggunakan endpoint yang sudah ada: `PATCH /api/claims/:id/approve` dan `PATCH /api/claims/:id/reject` (`Pelapor / ADMIN`).
- Untuk mengelola kategori, Admin menggunakan `POST /api/categories`, `PATCH /api/categories/:id`, dan `DELETE /api/categories/:id` (`ADMIN`).
- Admin tidak dapat menurunkan role dirinya sendiri dan sistem menolak penurunan role admin terakhir (`400 Bad Request`).

Contoh response `GET /api/admin/stats`:
```json
{
  "users": {
    "total": 3,
    "admins": 1
  },
  "items": {
    "total": 5,
    "open": 5,
    "claimed": 0,
    "lost": 2,
    "found": 3
  },
  "claims": {
    "total": 0,
    "pending": 0,
    "approved": 0,
    "rejected": 0
  }
}
```

#### Ringkasan Role Akses per Endpoint

| Endpoint Group | Publik | `USER` | `ADMIN` |
|---|---|---|---|
| `GET /api/health`, `POST /api/auth/register`, `POST /api/auth/login` | Ya | Ya | Ya |
| `GET /api/categories`, `GET /api/items`, `GET /api/items/:id` | Ya | Ya | Ya |
| `GET /api/auth/me`, `GET/PATCH /api/users/me`, `GET/POST /api/items`, `POST /api/items/:id/claims`, `GET /api/claims/me`, `GET /api/claims/incoming` | Tidak | Ya | Ya |
| `PATCH/DELETE /api/items/:id`, `GET /api/items/:id/claims`, `PATCH /api/claims/:id/approve\|reject` | Tidak | Pemilik/Pelapor | Ya |
| `POST/PATCH/DELETE /api/categories*`, `GET/PATCH /api/admin/*` | Tidak | Tidak (`403`) | Ya |

---

## Format Error Standar
```json
{
  "statusCode": 400,
  "message": ["proofDescription must be longer than or equal to 5 characters"],
  "error": "Bad Request",
  "timestamp": "2026-12-04T11:05:00.000Z",
  "path": "/api/items/1/claims"
}
```
