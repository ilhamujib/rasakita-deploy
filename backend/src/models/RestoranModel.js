const pool = require('../config/db');

/**
 * Model Restoran (IRepositoriData - Bab 3.2)
 * Seluruh query menggunakan prepared statement (parameterized query) untuk mencegah SQL Injection (Bab 7.3).
 */
const RestoranModel = {
  // ===== PENGGUNA =====
  async findPenggunaByUsername(username) {
    const [rows] = await pool.execute(
      'SELECT id_pengguna, username, password, role FROM pengguna WHERE username = ? LIMIT 1',
      [username]
    );
    return rows[0] || null;
  },

  // ===== MEJA =====
  async findAllMeja() {
    const [rows] = await pool.execute(
      'SELECT id_meja, nomor_meja, qr_code, status_meja FROM meja ORDER BY nomor_meja ASC'
    );
    return rows;
  },

  async findMejaByQrCode(qrCode) {
    const [rows] = await pool.execute(
      'SELECT id_meja, nomor_meja, qr_code, status_meja FROM meja WHERE qr_code = ? LIMIT 1',
      [qrCode]
    );
    return rows[0] || null;
  },

  async findMejaById(idMeja, conn = pool) {
    const [rows] = await conn.execute(
      'SELECT id_meja, nomor_meja, qr_code, status_meja FROM meja WHERE id_meja = ? LIMIT 1',
      [idMeja]
    );
    return rows[0] || null;
  },

  async findMejaByNomor(nomorMeja) {
    const [rows] = await pool.execute(
      'SELECT id_meja, nomor_meja, qr_code, status_meja FROM meja WHERE nomor_meja = ? LIMIT 1',
      [nomorMeja]
    );
    return rows[0] || null;
  },

  async createMeja({ nomor_meja, qr_code, status_meja = 'Tersedia' }) {
    const [result] = await pool.execute(
      'INSERT INTO meja (nomor_meja, qr_code, status_meja) VALUES (?, ?, ?)',
      [nomor_meja, qr_code, status_meja]
    );
    return this.findMejaById(result.insertId);
  },

  async updateMeja(idMeja, { nomor_meja, qr_code, status_meja }) {
    await pool.execute(
      'UPDATE meja SET nomor_meja = ?, qr_code = ?, status_meja = ? WHERE id_meja = ?',
      [nomor_meja, qr_code, status_meja, idMeja]
    );
    return this.findMejaById(idMeja);
  },

  async deleteMeja(idMeja) {
    const [result] = await pool.execute('DELETE FROM meja WHERE id_meja = ?', [idMeja]);
    return result.affectedRows > 0;
  },

  async updateStatusMeja(idMeja, statusMeja, conn = pool) {
    await conn.execute('UPDATE meja SET status_meja = ? WHERE id_meja = ?', [statusMeja, idMeja]);
  },

  // ===== KATEGORI & MENU =====
  async findAllKategori() {
    const [rows] = await pool.execute(
      'SELECT id_kategori, nama_kategori FROM kategori_menu ORDER BY id_kategori ASC'
    );
    return rows;
  },

  async findKategoriById(idKategori) {
    const [rows] = await pool.execute(
      'SELECT id_kategori, nama_kategori FROM kategori_menu WHERE id_kategori = ? LIMIT 1',
      [idKategori]
    );
    return rows[0] || null;
  },

  async findKategoriByName(namaKategori) {
    const [rows] = await pool.execute(
      'SELECT id_kategori, nama_kategori FROM kategori_menu WHERE LOWER(nama_kategori) = LOWER(?) LIMIT 1',
      [namaKategori]
    );
    return rows[0] || null;
  },

  async createKategori(namaKategori) {
    const [result] = await pool.execute(
      'INSERT INTO kategori_menu (nama_kategori) VALUES (?)',
      [namaKategori]
    );
    return this.findKategoriById(result.insertId);
  },

  async updateKategori(idKategori, namaKategori) {
    await pool.execute(
      'UPDATE kategori_menu SET nama_kategori = ? WHERE id_kategori = ?',
      [namaKategori, idKategori]
    );
    return this.findKategoriById(idKategori);
  },

  async deleteKategori(idKategori) {
    const [result] = await pool.execute(
      'DELETE FROM kategori_menu WHERE id_kategori = ?',
      [idKategori]
    );
    return result.affectedRows > 0;
  },

  async findMenuTersedia() {
    const [rows] = await pool.execute(
      `SELECT m.id_menu, m.id_kategori, k.nama_kategori, m.nama_menu, m.harga, m.deskripsi, m.ketersediaan
       FROM menu m
       JOIN kategori_menu k ON m.id_kategori = k.id_kategori
       WHERE m.ketersediaan = TRUE
       ORDER BY m.id_menu ASC`
    );
    return rows.map((r) => ({ ...r, ketersediaan: Boolean(r.ketersediaan) }));
  },

  async findAllMenu() {
    const [rows] = await pool.execute(
      `SELECT m.id_menu, m.id_pengguna, m.id_kategori, k.nama_kategori, m.nama_menu, m.harga, m.deskripsi, m.ketersediaan
       FROM menu m
       JOIN kategori_menu k ON m.id_kategori = k.id_kategori
       ORDER BY m.id_menu ASC`
    );
    return rows.map((r) => ({ ...r, ketersediaan: Boolean(r.ketersediaan) }));
  },

  async findMenuById(idMenu, conn = pool) {
    const [rows] = await conn.execute(
      `SELECT m.id_menu, m.id_pengguna, m.id_kategori, k.nama_kategori, m.nama_menu, m.harga, m.deskripsi, m.ketersediaan
       FROM menu m
       JOIN kategori_menu k ON m.id_kategori = k.id_kategori
       WHERE m.id_menu = ? LIMIT 1`,
      [idMenu]
    );
    if (!rows[0]) return null;
    return { ...rows[0], ketersediaan: Boolean(rows[0].ketersediaan) };
  },

  async createMenu({ id_pengguna, id_kategori, nama_menu, harga, deskripsi, ketersediaan }) {
    const [result] = await pool.execute(
      `INSERT INTO menu (id_pengguna, id_kategori, nama_menu, harga, deskripsi, ketersediaan)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id_pengguna, id_kategori, nama_menu, harga, deskripsi || null, ketersediaan ? 1 : 0]
    );
    return this.findMenuById(result.insertId);
  },

  async updateMenu(idMenu, { id_kategori, nama_menu, harga, deskripsi, ketersediaan }) {
    await pool.execute(
      `UPDATE menu
       SET id_kategori = ?, nama_menu = ?, harga = ?, deskripsi = ?, ketersediaan = ?
       WHERE id_menu = ?`,
      [id_kategori, nama_menu, harga, deskripsi ?? null, ketersediaan ? 1 : 0, idMenu]
    );
    return this.findMenuById(idMenu);
  },

  async deleteMenu(idMenu) {
    const [result] = await pool.execute('DELETE FROM menu WHERE id_menu = ?', [idMenu]);
    return result.affectedRows > 0;
  },

  // ===== KERANJANG =====
  async findActiveKeranjangByMeja(idMeja, conn = pool) {
    const [rows] = await conn.execute(
      `SELECT id_keranjang, id_meja, tanggal_dibuat, status_keranjang
       FROM keranjang
       WHERE id_meja = ? AND status_keranjang = 'Aktif'
       ORDER BY id_keranjang DESC LIMIT 1`,
      [idMeja]
    );
    return rows[0] || null;
  },

  async findKeranjangByIdAndMeja(idKeranjang, idMeja, conn = pool) {
    const [rows] = await conn.execute(
      `SELECT id_keranjang, id_meja, tanggal_dibuat, status_keranjang
       FROM keranjang
       WHERE id_keranjang = ? AND id_meja = ? LIMIT 1`,
      [idKeranjang, idMeja]
    );
    return rows[0] || null;
  },

  async createActiveKeranjang(idMeja, conn = pool) {
    const [result] = await conn.execute(
      `INSERT INTO keranjang (id_meja, status_keranjang) VALUES (?, 'Aktif')`,
      [idMeja]
    );
    const [rows] = await conn.execute(
      'SELECT id_keranjang, id_meja, tanggal_dibuat, status_keranjang FROM keranjang WHERE id_keranjang = ?',
      [result.insertId]
    );
    return rows[0];
  },

  async updateStatusKeranjang(idKeranjang, statusKeranjang, conn = pool) {
    await conn.execute(
      'UPDATE keranjang SET status_keranjang = ? WHERE id_keranjang = ?',
      [statusKeranjang, idKeranjang]
    );
  },

  // ===== PESANAN, DETAIL PESANAN, DAFTAR PESANAN DAPUR =====
  async countPesananToday(datePrefix, conn = pool) {
    const [rows] = await conn.execute(
      'SELECT COUNT(*) AS total FROM pesanan WHERE nomor_pesanan LIKE ?',
      [`ORD-${datePrefix}-%`]
    );
    return Number(rows[0].total || 0);
  },

  async insertPesanan({ nomor_pesanan, id_meja, id_keranjang, status_pesanan }, conn) {
    await conn.execute(
      `INSERT INTO pesanan (nomor_pesanan, id_meja, id_keranjang, status_pesanan)
       VALUES (?, ?, ?, ?)`,
      [nomor_pesanan, id_meja, id_keranjang, status_pesanan]
    );
  },

  async insertDetailPesanan(nomorPesanan, detail, conn) {
    await conn.execute(
      `INSERT INTO detail_pesanan (nomor_pesanan, id_menu, jumlah, catatan, subtotal)
       VALUES (?, ?, ?, ?, ?)`,
      [nomorPesanan, detail.id_menu, detail.jumlah, detail.catatan || null, detail.subtotal]
    );
  },

  async insertDaftarPesananDapur({ nomor_pesanan, status_antrean }, conn) {
    await conn.execute(
      `INSERT INTO daftar_pesanan_dapur (nomor_pesanan, status_antrean)
       VALUES (?, ?)`,
      [nomor_pesanan, status_antrean]
    );
  },

  async findPesananByNomor(nomorPesanan, conn = pool) {
    const [rows] = await conn.execute(
      `SELECT p.nomor_pesanan, p.id_meja, m.nomor_meja, m.qr_code, p.id_keranjang, p.tanggal_pesanan, p.status_pesanan,
              d.id_daftar, d.waktu_masuk, d.status_antrean, d.waktu_mulai_diproses, d.waktu_selesai
       FROM pesanan p
       JOIN meja m ON p.id_meja = m.id_meja
       LEFT JOIN daftar_pesanan_dapur d ON p.nomor_pesanan = d.nomor_pesanan
       WHERE p.nomor_pesanan = ? LIMIT 1`,
      [nomorPesanan]
    );
    return rows[0] || null;
  },

  async findDetailByNomorPesanan(nomorPesanan, conn = pool) {
    const [rows] = await conn.execute(
      `SELECT dp.id_detail, dp.id_menu, mn.nama_menu, mn.harga, dp.jumlah, dp.catatan, dp.subtotal
       FROM detail_pesanan dp
       JOIN menu mn ON dp.id_menu = mn.id_menu
       WHERE dp.nomor_pesanan = ?
       ORDER BY dp.id_detail ASC`,
      [nomorPesanan]
    );
    return rows;
  },

  async findAntreanDapur(statusFilter = null) {
    let query = `
      SELECT d.id_daftar, p.nomor_pesanan, p.id_meja, m.nomor_meja,
             p.tanggal_pesanan, p.status_pesanan,
             d.waktu_masuk, d.status_antrean, d.waktu_mulai_diproses, d.waktu_selesai
      FROM daftar_pesanan_dapur d
      JOIN pesanan p ON d.nomor_pesanan = p.nomor_pesanan
      JOIN meja m ON p.id_meja = m.id_meja
    `;
    const params = [];
    if (statusFilter && ['MENUNGGU', 'DIPROSES', 'SELESAI'].includes(statusFilter)) {
      query += ' WHERE p.status_pesanan = ?';
      params.push(statusFilter);
    }
    query += ' ORDER BY d.waktu_masuk DESC';

    const [orders] = await pool.execute(query, params);
    if (orders.length === 0) return [];

    const orderNumbers = orders.map((o) => o.nomor_pesanan);
    const placeholders = orderNumbers.map(() => '?').join(',');
    const [details] = await pool.execute(
      `SELECT dp.nomor_pesanan, dp.id_detail, dp.id_menu, mn.nama_menu, dp.jumlah, dp.catatan, dp.subtotal
       FROM detail_pesanan dp
       JOIN menu mn ON dp.id_menu = mn.id_menu
       WHERE dp.nomor_pesanan IN (${placeholders})
       ORDER BY dp.id_detail ASC`,
      orderNumbers
    );

    const detailMap = new Map();
    for (const det of details) {
      if (!detailMap.has(det.nomor_pesanan)) detailMap.set(det.nomor_pesanan, []);
      detailMap.get(det.nomor_pesanan).push(det);
    }

    return orders.map((o) => {
      const rincian = detailMap.get(o.nomor_pesanan) || [];
      const total_harga = rincian.reduce((sum, item) => sum + Number(item.subtotal), 0);
      return { ...o, total_harga, rincian };
    });
  },

  async updateStatusPesananAtomic(nomorPesanan, statusBaru, conn) {
    await conn.execute(
      'UPDATE pesanan SET status_pesanan = ? WHERE nomor_pesanan = ?',
      [statusBaru, nomorPesanan]
    );

    if (statusBaru === 'DIPROSES') {
      await conn.execute(
        `UPDATE daftar_pesanan_dapur
         SET status_antrean = ?, waktu_mulai_diproses = CURRENT_TIMESTAMP
         WHERE nomor_pesanan = ?`,
        [statusBaru, nomorPesanan]
      );
    } else if (statusBaru === 'SELESAI') {
      await conn.execute(
        `UPDATE daftar_pesanan_dapur
         SET status_antrean = ?, waktu_selesai = CURRENT_TIMESTAMP
         WHERE nomor_pesanan = ?`,
        [statusBaru, nomorPesanan]
      );
    }
  },

  // ===== PEMBAYARAN, NOTA, LAPORAN =====
  async findPesananUntukKasir() {
    const [orders] = await pool.execute(
      `SELECT p.nomor_pesanan, p.id_meja, m.nomor_meja, p.tanggal_pesanan, p.status_pesanan,
              tp.id_transaksi, tp.tanggal_transaksi, tp.total_pembayaran, tp.metode_pembayaran,
              COALESCE(tp.status_pembayaran, 'Belum Bayar') AS status_pembayaran,
              n.id_nota
       FROM pesanan p
       JOIN meja m ON p.id_meja = m.id_meja
       LEFT JOIN transaksi_pembayaran tp ON p.nomor_pesanan = tp.nomor_pesanan
       LEFT JOIN nota n ON tp.id_transaksi = n.id_transaksi
       ORDER BY
         CASE WHEN tp.id_transaksi IS NULL THEN 0 ELSE 1 END ASC,
         p.tanggal_pesanan DESC`
    );

    if (orders.length === 0) return [];

    const orderNumbers = orders.map((o) => o.nomor_pesanan);
    const placeholders = orderNumbers.map(() => '?').join(',');
    const [details] = await pool.execute(
      `SELECT dp.nomor_pesanan, dp.id_detail, dp.id_menu, mn.nama_menu, mn.harga, dp.jumlah, dp.catatan, dp.subtotal
       FROM detail_pesanan dp
       JOIN menu mn ON dp.id_menu = mn.id_menu
       WHERE dp.nomor_pesanan IN (${placeholders})
       ORDER BY dp.id_detail ASC`,
      orderNumbers
    );

    const detailMap = new Map();
    for (const det of details) {
      if (!detailMap.has(det.nomor_pesanan)) detailMap.set(det.nomor_pesanan, []);
      detailMap.get(det.nomor_pesanan).push(det);
    }

    return orders.map((o) => {
      const rincian = detailMap.get(o.nomor_pesanan) || [];
      const total_tagihan = rincian.reduce((sum, item) => sum + Number(item.subtotal), 0);
      return { ...o, total_tagihan, rincian };
    });
  },

  async findTransaksiByNomorPesanan(nomorPesanan, conn = pool) {
    const [rows] = await conn.execute(
      'SELECT * FROM transaksi_pembayaran WHERE nomor_pesanan = ? LIMIT 1',
      [nomorPesanan]
    );
    return rows[0] || null;
  },

  async getTotalTagihanPesanan(nomorPesanan, conn = pool) {
    const [rows] = await conn.execute(
      'SELECT COALESCE(SUM(subtotal), 0) AS total FROM detail_pesanan WHERE nomor_pesanan = ?',
      [nomorPesanan]
    );
    return Number(rows[0].total || 0);
  },

  async insertTransaksiPembayaran({ nomor_pesanan, total_pembayaran, metode_pembayaran, status_pembayaran }, conn) {
    const [result] = await conn.execute(
      `INSERT INTO transaksi_pembayaran (nomor_pesanan, total_pembayaran, metode_pembayaran, status_pembayaran)
       VALUES (?, ?, ?, ?)`,
      [nomor_pesanan, total_pembayaran, metode_pembayaran, status_pembayaran]
    );
    return result.insertId;
  },

  async insertNota({ id_transaksi, total_nota }, conn) {
    const [result] = await conn.execute(
      `INSERT INTO nota (id_transaksi, total_nota) VALUES (?, ?)`,
      [id_transaksi, total_nota]
    );
    return result.insertId;
  },

  async findNotaByTransaksiId(idTransaksi) {
    const [rows] = await pool.execute(
      `SELECT n.id_nota, n.tanggal_nota, n.total_nota,
              tp.id_transaksi, tp.nomor_pesanan, tp.tanggal_transaksi, tp.total_pembayaran,
              tp.metode_pembayaran, tp.status_pembayaran,
              p.id_meja, m.nomor_meja, p.tanggal_pesanan, p.status_pesanan
       FROM nota n
       JOIN transaksi_pembayaran tp ON n.id_transaksi = tp.id_transaksi
       JOIN pesanan p ON tp.nomor_pesanan = p.nomor_pesanan
       JOIN meja m ON p.id_meja = m.id_meja
       WHERE tp.id_transaksi = ? LIMIT 1`,
      [idTransaksi]
    );
    if (!rows[0]) return null;
    const rincian = await this.findDetailByNomorPesanan(rows[0].nomor_pesanan);
    return { ...rows[0], rincian };
  },

  async findLaporanTransaksi(tanggalMulai = null, tanggalSelesai = null) {
    let query = `
      SELECT tp.id_transaksi, n.id_nota, tp.nomor_pesanan, m.nomor_meja,
             tp.tanggal_transaksi, tp.total_pembayaran, tp.metode_pembayaran, tp.status_pembayaran
      FROM transaksi_pembayaran tp
      JOIN pesanan p ON tp.nomor_pesanan = p.nomor_pesanan
      JOIN meja m ON p.id_meja = m.id_meja
      LEFT JOIN nota n ON tp.id_transaksi = n.id_transaksi
      WHERE tp.status_pembayaran = 'Lunas'
    `;
    const params = [];

    if (tanggalMulai) {
      query += ' AND DATE(tp.tanggal_transaksi) >= ?';
      params.push(tanggalMulai);
    }
    if (tanggalSelesai) {
      query += ' AND DATE(tp.tanggal_transaksi) <= ?';
      params.push(tanggalSelesai);
    }

    query += ' ORDER BY tp.tanggal_transaksi DESC';

    const [rows] = await pool.execute(query, params);
    return rows;
  },

  async countUnpaidPesananByMeja(idMeja, conn = pool) {
    const [rows] = await conn.execute(
      `SELECT COUNT(*) AS total
       FROM pesanan p
       LEFT JOIN transaksi_pembayaran tp ON p.nomor_pesanan = tp.nomor_pesanan
       WHERE p.id_meja = ? AND tp.id_transaksi IS NULL`,
      [idMeja]
    );
    return Number(rows[0].total || 0);
  }
};

module.exports = RestoranModel;
