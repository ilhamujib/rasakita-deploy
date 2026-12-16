-- ============================================================================
-- Seed Data Awal: Sistem Pemesanan Restoran Berbasis QR Code (RasaKita)
-- Acuan: ADPL_SDD_Roda5.pdf (Mockup-01, WF-02, Bab 4.3, Bab 7.3)
-- ============================================================================

USE db_restoran_qr;

-- 1. 5 Akun Staf (password di-hash bcrypt cost factor 10 dengan salt unik)
-- Kredensial demo:
--   admin   / admin123   (Admin)
--   kasir   / kasir123   (Kasir)
--   kitchen / kitchen123 (Kitchen)
--   pelayan / pelayan123 (Pelayan)
--   pemilik / pemilik123 (Pemilik Restoran)
INSERT INTO pengguna (id_pengguna, username, password, role) VALUES
  (1, 'admin',   '$2a$10$rj3p1KqPIvxqtO2vH20k6emMZeRy.vok7FnYjmw/0vBQdCw9RkaYu', 'Admin'),
  (2, 'kasir',   '$2a$10$qd38LtZOrX1hrBoNZ4e7PuljJP2IxQEOrPFDQAe4cgORtexFy71Cy', 'Kasir'),
  (3, 'kitchen', '$2a$10$dAQeEu2NXcLAiFJc/zZ3G.j/8w3UkEMasp6FqoklkVMuNhGx2mn4C', 'Kitchen'),
  (4, 'pelayan', '$2a$10$zOWRVxlkO/b5XNUVxIM9guPGxiSwRjb6tJyjCloZVsS69vgxyVdiS', 'Pelayan'),
  (5, 'pemilik', '$2a$10$7FKQ80skILN8O8onSzBHSOIaKAtEIe6aOxirtk0FebCseBPQKtiaC', 'Pemilik Restoran')
ON DUPLICATE KEY UPDATE
  password = VALUES(password),
  role = VALUES(role);

-- 2. Meja 01 s.d. 08 dengan kode QR unik (RASAKITA-MEJA-01 s.d. RASAKITA-MEJA-08)
INSERT INTO meja (id_meja, nomor_meja, qr_code, status_meja) VALUES
  (1, '01', 'RASAKITA-MEJA-01', 'Tersedia'),
  (2, '02', 'RASAKITA-MEJA-02', 'Tersedia'),
  (3, '03', 'RASAKITA-MEJA-03', 'Tersedia'),
  (4, '04', 'RASAKITA-MEJA-04', 'Tersedia'),
  (5, '05', 'RASAKITA-MEJA-05', 'Tersedia'),
  (6, '06', 'RASAKITA-MEJA-06', 'Tersedia'),
  (7, '07', 'RASAKITA-MEJA-07', 'Tersedia'),
  (8, '08', 'RASAKITA-MEJA-08', 'Tersedia')
ON DUPLICATE KEY UPDATE
  qr_code = VALUES(qr_code),
  status_meja = VALUES(status_meja);

-- 3. Kategori Menu (sesuai chip filter Mockup-01: Makanan, Minuman, Camilan)
INSERT INTO kategori_menu (id_kategori, nama_kategori) VALUES
  (1, 'Makanan'),
  (2, 'Minuman'),
  (3, 'Camilan')
ON DUPLICATE KEY UPDATE
  nama_kategori = VALUES(nama_kategori);

-- 4. 4 Menu Utama sesuai Mockup-01 & WF-02 (dikelola oleh Admin id_pengguna = 1)
INSERT INTO menu (id_menu, id_pengguna, id_kategori, nama_menu, harga, deskripsi, ketersediaan) VALUES
  (1, 1, 1, 'Nasi Goreng',    25000.00, 'Nasi goreng dengan bumbu khas, telur, dan sayuran. Disajikan dengan acar dan kerupuk.', TRUE),
  (2, 1, 1, 'Mie Goreng',     23000.00, 'Mie goreng gurih dengan bumbu rempah pilihan, telur, sayuran segar, dan taburan bawang goreng.', TRUE),
  (3, 1, 2, 'Es Teh Manis',    8000.00, 'Teh pilihan diseduh segar disajikan dingin dengan gula alami dan irisan lemon.', TRUE),
  (4, 1, 3, 'Kentang Goreng', 15000.00, 'Kentang goreng renyah keemasan disajikan hangat bersama saus sambal.', TRUE)
ON DUPLICATE KEY UPDATE
  id_kategori = VALUES(id_kategori),
  nama_menu = VALUES(nama_menu),
  harga = VALUES(harga),
  deskripsi = VALUES(deskripsi),
  ketersediaan = VALUES(ketersediaan);
