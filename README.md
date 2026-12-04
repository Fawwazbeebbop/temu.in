# Temu.in

Repositori ini merupakan proyek tugas besar mata kuliah **Cloud Computing and Distributed System**.

**Group 8:**
1. Fawwaz Maulana - 103012580040
2. M. Bintang Rayhan Fahrezy - 103012580052
3. Ida Bagus Pranandia Tantra - 103012580037
4. M. Ihsan Firjatulloh Al-Khasaf - 13012580061

**Temu.in** adalah aplikasi berbasis web yang membantu sivitas akademika melaporkan, mencari, dan menemukan kembali barang hilang di lingkungan kampus. Pengguna dapat membuat laporan barang hilang maupun ditemukan, mencari laporan melalui dashboard dan halaman pencarian berfilter, serta mengajukan dan memverifikasi klaim kepemilikan atas barang temuan.

---

## Tech Stack

| Layer | Teknologi |
|---|---|
| **Frontend** | React 18 + Vite + TypeScript, React Router v6, Axios |
| **Backend** | NestJS + TypeScript, TypeORM, JWT + Passport, `class-validator`, Multer, Swagger |
| **Database** | MySQL 8.4 (via Docker Compose) + Adminer |
| **Deployment / Cloud** | Docker & Docker Compose, AWS EC2 (`scripts/setup-ec2.sh`) |

---

## Struktur Repositori

```text
temu.in/
├── backend/                 # REST API NestJS + TypeORM + MySQL
├── frontend/                # Aplikasi web React + Vite (TypeScript)
├── scripts/
│   └── setup-ec2.sh         # Bash script provisioning & deploy di AWS EC2
├── docs/
│   ├── api.md               # Kontrak lengkap REST API
│   ├── architecture.md      # Diagram arsitektur, ERD, dan analisis 3-tier cloud
│   ├── ec2.md               # Panduan langkah EC2 & cleanup resource
│   └── screenshots/         # Folder dokumentasi screenshot pengujian
├── docker-compose.yml       # MySQL 8.4, Adminer, dan container backend
├── .env.example             # Template environment variable root
└── README.md
```

---

## Cara Menjalankan (Mode Pengembangan)

### Prasyarat
- Node.js >= 20 & npm
- Docker Desktop (untuk menjalankan MySQL & Adminer)

### 1. Jalankan Database MySQL & Adminer
```bash
cp .env.example .env
docker compose up -d mysql adminer
```
- MySQL berjalan di `localhost:3306`
- Adminer (GUI database) dapat diakses di `http://localhost:8080` (System: `MySQL`, Server: `mysql`, Username: `temuin`, Password: `temuin123`, Database: `temuin_db`)

### 2. Jalankan Backend (`backend/`)
```bash
cd backend
cp .env.example .env
npm install
npm run migration:run
npm run seed
npm run start:dev
```
- REST API: `http://localhost:3000/api`
- Dokumentasi Swagger: `http://localhost:3000/api/docs`
- Health check: `http://localhost:3000/api/health`

### 3. Jalankan Frontend (`frontend/`)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
- Aplikasi web: `http://localhost:5173`

---

## Menjalankan Full Container (Deploy / EC2)

Untuk menjalankan MySQL sekaligus Backend di dalam container Docker:
```bash
docker compose --profile full up -d --build
docker compose --profile full exec backend npm run migration:run
docker compose --profile full exec backend npm run seed
```

---

## Dokumentasi Tambahan
- Panduan Backend & Akun Demo: [backend/README.md](./backend/README.md)
- Panduan Frontend & Mapping Layar Figma: [frontend/README.md](./frontend/README.md)
- Kontrak Endpoint HTTP REST API: [docs/api.md](./docs/api.md)
- Arsitektur Sistem & Analisis Cloud 3-Tier: [docs/architecture.md](./docs/architecture.md)
- Panduan AWS EC2 & Terminasi Resource: [docs/ec2.md](./docs/ec2.md)
