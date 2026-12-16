-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 16, 2026 at 12:41 PM
-- Server version: 8.4.3
-- PHP Version: 8.3.33

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_restoran_qr`
--

-- --------------------------------------------------------

--
-- Table structure for table `daftar_pesanan_dapur`
--

CREATE TABLE `daftar_pesanan_dapur` (
  `id_daftar` int NOT NULL,
  `nomor_pesanan` varchar(20) NOT NULL,
  `waktu_masuk` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `status_antrean` varchar(20) NOT NULL,
  `waktu_mulai_diproses` datetime DEFAULT NULL,
  `waktu_selesai` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `daftar_pesanan_dapur`
--

INSERT INTO `daftar_pesanan_dapur` (`id_daftar`, `nomor_pesanan`, `waktu_masuk`, `status_antrean`, `waktu_mulai_diproses`, `waktu_selesai`) VALUES
(1, 'RSK26121518332155', '2026-12-16 01:33:21', 'SELESAI', '2026-12-16 02:21:07', '2026-12-16 02:27:36'),
(2, 'RSK26121612271832', '2026-12-16 19:27:18', 'SELESAI', '2026-12-16 19:27:57', '2026-12-16 19:28:04');

-- --------------------------------------------------------

--
-- Table structure for table `detail_pesanan`
--

CREATE TABLE `detail_pesanan` (
  `id_detail` int NOT NULL,
  `nomor_pesanan` varchar(20) NOT NULL,
  `id_menu` int NOT NULL,
  `jumlah` int NOT NULL,
  `catatan` varchar(255) DEFAULT NULL,
  `subtotal` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `detail_pesanan`
--

INSERT INTO `detail_pesanan` (`id_detail`, `nomor_pesanan`, `id_menu`, `jumlah`, `catatan`, `subtotal`) VALUES
(1, 'RSK26121518332155', 1, 2, NULL, 50000.00),
(2, 'RSK26121518332155', 2, 1, NULL, 23000.00),
(3, 'RSK26121612271832', 2, 1, NULL, 23000.00),
(4, 'RSK26121612271832', 3, 2, NULL, 16000.00);

-- --------------------------------------------------------

--
-- Table structure for table `kategori_menu`
--

CREATE TABLE `kategori_menu` (
  `id_kategori` int NOT NULL,
  `nama_kategori` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `kategori_menu`
--

INSERT INTO `kategori_menu` (`id_kategori`, `nama_kategori`) VALUES
(1, 'Makanan'),
(2, 'Minuman'),
(3, 'Camilan');

-- --------------------------------------------------------

--
-- Table structure for table `keranjang`
--

CREATE TABLE `keranjang` (
  `id_keranjang` int NOT NULL,
  `id_meja` int NOT NULL,
  `tanggal_dibuat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `status_keranjang` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `keranjang`
--

INSERT INTO `keranjang` (`id_keranjang`, `id_meja`, `tanggal_dibuat`, `status_keranjang`) VALUES
(1, 1, '2026-12-16 01:33:21', 'CHECKOUT'),
(2, 1, '2026-12-16 19:27:18', 'CHECKOUT');

-- --------------------------------------------------------

--
-- Table structure for table `meja`
--

