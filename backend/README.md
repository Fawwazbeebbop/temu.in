# Temu.in — Backend (NestJS + TypeORM + MySQL)

Backend REST API untuk aplikasi Lost & Found kampus **Temu.in**. Dirancang **stateless** (autentikasi Bearer JWT), terkonfigurasi via environment variable, dan dilengkapi endpoint `/api/health` untuk kebutuhan Load Balancer / Auto Scaling.

## Setup Cepat

1. Pastikan container MySQL berjalan dari root repo:
   ```bash
   docker compose up -d mysql adminer
   ```
2. Salin konfigurasi environment dan pasang dependensi:
   ```bash
   cd backend
   cp .env.example .env
   npm install
   ```
3. Jalankan migrasi tabel dan data awal (seed):
   ```bash
   npm run migration:run
   npm run seed
   ```
4. Jalankan server pengembangan:
   ```bash
   npm run start:dev
   ```

- Base URL API: `http://localhost:3000/api`
- Swagger UI: `http://localhost:3000/api/docs`
- File statis foto laporan: `http://localhost:3000/uploads/<nama-file>`

## Akun Demo (Hasil `npm run seed`)

| Nama | Email | Password | Role |
|---|---|---|---|
| Pengguna Demo | `demo@example.com` | `password123` | `USER` |
| Budi Santoso | `budi@student.telkomuniversity.ac.id` | `password123` | `USER` |
| Admin Temu.in | `admin@temuin.ac.id` | `admin123` | `ADMIN` |

Seeder juga otomatis mengisi 5 kategori (`Aksesori`, `Elektronik`, `Tas`, `Dokumen`, `Lainnya`) serta 5 contoh laporan barang sesuai mockup Figma (`Dompet Cokelat`, `Ponsel Hitam`, `Kunci Motor`, `Tas Ransel`, `Kartu Mahasiswa`).

## Daftar Script `npm`

| Perintah | Fungsi |
|---|---|
| `npm run start:dev` | Menjalankan server dengan hot-reload |
| `npm run build` | Kompilasi TypeScript ke folder `dist/` |
| `npm run start:prod` | Menjalankan hasil build (`node dist/main`) |
| `npm run migration:run` | Menjalankan migrasi skema database |
| `npm run migration:revert` | Membatalkan migrasi terakhir |
| `npm run seed` | Mengisi kategori, akun demo, dan contoh laporan |
| `npm run lint` | Pemeriksaan kode dengan ESLint |
| `npm run test` | Menjalankan unit test dengan Jest |
