const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const RestoranModel = require('../models/RestoranModel');
const notificationService = require('../services/notificationService');
const { JWT_SECRET } = require('../middleware/authMiddleware');

/**
 * Helper membuat nomor pesanan unik format ORD-YYYYMMDD-NNN (sesuai Bab 7.1)
 */
async function buatNomorPesananUnik(conn) {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const datePrefix = `${yyyy}${mm}${dd}`;

  let urutan = (await RestoranModel.countPesananToday(datePrefix, conn)) + 1;
  let nomorPesanan = `ORD-${datePrefix}-${String(urutan).padStart(3, '0')}`;

  // Pastikan unik bila terjadi transaksi bersamaan
  while (await RestoranModel.findPesananByNomor(nomorPesanan, conn)) {
    urutan += 1;
    nomorPesanan = `ORD-${datePrefix}-${String(urutan).padStart(3, '0')}`;
  }

  return nomorPesanan;
}

const PesananController = {
  /**
   * GET /api/v1/meja/:qrCode/menu
   * Memvalidasi QR Code meja serta mengambil daftar kategori dan menu tersedia (UC-01, UC-02)
   */
  async getMenuByQrCode(req, res) {
    try {
      const qrCode = (req.params.qrCode || '').trim();
      if (!qrCode) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'Kode QR meja wajib diisi.'
        });
      }

      const meja = await RestoranModel.findMejaByQrCode(qrCode);
      if (!meja) {
        return res.status(404).json({
          status: 'error',
          code: 'QR_TIDAK_VALID',
          message: 'QR Code meja tidak valid'
        });
      }

      const [kategori, menu] = await Promise.all([
        RestoranModel.findAllKategori(),
        RestoranModel.findMenuTersedia()
      ]);

      return res.status(200).json({
        status: 'success',
        message: 'Data meja dan menu berhasil diambil.',
        data: {
          meja,
          kategori,
          menu
        }
      });
    } catch (err) {
      console.error('Error getMenuByQrCode:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal memuat data meja dan menu.'
      });
    }
  },

  /**
   * POST /api/v1/keranjang
   * Menegakkan aturan maksimal 1 keranjang berstatus 'Aktif' per meja.
   */
  async initOrGetKeranjang(req, res) {
    try {
      const idMeja = Number(req.body.id_meja);
      if (!idMeja || Number.isNaN(idMeja)) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'Identitas meja wajib diisi.'
        });
      }

      const meja = await RestoranModel.findMejaById(idMeja);
      if (!meja) {
        return res.status(404).json({
          status: 'error',
          code: 'MEJA_TIDAK_DITEMUKAN',
          message: 'Identitas meja tidak ditemukan.'
        });
      }

      if (String(req.body.qr_code || '').trim().toUpperCase() !== String(meja.qr_code || '').toUpperCase()) {
        return res.status(403).json({
          status: 'error',
          code: 'QR_MEJA_TIDAK_COCOK',
          message: 'QR Code meja tidak sesuai dengan identitas meja.'
        });
      }

      let keranjang = await RestoranModel.findActiveKeranjangByMeja(idMeja);
      if (!keranjang) {
        keranjang = await RestoranModel.createActiveKeranjang(idMeja);
        await RestoranModel.updateStatusMeja(idMeja, 'Terisi');
      }

      return res.status(200).json({
        status: 'success',
        message: 'Keranjang aktif siap digunakan.',
        data: keranjang
      });
    } catch (err) {
      console.error('Error initOrGetKeranjang:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal menyiapkan keranjang pesanan.'
      });
    }
  },

  /**
   * POST /api/v1/pesanan
   * Mengonfirmasi isi keranjang menjadi pesanan dan meneruskannya ke antrean dapur (UC-06)
   * Implementasi sesuai Pseudocode Bab 6.6 & Spesifikasi Modul Bab 6.5.
   */
  async konfirmasiPesanan(req, res) {
    let conn = null;
    try {
      const idMeja = Number(req.body.id_meja);
      const idKeranjang = Number(req.body.id_keranjang);
      const items = req.body.items;

      // 1. Validasi identitas meja, QR Code meja, dan keranjang
      const meja = idMeja ? await RestoranModel.findMejaById(idMeja) : null;
      if (!meja) {
        return res.status(404).json({
          status: 'error',
          code: 'MEJA_TIDAK_DITEMUKAN',
          message: 'Identitas meja tidak ditemukan.'
        });
      }

      if (String(req.body.qr_code || '').trim().toUpperCase() !== String(meja.qr_code || '').toUpperCase()) {
        return res.status(403).json({
          status: 'error',
          code: 'QR_MEJA_TIDAK_COCOK',
          message: 'QR Code meja tidak sesuai dengan identitas meja.'
        });
      }

      const keranjang = idKeranjang
        ? await RestoranModel.findKeranjangByIdAndMeja(idKeranjang, idMeja)
        : null;

      if (!keranjang || keranjang.status_keranjang !== 'Aktif') {
        return res.status(404).json({
          status: 'error',
          code: 'KERANJANG_TIDAK_DITEMUKAN',
          message: 'Keranjang aktif untuk meja ini tidak ditemukan.'
        });
      }

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          status: 'error',
          code: 'KERANJANG_KOSONG',
          message: 'Keranjang pesanan masih kosong.'
        });
      }

      // 2. Validasi setiap item, ketersediaan menu, dan hitung subtotal di server (NFR-04)
      let totalHarga = 0;
      const daftarDetailValid = [];
      const validationErrors = [];

      for (const item of items) {
        const idMenu = Number(item.id_menu ?? item.idMenu);
        const jumlah = Number(item.jumlah);
        const catatan = item.catatan ? String(item.catatan).trim().slice(0, 255) : null;

        const menu = idMenu ? await RestoranModel.findMenuById(idMenu) : null;
        if (!menu || !menu.ketersediaan) {
          validationErrors.push({
            field: 'id_menu',
            value: idMenu,
            reason: 'Status ketersediaan menu saat ini habis.'
          });
          continue;
        }

        if (!Number.isInteger(jumlah) || jumlah <= 0) {
          validationErrors.push({
            field: 'jumlah',
            value: jumlah,
            reason: 'Jumlah pesanan harus lebih dari 0.'
          });
          continue;
        }

        const subtotal = Number(menu.harga) * jumlah;
        totalHarga += subtotal;
        daftarDetailValid.push({
          id_menu: menu.id_menu,
          nama_menu: menu.nama_menu,
          jumlah,
          catatan,
          subtotal
        });
      }

      if (validationErrors.length > 0) {
        return res.status(422).json({
          status: 'error',
          code: 'MENU_TIDAK_TERSEDIA',
          message: 'Terdapat menu yang tidak tersedia atau jumlah tidak valid.',
          errors: validationErrors
        });
      }

      // 3. Simpan pesanan, detail pesanan, dan antrean dapur secara atomik (NFR-03)
      conn = await pool.getConnection();
      await conn.beginTransaction();

      const nomorPesanan = await buatNomorPesananUnik(conn);

      await RestoranModel.insertPesanan(
        {
          nomor_pesanan: nomorPesanan,
          id_meja: meja.id_meja,
          id_keranjang: keranjang.id_keranjang,
          status_pesanan: 'MENUNGGU'
        },
        conn
      );

      for (const detail of daftarDetailValid) {
        await RestoranModel.insertDetailPesanan(nomorPesanan, detail, conn);
      }

      await RestoranModel.insertDaftarPesananDapur(
        {
          nomor_pesanan: nomorPesanan,
          status_antrean: 'MENUNGGU'
        },
        conn
      );

      await RestoranModel.updateStatusKeranjang(keranjang.id_keranjang, 'Dikonfirmasi', conn);
      await RestoranModel.updateStatusMeja(meja.id_meja, 'Terisi', conn);

      await conn.commit();

      const pesananTersimpan = await RestoranModel.findPesananByNomor(nomorPesanan);
      const responseData = {
        nomor_pesanan: nomorPesanan,
        id_meja: meja.id_meja,
        nomor_meja: meja.nomor_meja,
        tanggal_pesanan: pesananTersimpan.tanggal_pesanan,
        status_pesanan: 'MENUNGGU',
        total_harga: Number(totalHarga.toFixed(2)),
        rincian: daftarDetailValid
      };

      // Kirim notifikasi real-time ke layar Kitchen & Pelayan (FR-08)
      notificationService.broadcast('pesanan_baru', responseData);

      return res.status(201).json({
        status: 'success',
        message: 'Pesanan berhasil dikonfirmasi dan diteruskan ke dapur.',
        data: responseData
      });
    } catch (err) {
      if (conn) {
        try {
          await conn.rollback();
        } catch (_) {
          // Abaikan galat rollback sekunder
        }
      }
      console.error('Error transaksi konfirmasiPesanan:', err);
      return res.status(500).json({
        status: 'error',
        code: 'TRANSAKSI_GAGAL',
        message: 'Gagal menyimpan pesanan, silakan coba kembali.'
      });
    } finally {
      if (conn) conn.release();
    }
  },

  /**
   * GET /api/v1/pesanan/:nomorPesanan
   * Mengambil detail dan status pesanan terkini (WF-04 & WF-06)
   */
  async getDetailPesanan(req, res) {
    try {
      const { nomorPesanan } = req.params;
      const pesanan = await RestoranModel.findPesananByNomor(nomorPesanan);
      if (!pesanan) {
        return res.status(404).json({
          status: 'error',
          code: 'PESANAN_TIDAK_DITEMUKAN',
          message: 'Pesanan tidak ditemukan.'
        });
      }

      // Periksa otorisasi akses: staf ber-JWT valid ATAU pelanggan dengan qr_code meja cocok
      let isStaffAuthorized = false;
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice(7).trim();
        if (token) {
          try {
            jwt.verify(token, JWT_SECRET);
            isStaffAuthorized = true;
          } catch (_) {
            isStaffAuthorized = false;
          }
        }
      }

      const qrQuery = String(req.query.qr_code || '').trim();
      const isQrAuthorized =
        Boolean(qrQuery) && qrQuery.toUpperCase() === String(pesanan.qr_code || '').toUpperCase();

      if (!isStaffAuthorized && !isQrAuthorized) {
        return res.status(403).json({
          status: 'error',
          code: 'FORBIDDEN',
          message: 'Akses ditolak. QR Code meja tidak cocok atau autentikasi staf diperlukan.'
        });
      }

      const rincian = await RestoranModel.findDetailByNomorPesanan(nomorPesanan);
      const total_harga = rincian.reduce((sum, item) => sum + Number(item.subtotal), 0);

      return res.status(200).json({
        status: 'success',
        message: 'Detail pesanan berhasil diambil.',
        data: {
          ...pesanan,
          total_harga,
          rincian
        }
      });
    } catch (err) {
      console.error('Error getDetailPesanan:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal mengambil detail pesanan.'
      });
    }
  }
};

module.exports = PesananController;
