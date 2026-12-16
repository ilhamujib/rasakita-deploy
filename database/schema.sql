-- ============================================================================
-- DDL Basis Data: Sistem Pemesanan Restoran Berbasis QR Code (RasaKita)
-- Acuan: ADPL_SDD_Roda5.pdf Bab 4.4 (10 Tabel)
-- Catatan Revisi:
--   1. Posisi DEFAULT CURRENT_TIMESTAMP pada daftar_pesanan_dapur dipastikan
--      berada pada kolom waktu_masuk.
--   2. Constraint uq_keranjang_meja (id_meja) pada tabel keranjang diubah
--      menjadi index biasa idx_keranjang_meja (id_meja) agar satu meja dapat
--      melakukan pemesanan berulang; aturan maksimal 1 keranjang berstatus
--      'Aktif' per meja ditegakkan di lapisan PesananController.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS db_restoran_qr
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_restoran_qr;

CREATE TABLE IF NOT EXISTS pengguna (
  id_pengguna INT NOT NULL AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL,
  PRIMARY KEY (id_pengguna),
  UNIQUE KEY uq_pengguna_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS kategori_menu (
  id_kategori INT NOT NULL AUTO_INCREMENT,
  nama_kategori VARCHAR(100) NOT NULL,
  PRIMARY KEY (id_kategori)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS menu (
  id_menu INT NOT NULL AUTO_INCREMENT,
  id_pengguna INT NOT NULL,
  id_kategori INT NOT NULL,
  nama_menu VARCHAR(100) NOT NULL,
  harga DECIMAL(10,2) NOT NULL,
  deskripsi TEXT NULL,
  ketersediaan BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id_menu),
  CONSTRAINT fk_menu_pengguna
    FOREIGN KEY (id_pengguna) REFERENCES pengguna (id_pengguna)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_menu_kategori
    FOREIGN KEY (id_kategori) REFERENCES kategori_menu (id_kategori)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS meja (
  id_meja INT NOT NULL AUTO_INCREMENT,
  nomor_meja VARCHAR(10) NOT NULL,
  qr_code VARCHAR(255) NOT NULL,
  status_meja VARCHAR(20) NOT NULL,
  PRIMARY KEY (id_meja),
  UNIQUE KEY uq_meja_nomor (nomor_meja),
  UNIQUE KEY uq_meja_qr_code (qr_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS keranjang (
  id_keranjang INT NOT NULL AUTO_INCREMENT,
  id_meja INT NOT NULL,
  tanggal_dibuat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status_keranjang VARCHAR(20) NOT NULL,
  PRIMARY KEY (id_keranjang),
  KEY idx_keranjang_meja (id_meja),
  CONSTRAINT fk_keranjang_meja
    FOREIGN KEY (id_meja) REFERENCES meja (id_meja)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS pesanan (
  nomor_pesanan VARCHAR(20) NOT NULL,
  id_meja INT NOT NULL,
  id_keranjang INT NOT NULL,
  tanggal_pesanan DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status_pesanan ENUM('MENUNGGU', 'DIPROSES', 'SELESAI') NOT NULL DEFAULT 'MENUNGGU',
  PRIMARY KEY (nomor_pesanan),
  UNIQUE KEY uq_pesanan_keranjang (id_keranjang),
  CONSTRAINT fk_pesanan_meja
    FOREIGN KEY (id_meja) REFERENCES meja (id_meja)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_pesanan_keranjang
    FOREIGN KEY (id_keranjang) REFERENCES keranjang (id_keranjang)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS detail_pesanan (
  id_detail INT NOT NULL AUTO_INCREMENT,
  nomor_pesanan VARCHAR(20) NOT NULL,
  id_menu INT NOT NULL,
  jumlah INT NOT NULL,
  catatan VARCHAR(255) NULL,
  subtotal DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (id_detail),
  CONSTRAINT fk_detail_pesanan
    FOREIGN KEY (nomor_pesanan) REFERENCES pesanan (nomor_pesanan)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_detail_menu
    FOREIGN KEY (id_menu) REFERENCES menu (id_menu)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS daftar_pesanan_dapur (
  id_daftar INT NOT NULL AUTO_INCREMENT,
  nomor_pesanan VARCHAR(20) NOT NULL,
  waktu_masuk DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status_antrean VARCHAR(20) NOT NULL,
  waktu_mulai_diproses DATETIME NULL,
  waktu_selesai DATETIME NULL,
  PRIMARY KEY (id_daftar),
  UNIQUE KEY uq_dapur_pesanan (nomor_pesanan),
  CONSTRAINT fk_dapur_pesanan
    FOREIGN KEY (nomor_pesanan) REFERENCES pesanan (nomor_pesanan)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS transaksi_pembayaran (
  id_transaksi INT NOT NULL AUTO_INCREMENT,
  nomor_pesanan VARCHAR(20) NOT NULL,
  tanggal_transaksi DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  total_pembayaran DECIMAL(12,2) NOT NULL,
  metode_pembayaran VARCHAR(30) NOT NULL,
  status_pembayaran VARCHAR(20) NOT NULL,
  PRIMARY KEY (id_transaksi),
  UNIQUE KEY uq_transaksi_pesanan (nomor_pesanan),
  CONSTRAINT fk_transaksi_pesanan
    FOREIGN KEY (nomor_pesanan) REFERENCES pesanan (nomor_pesanan)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS nota (
  id_nota INT NOT NULL AUTO_INCREMENT,
  id_transaksi INT NOT NULL,
  tanggal_nota DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  total_nota DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (id_nota),
  UNIQUE KEY uq_nota_transaksi (id_transaksi),
  CONSTRAINT fk_nota_transaksi
    FOREIGN KEY (id_transaksi) REFERENCES transaksi_pembayaran (id_transaksi)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
