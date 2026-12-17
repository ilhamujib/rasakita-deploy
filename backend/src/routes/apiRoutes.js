const express = require('express');
const PesananController = require('../controllers/PesananController');
const StatusPesananController = require('../controllers/StatusPesananController');
const TransaksiLaporanController = require('../controllers/TransaksiLaporanController');
const MenuController = require('../controllers/MenuController');
const {
  loginRateLimiter,
  authenticateToken,
  authorizeRoles
} = require('../middleware/authMiddleware');

const router = express.Router();

// ===== AUTENTIKASI (UC-14) =====
router.post('/auth/login', loginRateLimiter, TransaksiLaporanController.login);

// ===== PELANGGAN (Publik via QR Meja: UC-01 s.d. UC-06) =====
router.get('/meja', MenuController.getAllMeja);
router.get('/meja/:qrCode/menu', PesananController.getMenuByQrCode);
router.post('/keranjang', PesananController.initOrGetKeranjang);
router.post('/pesanan', PesananController.konfirmasiPesanan);
router.get('/pesanan/:nomorPesanan', PesananController.getDetailPesanan);

// ===== KITCHEN & PELAYAN (UC-07, UC-08) =====
router.get(
  '/dapur/antrean',
  authenticateToken,
  authorizeRoles(['Kitchen', 'Pelayan'], 'Akses ditolak untuk peran ini.'),
  StatusPesananController.getAntreanDapur
);

router.get(
  '/dapur/stream',
  authenticateToken,
  authorizeRoles(['Kitchen', 'Pelayan'], 'Akses ditolak untuk peran ini.'),
  StatusPesananController.streamAntreanDapur
);

router.patch(
  '/pesanan/:nomorPesanan/status',
  authenticateToken,
  authorizeRoles(['Kitchen', 'Pelayan'], 'Akses ditolak untuk peran ini.'),
  StatusPesananController.perbaruiStatusPesanan
);

// ===== KASIR (UC-11, UC-12) =====
router.get(
  '/pembayaran/antrean',
  authenticateToken,
  authorizeRoles(['Kasir'], 'Hanya kasir yang dapat memproses pembayaran.'),
  TransaksiLaporanController.getAntreanPembayaran
);

router.post(
  '/pembayaran',
  authenticateToken,
  authorizeRoles(['Kasir'], 'Hanya kasir yang dapat memproses pembayaran.'),
  TransaksiLaporanController.prosesPembayaran
);

router.get(
  '/nota/:idTransaksi',
  authenticateToken,
  authorizeRoles(['Kasir', 'Admin', 'Pemilik Restoran'], 'Akses ditolak untuk peran ini.'),
  TransaksiLaporanController.getNota
);

// ===== PEMILIK RESTORAN & ADMIN (UC-13) =====
router.get(
  '/laporan/transaksi',
  authenticateToken,
  authorizeRoles(['Pemilik Restoran', 'Admin'], 'Akses ditolak untuk peran ini.'),
  TransaksiLaporanController.lihatLaporanTransaksi
);

// ===== ADMIN: MANAJEMEN MENU & KATEGORI (UC-09, UC-10) =====
router.get('/kategori', MenuController.getAllKategori);

router.post(
  '/kategori',
  authenticateToken,
  authorizeRoles(['Admin'], 'Akses ditolak untuk peran ini.'),
  MenuController.createKategori
);

router.put(
  '/kategori/:idKategori',
  authenticateToken,
  authorizeRoles(['Admin'], 'Akses ditolak untuk peran ini.'),
  MenuController.updateKategori
);

router.delete(
  '/kategori/:idKategori',
  authenticateToken,
  authorizeRoles(['Admin'], 'Akses ditolak untuk peran ini.'),
  MenuController.deleteKategori
);

// ===== ADMIN: MANAJEMEN MEJA & QR CODE (FR-01) =====
router.post(
  '/meja',
  authenticateToken,
  authorizeRoles(['Admin'], 'Akses ditolak untuk peran ini.'),
  MenuController.createMeja
);

router.put(
  '/meja/:idMeja',
  authenticateToken,
  authorizeRoles(['Admin'], 'Akses ditolak untuk peran ini.'),
  MenuController.updateMeja
);

router.delete(
  '/meja/:idMeja',
  authenticateToken,
  authorizeRoles(['Admin'], 'Akses ditolak untuk peran ini.'),
  MenuController.deleteMeja
);

router.get(
  '/menu',
  authenticateToken,
  authorizeRoles(['Admin'], 'Akses ditolak untuk peran ini.'),
  MenuController.getAllMenu
);

router.post(
  '/menu',
  authenticateToken,
  authorizeRoles(['Admin'], 'Akses ditolak untuk peran ini.'),
  MenuController.createMenu
);

router.put(
  '/menu/:idMenu',
  authenticateToken,
  authorizeRoles(['Admin'], 'Akses ditolak untuk peran ini.'),
  MenuController.updateMenu
);

router.delete(
  '/menu/:idMenu',
  authenticateToken,
  authorizeRoles(['Admin'], 'Akses ditolak untuk peran ini.'),
  MenuController.deleteMenu
);

module.exports = router;
