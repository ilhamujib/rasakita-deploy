# RasaKita — Sistem Pemesanan Restoran Berbasis QR Code

Prototype web full-stack **RasaKita** (Kelompok Roda 5 — ADPL) berdasarkan dokumen [ADPL_SDD_Roda5.pdf](docs/ADPL_SDD_Roda5.pdf).

> **Catatan Mode Demo:** Aplikasi ini berjalan sebagai **prototipe demo interaktif** untuk keperluan simulasi, presentasi, dan pengujian seluruh 6 peran RasaKita. Antarmuka dilengkapi `DemoBanner` global di bagian atas, badge `DEMO` pada header, keterangan pada halaman login, serta tombol floating **Mode Demo** (`DemoQuickSwitcher`) di pojok kanan bawah untuk berpindah meja atau akun staf dengan cepat. Karena backend demo di-host menggunakan paket **Render Free**, akses atau permintaan pertama setelah server *idle* dapat mengalami ***cold start*** sekitar **±30–60 detik** sebelum server merespons secara normal.

## Struktur Proyek

- `database/` — DDL 10 tabel (`schema.sql`) dan data awal (`seed.sql`) untuk MySQL (`db_restoran_qr`).
- `backend/` — REST API MVC berbasis Node.js + Express.js + `mysql2/promise` + JWT + `bcryptjs` + SSE.
- `frontend/` — Antarmuka React (Vite) + Tailwind CSS mencakup seluruh 12 layar SDD (`WF-01` s.d. `WF-12`), halaman pembuka Scan QR (`/` — `UC-01`), `DemoBanner`, dan tombol floating **Mode Demo** (`DemoQuickSwitcher`).

## Daftar 12 Layar SDD (`WF-01` s.d. `WF-12`) + Halaman Pembuka Scan QR

| Kode | Layar | Rute | Aktor |
|---|---|---|---|
| `UC-01` | Halaman Pembuka Scan QR Meja | `/` | Pelanggan |
| `WF-01` | Halaman Menu Utama | `/meja/:qrCode` | Pelanggan |
| `WF-02` | Halaman Detail dan Pemilihan Menu | `/meja/:qrCode/menu/:idMenu` | Pelanggan |
| `WF-03` | Halaman Keranjang Pesanan | `/meja/:qrCode/keranjang` | Pelanggan |
| `WF-04` | Halaman Konfirmasi Pesanan | `/meja/:qrCode/pesanan/:nomorPesanan` | Pelanggan |
| `WF-05` | Halaman Pesanan Masuk | `/dapur` | Kitchen, Pelayan |
| `WF-06` | Halaman Pembaruan Status Pesanan | `/dapur/pesanan/:nomorPesanan` | Kitchen, Pelayan |
| `WF-07` | Halaman Manajemen Menu | `/admin/menu` | Admin |
| `WF-08` | Halaman Pembayaran | `/kasir` | Kasir |
| `WF-09` | Halaman Nota | `/kasir/nota/:idTransaksi` | Kasir, Admin, Pemilik Restoran |
| `WF-10` | Halaman Laporan Transaksi | `/laporan` | Pemilik Restoran, Admin |
| `WF-11` | Halaman Login | `/login` | Admin, Kasir, Kitchen, Pelayan, Pemilik Restoran |
| `WF-12` | Halaman Manajemen Meja & QR Code | `/admin/meja` | Admin |

## Catatan Revisi Skema Basis Data (Sinkronisasi SDD Bab 4.4)

1. **Tabel `daftar_pesanan_dapur`**: Posisi `DEFAULT CURRENT_TIMESTAMP` dipastikan berada pada kolom `waktu_masuk DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP`.
2. **Tabel `keranjang` (`uq_keranjang_meja` → `idx_keranjang_meja`)**:
   - Pada DDL SDD awal Bab 4.4, kolom `id_meja` pada tabel `keranjang` memiliki `UNIQUE KEY uq_keranjang_meja (id_meja)` bersamaan dengan `UNIQUE KEY uq_pesanan_keranjang (id_keranjang)` dan `ON DELETE RESTRICT` pada tabel `pesanan`.
   - Pada implementasi ini, `uq_keranjang_meja (id_meja)` diubah menjadi index biasa **`KEY idx_keranjang_meja (id_meja)`**, sementara aturan bisnis **maksimal 1 keranjang berstatus `'Aktif'` per meja** ditegakkan pada lapisan aplikasi (`PesananController.initOrGetKeranjang()`). Dengan demikian, meja (mis. Meja 08) dapat melakukan pemesanan berulang kali secara berurutan tanpa perlu reset database.
