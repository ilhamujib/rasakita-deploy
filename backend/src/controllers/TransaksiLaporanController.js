const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const RestoranModel = require('../models/RestoranModel');
const { JWT_SECRET } = require('../middleware/authMiddleware');

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const VALID_METODE_PEMBAYARAN = ['Tunai', 'QRIS', 'Debit'];

const TransaksiLaporanController = {
  /**
   * POST /api/v1/auth/login
   * Memverifikasi kredensial staf dan menerbitkan token JWT sesuai peran (UC-14, FR-17)
   */
  async login(req, res) {
    try {
      const username = typeof req.body.username === 'string' ? req.body.username.trim() : '';
      const password = typeof req.body.password === 'string' ? req.body.password : '';

      if (!username || !password) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'Username dan kata sandi wajib diisi.'
        });
      }

      const pengguna = await RestoranModel.findPenggunaByUsername(username);
      if (!pengguna) {
        return res.status(401).json({
          status: 'error',
          code: 'INVALID_CREDENTIALS',
          message: 'Username atau kata sandi salah.'
        });
      }

      const cocok = await bcrypt.compare(password, pengguna.password);
      if (!cocok) {
        return res.status(401).json({
          status: 'error',
          code: 'INVALID_CREDENTIALS',
          message: 'Username atau kata sandi salah.'
        });
      }

      const payload = {
        id_pengguna: pengguna.id_pengguna,
        username: pengguna.username,
        role: pengguna.role
      };

      const token = jwt.sign(payload, JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '8h'
      });

      return res.status(200).json({
        status: 'success',
        message: 'Login berhasil.',
        data: {
          token,
          pengguna: payload
        }
      });
    } catch (err) {
      console.error('Error login:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Terjadi kesalahan saat memproses login.'
      });
    }
  },

  /**
   * GET /api/v1/pembayaran/antrean
   * Daftar pesanan untuk layar kasir (WF-08)
   */
  async getAntreanPembayaran(req, res) {
    try {
      const data = await RestoranModel.findPesananUntukKasir();
      return res.status(200).json({
        status: 'success',
        message: 'Daftar pesanan pembayaran berhasil diambil.',
        data
      });
    } catch (err) {
      console.error('Error getAntreanPembayaran:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal mengambil data pembayaran.'
      });
    }
  },

  /**
   * POST /api/v1/pembayaran
   * Mencatat pelunasan transaksi pembayaran dan menerbitkan nota secara atomik (UC-11, UC-12)
   * Spesifikasi Modul Bab 6.5.
   */
  async prosesPembayaran(req, res) {
    let conn = null;
    try {
      const nomorPesanan = String(req.body.nomor_pesanan ?? req.body.nomorPesanan ?? '').trim();
      const metodePembayaran = String(req.body.metode_pembayaran ?? req.body.metodePembayaran ?? '').trim();
      const jumlahBayar = Number(req.body.jumlah_bayar ?? req.body.jumlahBayar);

      if (!metodePembayaran) {
        return res.status(400).json({
          status: 'error',
          code: 'METODE_KOSONG',
          message: 'Metode pembayaran wajib dipilih.'
        });
      }

      if (!VALID_METODE_PEMBAYARAN.includes(metodePembayaran)) {
        return res.status(400).json({
          status: 'error',
          code: 'METODE_TIDAK_VALID',
          message: 'Metode pembayaran tidak valid. Pilih Tunai, QRIS, atau Debit.'
        });
      }

      if (!nomorPesanan) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'Nomor pesanan wajib diisi.'
        });
      }

      const pesanan = await RestoranModel.findPesananByNomor(nomorPesanan);
      if (!pesanan) {
        return res.status(404).json({
          status: 'error',
          code: 'PESANAN_TIDAK_DITEMUKAN',
          message: 'Data pesanan tidak ditemukan.'
        });
      }

      const sudahBayar = await RestoranModel.findTransaksiByNomorPesanan(nomorPesanan);
      if (sudahBayar) {
        return res.status(409).json({
          status: 'error',
          code: 'SUDAH_DILUNASI',
          message: 'Pesanan ini sudah dilunasi sebelumnya.'
        });
      }

      if (pesanan.status_pesanan !== 'SELESAI') {
        return res.status(409).json({
          status: 'error',
          code: 'PESANAN_BELUM_SELESAI',
          message: 'Pesanan belum selesai diproses dapur dan belum dapat dibayar.'
        });
      }

      // Hitung total pembayaran di sisi server dari detail_pesanan.subtotal (NFR-04)
      const totalPembayaran = await RestoranModel.getTotalTagihanPesanan(nomorPesanan);

      if (Number.isNaN(jumlahBayar) || jumlahBayar < totalPembayaran) {
        return res.status(422).json({
          status: 'error',
          code: 'PEMBAYARAN_KURANG',
          message: 'Jumlah pembayaran kurang dari total tagihan.'
        });
      }

      const kembalian = Number((jumlahBayar - totalPembayaran).toFixed(2));

      conn = await pool.getConnection();
      await conn.beginTransaction();

      const idTransaksi = await RestoranModel.insertTransaksiPembayaran(
        {
          nomor_pesanan: nomorPesanan,
          total_pembayaran: totalPembayaran,
          metode_pembayaran: metodePembayaran,
          status_pembayaran: 'Lunas'
        },
        conn
      );

      const idNota = await RestoranModel.insertNota(
        {
          id_transaksi: idTransaksi,
          total_nota: totalPembayaran
        },
        conn
      );

      // Bila tidak ada pesanan lain yang belum dibayar di meja ini, kembalikan status meja menjadi Tersedia
      const sisaBelumBayar = await RestoranModel.countUnpaidPesananByMeja(pesanan.id_meja, conn);
      if (sisaBelumBayar === 0) {
        await RestoranModel.updateStatusMeja(pesanan.id_meja, 'Tersedia', conn);
      }

      await conn.commit();

      const notaLengkap = await RestoranModel.findNotaByTransaksiId(idTransaksi);

      return res.status(201).json({
        status: 'success',
        message: 'Pembayaran berhasil diproses dan nota telah diterbitkan.',
        data: {
          id_transaksi: idTransaksi,
          id_nota: idNota,
          nomor_pesanan: nomorPesanan,
          nomor_meja: pesanan.nomor_meja,
          tanggal_transaksi: notaLengkap.tanggal_transaksi,
          total_pembayaran: totalPembayaran,
          jumlah_bayar: jumlahBayar,
          kembalian,
          metode_pembayaran: metodePembayaran,
          status_pembayaran: 'Lunas'
        }
      });
    } catch (err) {
      if (conn) {
        try {
          await conn.rollback();
        } catch (_) {
          // Abaikan galat rollback sekunder
        }
      }
      console.error('Error prosesPembayaran:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal memproses pembayaran, silakan coba kembali.'
      });
    } finally {
      if (conn) conn.release();
    }
  },

  /**
   * GET /api/v1/nota/:idTransaksi
   * Mengambil data lengkap nota pembayaran (UC-12, WF-09)
   */
  async getNota(req, res) {
    try {
      const idTransaksi = Number(req.params.idTransaksi);
      if (!idTransaksi || Number.isNaN(idTransaksi)) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'ID transaksi tidak valid.'
        });
      }

      const nota = await RestoranModel.findNotaByTransaksiId(idTransaksi);
      if (!nota) {
        return res.status(404).json({
          status: 'error',
          code: 'NOTA_TIDAK_DITEMUKAN',
          message: 'Data nota tidak ditemukan.'
        });
      }

      return res.status(200).json({
        status: 'success',
        message: 'Data nota berhasil diambil.',
        data: nota
      });
    } catch (err) {
      console.error('Error getNota:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal mengambil data nota.'
      });
    }
  },

  /**
   * GET /api/v1/laporan/transaksi
   * Mengambil ringkasan dan riwayat transaksi berdasarkan rentang tanggal (UC-13, WF-10)
   */
  async lihatLaporanTransaksi(req, res) {
    try {
      const tanggalMulai = req.query.tanggal_mulai ? String(req.query.tanggal_mulai).trim() : null;
      const tanggalSelesai = req.query.tanggal_selesai ? String(req.query.tanggal_selesai).trim() : null;

      if (tanggalMulai && !DATE_REGEX.test(tanggalMulai)) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'Format tanggal_mulai harus YYYY-MM-DD.'
        });
      }
      if (tanggalSelesai && !DATE_REGEX.test(tanggalSelesai)) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'Format tanggal_selesai harus YYYY-MM-DD.'
        });
      }

      const transaksi = await RestoranModel.findLaporanTransaksi(tanggalMulai, tanggalSelesai);
      const totalPendapatan = transaksi.reduce((sum, t) => sum + Number(t.total_pembayaran), 0);
      const jumlahTransaksi = transaksi.length;
      const rataRataTransaksi = jumlahTransaksi > 0 ? Number((totalPendapatan / jumlahTransaksi).toFixed(2)) : 0;

      return res.status(200).json({
        status: 'success',
        message: 'Laporan transaksi berhasil diambil.',
        data: {
          ringkasan: {
            total_pendapatan: Number(totalPendapatan.toFixed(2)),
            jumlah_transaksi: jumlahTransaksi,
            rata_rata_transaksi: rataRataTransaksi
          },
          transaksi
        }
      });
    } catch (err) {
      console.error('Error lihatLaporanTransaksi:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal memuat laporan transaksi.'
      });
    }
  }
};

module.exports = TransaksiLaporanController;
