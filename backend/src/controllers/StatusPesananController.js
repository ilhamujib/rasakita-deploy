const pool = require('../config/db');
const RestoranModel = require('../models/RestoranModel');
const notificationService = require('../services/notificationService');

const VALID_ENUM_STATUS = ['MENUNGGU', 'DIPROSES', 'SELESAI'];

/**
 * Validasi transisi searah sesuai STM-01: MENUNGGU -> DIPROSES -> SELESAI
 */
function isTransisiValid(statusLama, statusBaru) {
  if (statusLama === 'MENUNGGU' && statusBaru === 'DIPROSES') return true;
  if (statusLama === 'DIPROSES' && statusBaru === 'SELESAI') return true;
  return false;
}

const StatusPesananController = {
  /**
   * GET /api/v1/dapur/antrean
   * Melihat pesanan masuk beserta rincian item dan catatan (UC-07, WF-05)
   */
  async getAntreanDapur(req, res) {
    try {
      const statusFilter = req.query.status ? String(req.query.status).toUpperCase() : null;
      const antrean = await RestoranModel.findAntreanDapur(statusFilter);
      return res.status(200).json({
        status: 'success',
        message: 'Daftar antrean dapur berhasil diambil.',
        data: antrean
      });
    } catch (err) {
      console.error('Error getAntreanDapur:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal mengambil daftar antrean dapur.'
      });
    }
  },

  /**
   * GET /api/v1/dapur/stream
   * Server-Sent Events (SSE) untuk pembaruan antrean dapur real-time (Bab 7.2)
   */
  streamAntreanDapur(req, res) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    res.write(`event: connected\ndata: ${JSON.stringify({ message: 'Terhubung ke notifikasi dapur.' })}\n\n`);
    notificationService.addClient(res);

    const heartbeat = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch (_) {
        clearInterval(heartbeat);
        notificationService.removeClient(res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      notificationService.removeClient(res);
    });
  },

  /**
   * PATCH /api/v1/pesanan/:nomorPesanan/status
   * Memperbarui status pesanan secara berurutan sesuai STM-01 (UC-08, WF-06)
   */
  async perbaruiStatusPesanan(req, res) {
    let conn = null;
    try {
      const { nomorPesanan } = req.params;
      const rawStatus = req.body.status_baru ?? req.body.statusBaru ?? req.body.status_pesanan;
      const statusBaru = typeof rawStatus === 'string' ? rawStatus.trim().toUpperCase() : '';

      if (!VALID_ENUM_STATUS.includes(statusBaru)) {
        return res.status(400).json({
          status: 'error',
          code: 'STATUS_TIDAK_DIKENALI',
          message: 'Nilai status pesanan tidak dikenali.'
        });
      }

      const pesanan = await RestoranModel.findPesananByNomor(nomorPesanan);
      if (!pesanan) {
        return res.status(404).json({
          status: 'error',
          code: 'PESANAN_TIDAK_DITEMUKAN',
          message: 'Pesanan tidak ditemukan.'
        });
      }

      if (!isTransisiValid(pesanan.status_pesanan, statusBaru)) {
        return res.status(409).json({
          status: 'error',
          code: 'TRANSISI_STATUS_TIDAK_VALID',
          message: 'Transisi status pesanan tidak valid.'
        });
      }

      conn = await pool.getConnection();
      await conn.beginTransaction();
      await RestoranModel.updateStatusPesananAtomic(nomorPesanan, statusBaru, conn);
      await conn.commit();

      const updated = await RestoranModel.findPesananByNomor(nomorPesanan);
      notificationService.broadcast('status_diperbarui', {
        nomor_pesanan: updated.nomor_pesanan,
        status_pesanan: updated.status_pesanan,
        waktu_mulai_diproses: updated.waktu_mulai_diproses,
        waktu_selesai: updated.waktu_selesai
      });

      return res.status(200).json({
        status: 'success',
        message: `Status pesanan berhasil diperbarui menjadi ${statusBaru}.`,
        data: {
          nomor_pesanan: updated.nomor_pesanan,
          status_pesanan: updated.status_pesanan,
          waktu_mulai_diproses: updated.waktu_mulai_diproses,
          waktu_selesai: updated.waktu_selesai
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
      console.error('Error perbaruiStatusPesanan:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal memperbarui status pesanan.'
      });
    } finally {
      if (conn) conn.release();
    }
  }
};

module.exports = StatusPesananController;
