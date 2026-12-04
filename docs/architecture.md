# Arsitektur Sistem — Temu.in

Dokumen ini merangkum desain sistem aplikasi **Temu.in**, relasi database, alur klaim, serta analisis arsitektur cloud (mendukung Assignment 11 nomor 2, 4, dan 5).

## 1. Arsitektur Aplikasi (Pengembangan & Single Host)

```mermaid
flowchart LR
  B["Browser Pengguna"] --> FE["Frontend: React + Vite (:5173)"]
  FE -->|"HTTP REST /api + JWT"| BE["Backend: NestJS (:3000)"]
  BE -->|"TypeORM"| DB[("MySQL 8.4 (:3306)")]
  BE --- UP[["Folder uploads/"]]
```

## 2. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
  USERS ||--o{ ITEMS : "melaporkan"
  USERS ||--o{ CLAIMS : "mengajukan"
  CATEGORIES ||--o{ ITEMS : "mengelompokkan"
  ITEMS ||--o{ CLAIMS : "diklaim"

  USERS {
    int id PK
    string name
    string email UK
    string password_hash
    enum role "USER, ADMIN"
    datetime created_at
    datetime updated_at
  }
  CATEGORIES {
    int id PK
    string name UK
  }
  ITEMS {
    int id PK
    int reporter_id FK
    int category_id FK
    enum type "LOST, FOUND"
    string name
    text description
    string location
    date event_date
    string image_url
    enum status "OPEN, CLAIMED"
    datetime created_at
    datetime updated_at
  }
  CLAIMS {
    int id PK
    int item_id FK
    int claimant_id FK
    text proof_description
    enum status "PENDING, APPROVED, REJECTED"
    datetime created_at
    datetime updated_at
  }
```

## 3. Potensi Masalah pada Deployment Single EC2 (Bahan Soal 4)

Apabila seluruh beban aplikasi dijalankan hanya pada **satu instance EC2 tunggal**, terdapat 3 masalah utama:

1. **Single Point of Failure (SPOF) / Tidak Ada Redundansi**
   Jika satu-satunya instance EC2 atau Availability Zone tempatnya berada mengalami gangguan hardware, kegagalan jaringan, maupun reboot saat maintenance OS, seluruh layanan Temu.in langsung tidak dapat diakses (downtime 100%).
2. **Keterbatasan Skalabilitas saat Lonjakan Trafik**
   Kapasitas CPU dan RAM satu instance bersifat tetap (*fixed*). Ketika banyak mahasiswa mengakses dan mengunggah laporan secara bersamaan (misalnya seusai jam kuliah atau masa ujian), antrean request HTTP meningkat tajam hingga berujung `502/504 Timeout` atau kehabisan memori (*Out of Memory*).
3. **Latensi Tinggi (*High Latency*)**
   Tanpa pembagian beban dan penempatan dekat pengguna, satu server yang sibuk memproses autentikasi bcrypt, kueri pencarian, dan pembacaan data sekaligus menyebabkan waktu tunggu (*response time*) meningkat, terlebih bagi pengguna yang jauh dari region server.

## 4. Usulan Arsitektur Three-Tier Cloud yang Skalabel (Bahan Soal 5)

```mermaid
flowchart TB
  U["Pengguna (Browser)"] --> ALB["Internet-facing Application Load Balancer"]

  subgraph VPC["AWS VPC (Region terdekat, mis. ap-southeast-3 Jakarta)"]
    subgraph AZ1["Availability Zone A"]
      FE1["Presentation Tier: Frontend Instance (ASG)"]
      BE1["Application Tier: NestJS Stateless Instance (ASG)"]
      DB1[("Data Tier: RDS MySQL Primary")]
    end
    subgraph AZ2["Availability Zone B"]
      FE2["Presentation Tier: Frontend Instance (ASG)"]
      BE2["Application Tier: NestJS Stateless Instance (ASG)"]
      DB2[("Data Tier: RDS MySQL Standby Multi-AZ")]
    end
  end

  ALB --> FE1 & FE2
  FE1 & FE2 --> ILB["Internal Load Balancer"]
  ILB -->|"Health check GET /api/health"| BE1 & BE2
  BE1 & BE2 --> DB1
  DB1 -.->|"Synchronous replication"| DB2
```

### Kesiapan Kode Backend terhadap Arsitektur Ini
- **Stateless Authentication (JWT):** Sesi pengguna tidak disimpan di memori lokal instance, sehingga Application Load Balancer bebas meneruskan request ke instance NestJS mana pun di dalam Auto Scaling Group.
- **Endpoint `GET /api/health`:** Digunakan oleh Target Group Load Balancer untuk memantau kesehatan aplikasi dan koneksi MySQL secara berkala, serta mengganti instance yang tidak sehat secara otomatis.
- **12-Factor Configuration (`.env`):** Alamat host database, kredensial, dan origin CORS dipisahkan dari kode sumber sehingga mudah diarahkan ke RDS Multi-AZ tanpa mengubah kode.
