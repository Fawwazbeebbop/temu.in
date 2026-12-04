# Panduan Provisioning AWS EC2 & Cleanup (Soal 3 & Soal 6)

Dokumen ini memandu langkah eksekusi pada AWS Console beserta daftar screenshot yang perlu diambil untuk laporan Assignment 11.

## Bagian A — Provisioning EC2 & Menjalankan Bash Script (Soal 3)

1. **Launch Instance di AWS EC2**
   - Masuk ke **EC2 → Instances → Launch instances**.
   - Nama instance: `temuin-ec2`.
   - OS Image (AMI): **Ubuntu Server 24.04 LTS** (Free tier eligible).
   - Instance type: `t2.micro` atau `t3.micro`.
   - Key pair: buat baru (mis. `temuin-key.pem`) dan unduh.
   - Network / Security Group: izinkan **SSH (22)** dari IP sendiri, serta **Custom TCP (3000)** jika ingin mengakses Swagger API dari browser.
   - Storage (EBS): sesuaikan kapasitas (mis. **8 GB – 16 GB gp3**).
   - *(Ambil screenshot konfigurasi OS, kapasitas storage, dan status instance `Running`.)*

2. **Koneksi SSH ke EC2**
   ```bash
   chmod 400 temuin-key.pem
   ssh -i temuin-key.pem ubuntu@<EC2_PUBLIC_IP>
   ```
   *(Ambil screenshot terminal berhasil masuk ke Linux EC2.)*

3. **Menjalankan Bash Script (`scripts/setup-ec2.sh`)**
   Jika kode sudah di-push ke GitHub:
   ```bash
   curl -fsSL https://raw.githubusercontent.com/Fawwazbeebbop/temu.in/main/scripts/setup-ec2.sh -o setup-ec2.sh
   chmod +x setup-ec2.sh
   ./setup-ec2.sh
   ```
   Atau salin langsung file `scripts/setup-ec2.sh` ke EC2 lalu jalankan `./setup-ec2.sh`.
   *(Ambil screenshot proses eksekusi script sampai output `{"status":"ok","db":"up",...}` muncul.)*

---

## Bagian B — Menghapus / Destroy Seluruh Resource (Soal 6)

Setelah semua screenshot dokumentasi selesai diambil, pastikan **semua resource dihapus** agar tidak menimbulkan tagihan:

1. **EC2 → Instances:** pilih `temuin-ec2` → **Instance state → Terminate (delete) instance** → tunggu status berubah menjadi **`Terminated`**.
2. **EC2 → Volumes:** pastikan EBS volume yang terkait sudah ikut terhapus (daftar kosong / tidak ada volume `available` yang tertinggal).
3. **EC2 → Elastic IPs:** pastikan tidak ada Elastic IP yang masih dialokasikan.
4. **EC2 → Security Groups & Key Pairs:** hapus security group `launch-wizard-*` / custom dan key pair `temuin-key` yang dibuat untuk pengujian.
5. *(Ambil screenshot halaman Instances berstatus `Terminated` dan halaman Volumes kosong sebagai bukti Soal 6.)*