3. **Kontrak Payload `POST /api/v1/pesanan`**:
   - Request menyertakan `{ id_meja, id_keranjang, qr_code, items }`.
   - Field `items` disertakan pada payload karena skema 10 tabel inti SDD pada tabel `keranjang` tidak memiliki tabel terpisah `detail_keranjang`, sehingga daftar item yang dipilih pelanggan di sisi klien divalidasi ulang ketersediaan dan harganya di sisi server sebelum disimpan ke `detail_pesanan`.
   - Field `qr_code` disertakan untuk mengikat akses pelanggan ke identitas meja yang dipindai sesuai keamanan integrasi SDD Bab 7.3 (mencegah manipulasi `id_meja` lintas meja).

## Catatan Penyesuaian Deployment (DPL-01)

- Implementasi proyek ini menggunakan **Node.js + Express (`mysql2/promise`)** di sisi backend dan **React + Vite** di sisi frontend sebagai realisasi modern dari arsitektur MVC pada dokumen SDD (menggantikan artefak `.war`/JDBC).
- **Lingkungan demo yang di-deploy:** Frontend menggunakan **Vercel**, backend menggunakan **Render Free**, dan basis data menggunakan **TiDB Cloud**. Pada paket Render Free, layanan backend akan memasuki kondisi *idle* jika tidak menerima trafik dan memerlukan ***cold start*** sekitar **±30–60 detik** pada permintaan pertama saat baru bangun.
- **Rekomendasi lingkungan produksi:**
  - Gunakan *reverse proxy* (**Nginx** atau **Caddy**) dengan enkripsi **HTTPS TLS 1.2/1.3**.
  - Gunakan akun MySQL berprinsip *least privilege* khusus aplikasi (bukan akun `root`).
  - Jalankan aplikasi dengan `NODE_ENV=production` dan pastikan `JWT_SECRET` diisi dengan kunci acak yang kuat di `backend/.env` (tanpa nilai fallback).
  - Jadwalkan pencadangan basis data harian dengan `npm run db:backup` (menghasilkan `backup_transaksi.bak` sesuai SDD Bab 7.2 & NFR-10) melalui `cron` (Linux) atau **Task Scheduler** (Windows).

## Kredensial Akun Staf Awal (`seed.sql`)

Seluruh kata sandi di-hash menggunakan **bcrypt (cost factor 10)** dengan salt unik:

| Peran (`role`) | Username | Password (Demo) |
|---|---|---|
| `Admin` | `admin` | `admin123` |
| `Kasir` | `kasir` | `kasir123` |
| `Kitchen` | `kitchen` | `kitchen123` |
| `Pelayan` | `pelayan` | `pelayan123` |
| `Pemilik Restoran` | `pemilik` | `pemilik123` |

## Cara Menjalankan Full-Stack

1. Pastikan layanan **MySQL** (XAMPP) aktif di port `3306`.
2. **Inisialisasi Database & Jalankan Backend** (Terminal 1):
   ```powershell
   cd backend
   npm.cmd install
   npm.cmd run db:init
   npm.cmd start
   ```
   Backend berjalan di `http://localhost:3000`.
3. **Jalankan Frontend** (Terminal 2):
   ```powershell
   cd frontend
   npm.cmd install
   npm.cmd run dev
   ```
   Buka `http://localhost:5173` di browser — halaman awal membuka **Scan QR Code Meja (`UC-01`)** dengan pilihan kamera langsung, unggah gambar QR, pilih meja manual, dan daftar QR Meja 1–8. Gunakan tombol **Mode Demo** di pojok kanan bawah untuk berpindah antar meja dan 5 akun staf saat presentasi.