CREATE TABLE `meja` (
  `id_meja` int NOT NULL,
  `nomor_meja` varchar(10) NOT NULL,
  `qr_code` varchar(255) NOT NULL,
  `status_meja` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `meja`
--

INSERT INTO `meja` (`id_meja`, `nomor_meja`, `qr_code`, `status_meja`) VALUES
(1, '08', 'MEJA-08', 'TERSEDIA');

-- --------------------------------------------------------

--
-- Table structure for table `menu`
--

CREATE TABLE `menu` (
  `id_menu` int NOT NULL,
  `id_pengguna` int NOT NULL,
  `id_kategori` int NOT NULL,
  `nama_menu` varchar(100) NOT NULL,
  `harga` decimal(10,2) NOT NULL,
  `deskripsi` text,
  `ketersediaan` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `menu`
--

INSERT INTO `menu` (`id_menu`, `id_pengguna`, `id_kategori`, `nama_menu`, `harga`, `deskripsi`, `ketersediaan`) VALUES
(1, 1, 1, 'Nasi Goreng', 25000.00, 'Nasi goreng dengan telur dan sayuran.', 1),
(2, 1, 1, 'Mie Goreng', 23000.00, 'Mie goreng dengan bumbu khas.', 1),
(3, 1, 2, 'Es Teh Manis', 8000.00, 'Teh manis dingin yang menyegarkan.', 1),
(4, 1, 3, 'Kentang Goreng', 15000.00, 'Kentang goreng renyah.', 1);

-- --------------------------------------------------------

--
-- Table structure for table `nota`
--

CREATE TABLE `nota` (
  `id_nota` int NOT NULL,
  `id_transaksi` int NOT NULL,
  `tanggal_nota` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `total_nota` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `nota`
--

INSERT INTO `nota` (`id_nota`, `id_transaksi`, `tanggal_nota`, `total_nota`) VALUES
(1, 1, '2026-12-16 02:34:41', 73000.00),
(2, 2, '2026-12-16 19:32:06', 39000.00);

-- --------------------------------------------------------

--
-- Table structure for table `pengguna`
--

CREATE TABLE `pengguna` (
  `id_pengguna` int NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `pengguna`
--

INSERT INTO `pengguna` (`id_pengguna`, `username`, `password`, `role`) VALUES
(1, 'admin', '$2y$10$ww8HcdCC7t6VMgWwVIiD4Oxwb6woLgFhNpopYCdvyNIreMh4fIvcW', 'admin'),
(2, 'kitchen', '$2y$10$ZBnoGAra3wxiH7v./SuXT.bantNBYc1tw1fgnNEJei1aGzA2Btmry', 'kitchen'),
(3, 'kasir', '$2y$10$v0ikhQaT5vuaTVU97.OtsuXstOU.lkFAFuNdKj6.XsevbQRpkhLPW', 'kasir'),
(4, 'pemilik', '$2y$10$.dX0c8lWkQcF7dJHuMfVwu/Dkci8gyvvWhdt3xcUoWgrbXHQrg.zK', 'pemilik');

-- --------------------------------------------------------

--
-- Table structure for table `pesanan`
--

CREATE TABLE `pesanan` (
  `nomor_pesanan` varchar(20) NOT NULL,
  `id_meja` int NOT NULL,
  `id_keranjang` int NOT NULL,
  `tanggal_pesanan` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `status_pesanan` enum('MENUNGGU','DIPROSES','SELESAI') NOT NULL DEFAULT 'MENUNGGU'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `pesanan`
--

INSERT INTO `pesanan` (`nomor_pesanan`, `id_meja`, `id_keranjang`, `tanggal_pesanan`, `status_pesanan`) VALUES
('RSK26121518332155', 1, 1, '2026-12-16 01:33:21', 'SELESAI'),
('RSK26121612271832', 1, 2, '2026-12-16 19:27:18', 'SELESAI');

-- --------------------------------------------------------

--
-- Table structure for table `transaksi_pembayaran`
--

CREATE TABLE `transaksi_pembayaran` (
  `id_transaksi` int NOT NULL,
  `nomor_pesanan` varchar(20) NOT NULL,
  `tanggal_transaksi` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `total_pembayaran` decimal(12,2) NOT NULL,
  `metode_pembayaran` varchar(30) NOT NULL,
  `status_pembayaran` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `transaksi_pembayaran`
--

INSERT INTO `transaksi_pembayaran` (`id_transaksi`, `nomor_pesanan`, `tanggal_transaksi`, `total_pembayaran`, `metode_pembayaran`, `status_pembayaran`) VALUES
(1, 'RSK26121518332155', '2026-12-16 02:34:41', 73000.00, 'Tunai', 'LUNAS'),
(2, 'RSK26121612271832', '2026-12-16 19:32:06', 39000.00, 'QRIS', 'LUNAS');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `daftar_pesanan_dapur`
--
ALTER TABLE `daftar_pesanan_dapur`
  ADD PRIMARY KEY (`id_daftar`),
  ADD UNIQUE KEY `uq_dapur_pesanan` (`nomor_pesanan`);

--
-- Indexes for table `detail_pesanan`
--
ALTER TABLE `detail_pesanan`
  ADD PRIMARY KEY (`id_detail`),
  ADD KEY `fk_detail_pesanan` (`nomor_pesanan`),
  ADD KEY `fk_detail_menu` (`id_menu`);

--
-- Indexes for table `kategori_menu`
--
ALTER TABLE `kategori_menu`
  ADD PRIMARY KEY (`id_kategori`);

--
-- Indexes for table `keranjang`
--
ALTER TABLE `keranjang`
  ADD PRIMARY KEY (`id_keranjang`),
  ADD KEY `idx_keranjang_meja` (`id_meja`);

--
-- Indexes for table `meja`
--
ALTER TABLE `meja`
  ADD PRIMARY KEY (`id_meja`),
  ADD UNIQUE KEY `uq_meja_nomor` (`nomor_meja`),
  ADD UNIQUE KEY `uq_meja_qr_code` (`qr_code`);

--
-- Indexes for table `menu`
--
ALTER TABLE `menu`
  ADD PRIMARY KEY (`id_menu`),
  ADD KEY `fk_menu_pengguna` (`id_pengguna`),
  ADD KEY `fk_menu_kategori` (`id_kategori`);

--
-- Indexes for table `nota`
--
ALTER TABLE `nota`
  ADD PRIMARY KEY (`id_nota`),
  ADD UNIQUE KEY `uq_nota_transaksi` (`id_transaksi`);

--
-- Indexes for table `pengguna`
--
ALTER TABLE `pengguna`
  ADD PRIMARY KEY (`id_pengguna`),
  ADD UNIQUE KEY `uq_pengguna_username` (`username`);

--
-- Indexes for table `pesanan`
--
ALTER TABLE `pesanan`
  ADD PRIMARY KEY (`nomor_pesanan`),
  ADD UNIQUE KEY `uq_pesanan_keranjang` (`id_keranjang`),
  ADD KEY `fk_pesanan_meja` (`id_meja`);

--
-- Indexes for table `transaksi_pembayaran`
--
ALTER TABLE `transaksi_pembayaran`
  ADD PRIMARY KEY (`id_transaksi`),
  ADD UNIQUE KEY `uq_transaksi_pesanan` (`nomor_pesanan`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `daftar_pesanan_dapur`
--
ALTER TABLE `daftar_pesanan_dapur`
  MODIFY `id_daftar` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `detail_pesanan`
--
ALTER TABLE `detail_pesanan`
  MODIFY `id_detail` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `kategori_menu`
--
ALTER TABLE `kategori_menu`
  MODIFY `id_kategori` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `keranjang`
--
ALTER TABLE `keranjang`
  MODIFY `id_keranjang` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `meja`
--
ALTER TABLE `meja`
  MODIFY `id_meja` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `menu`
--
ALTER TABLE `menu`
  MODIFY `id_menu` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `nota`
--
ALTER TABLE `nota`
  MODIFY `id_nota` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `pengguna`
--
ALTER TABLE `pengguna`
  MODIFY `id_pengguna` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `transaksi_pembayaran`
--
ALTER TABLE `transaksi_pembayaran`
  MODIFY `id_transaksi` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `daftar_pesanan_dapur`
--
ALTER TABLE `daftar_pesanan_dapur`
  ADD CONSTRAINT `fk_dapur_pesanan` FOREIGN KEY (`nomor_pesanan`) REFERENCES `pesanan` (`nomor_pesanan`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `detail_pesanan`
--
ALTER TABLE `detail_pesanan`
  ADD CONSTRAINT `fk_detail_menu` FOREIGN KEY (`id_menu`) REFERENCES `menu` (`id_menu`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_detail_pesanan` FOREIGN KEY (`nomor_pesanan`) REFERENCES `pesanan` (`nomor_pesanan`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `keranjang`
--
ALTER TABLE `keranjang`
  ADD CONSTRAINT `fk_keranjang_meja` FOREIGN KEY (`id_meja`) REFERENCES `meja` (`id_meja`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Constraints for table `menu`
--
ALTER TABLE `menu`
  ADD CONSTRAINT `fk_menu_kategori` FOREIGN KEY (`id_kategori`) REFERENCES `kategori_menu` (`id_kategori`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_menu_pengguna` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna` (`id_pengguna`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Constraints for table `nota`
--
ALTER TABLE `nota`
  ADD CONSTRAINT `fk_nota_transaksi` FOREIGN KEY (`id_transaksi`) REFERENCES `transaksi_pembayaran` (`id_transaksi`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `pesanan`
--
ALTER TABLE `pesanan`
  ADD CONSTRAINT `fk_pesanan_keranjang` FOREIGN KEY (`id_keranjang`) REFERENCES `keranjang` (`id_keranjang`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_pesanan_meja` FOREIGN KEY (`id_meja`) REFERENCES `meja` (`id_meja`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Constraints for table `transaksi_pembayaran`
--
ALTER TABLE `transaksi_pembayaran`
  ADD CONSTRAINT `fk_transaksi_pesanan` FOREIGN KEY (`nomor_pesanan`) REFERENCES `pesanan` (`nomor_pesanan`) ON DELETE RESTRICT ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
