const RestoranModel = require('../models/RestoranModel');

const MenuController = {
  /**
   * GET /api/v1/meja
   * Daftar meja (mendukung navigasi simulasi QR Demo Quick-Switcher)
   */
  async getAllMeja(req, res) {
    try {
      const meja = await RestoranModel.findAllMeja();
      return res.status(200).json({
        status: 'success',
        message: 'Daftar meja berhasil diambil.',
        data: meja
      });
    } catch (err) {
      console.error('Error getAllMeja:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal mengambil daftar meja.'
      });
    }
  },

  /**
   * GET /api/v1/kategori
   */
  async getAllKategori(req, res) {
    try {
      const kategori = await RestoranModel.findAllKategori();
      return res.status(200).json({
        status: 'success',
        message: 'Daftar kategori menu berhasil diambil.',
        data: kategori
      });
    } catch (err) {
      console.error('Error getAllKategori:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal mengambil daftar kategori.'
      });
    }
  },

  /**
   * GET /api/v1/menu
   * Daftar seluruh menu untuk Admin (WF-07)
   */
  async getAllMenu(req, res) {
    try {
      const menu = await RestoranModel.findAllMenu();
      return res.status(200).json({
        status: 'success',
        message: 'Daftar seluruh menu berhasil diambil.',
        data: menu
      });
    } catch (err) {
      console.error('Error getAllMenu:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal mengambil daftar menu.'
      });
    }
  },

  /**
   * POST /api/v1/menu (Admin - UC-09)
   */
  async createMenu(req, res) {
    try {
      const nama_menu = typeof req.body.nama_menu === 'string' ? req.body.nama_menu.trim() : '';
      const id_kategori = Number(req.body.id_kategori);
      const harga = Number(req.body.harga);
      const deskripsi = req.body.deskripsi ? String(req.body.deskripsi).trim() : null;
      const ketersediaan = req.body.ketersediaan !== undefined ? Boolean(req.body.ketersediaan) : true;

      if (!nama_menu || !id_kategori || Number.isNaN(harga)) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'Nama menu, kategori, dan harga wajib diisi.'
        });
      }

      if (harga <= 0) {
        return res.status(422).json({
          status: 'error',
          code: 'HARGA_TIDAK_VALID',
          message: 'Harga menu harus lebih dari 0.'
        });
      }

      const kategori = await RestoranModel.findKategoriById(id_kategori);
      if (!kategori) {
        return res.status(422).json({
          status: 'error',
          code: 'KATEGORI_TIDAK_VALID',
          message: 'Kategori menu tidak ditemukan.'
        });
      }

      const created = await RestoranModel.createMenu({
        id_pengguna: req.user.id_pengguna,
        id_kategori,
        nama_menu,
        harga,
        deskripsi,
        ketersediaan
      });

      return res.status(201).json({
        status: 'success',
        message: 'Menu baru berhasil ditambahkan.',
        data: created
      });
    } catch (err) {
      console.error('Error createMenu:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal menambahkan menu.'
      });
    }
  },

  /**
   * PUT /api/v1/menu/:idMenu (Admin - UC-09, UC-10, Bab 7.1)
   */
  async updateMenu(req, res) {
    try {
      const idMenu = Number(req.params.idMenu);
      if (!idMenu || Number.isNaN(idMenu)) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'ID menu tidak valid.'
        });
      }

      const existing = await RestoranModel.findMenuById(idMenu);
      if (!existing) {
        return res.status(404).json({
          status: 'error',
          code: 'MENU_TIDAK_DITEMUKAN',
          message: 'Data menu tidak ditemukan.'
        });
      }

      const nama_menu = req.body.nama_menu !== undefined ? String(req.body.nama_menu).trim() : existing.nama_menu;
      const id_kategori = req.body.id_kategori !== undefined ? Number(req.body.id_kategori) : existing.id_kategori;
      const harga = req.body.harga !== undefined ? Number(req.body.harga) : Number(existing.harga);
      const deskripsi = req.body.deskripsi !== undefined ? String(req.body.deskripsi).trim() : existing.deskripsi;
      const ketersediaan = req.body.ketersediaan !== undefined ? Boolean(req.body.ketersediaan) : existing.ketersediaan;

      if (!nama_menu) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'Nama menu tidak boleh kosong.'
        });
      }

      if (Number.isNaN(harga) || harga <= 0) {
        return res.status(422).json({
          status: 'error',
          code: 'HARGA_TIDAK_VALID',
          message: 'Harga menu harus lebih dari 0.'
        });
      }

      const kategori = await RestoranModel.findKategoriById(id_kategori);
      if (!kategori) {
        return res.status(422).json({
          status: 'error',
          code: 'KATEGORI_TIDAK_VALID',
          message: 'Kategori menu tidak ditemukan.'
        });
      }

      const updated = await RestoranModel.updateMenu(idMenu, {
        id_kategori,
        nama_menu,
        harga,
        deskripsi,
        ketersediaan
      });

      return res.status(200).json({
        status: 'success',
        message: 'Data menu berhasil diperbarui.',
        data: updated
      });
    } catch (err) {
      console.error('Error updateMenu:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal memperbarui data menu.'
      });
    }
  },

  /**
   * DELETE /api/v1/menu/:idMenu (Admin - UC-09)
   */
  async deleteMenu(req, res) {
    try {
      const idMenu = Number(req.params.idMenu);
      const existing = await RestoranModel.findMenuById(idMenu);
      if (!existing) {
        return res.status(404).json({
          status: 'error',
          code: 'MENU_TIDAK_DITEMUKAN',
          message: 'Data menu tidak ditemukan.'
        });
      }

      await RestoranModel.deleteMenu(idMenu);
      return res.status(200).json({
        status: 'success',
        message: 'Menu berhasil dihapus.'
      });
    } catch (err) {
      if (err && err.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(409).json({
          status: 'error',
          code: 'MENU_TERPAKAI',
          message: 'Menu sudah pernah dipesan dan tidak dapat dihapus. Ubah status ketersediaan menjadi Habis.'
        });
      }
      console.error('Error deleteMenu:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal menghapus menu.'
      });
    }
  },

  // ===== CRUD KATEGORI MENU (Admin - Bab 2.2, 2.4.1, CD-01) =====
  /**
   * POST /api/v1/kategori
   */
  async createKategori(req, res) {
    try {
      const nama_kategori =
        typeof req.body.nama_kategori === 'string' ? req.body.nama_kategori.trim() : '';

      if (!nama_kategori) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'Nama kategori wajib diisi.'
        });
      }

      const existing = await RestoranModel.findKategoriByName(nama_kategori);
      if (existing) {
        return res.status(409).json({
          status: 'error',
          code: 'KATEGORI_DUPLIKAT',
          message: 'Nama kategori sudah terdaftar.'
        });
      }

      const created = await RestoranModel.createKategori(nama_kategori);
      return res.status(201).json({
        status: 'success',
        message: 'Kategori menu berhasil ditambahkan.',
        data: created
      });
    } catch (err) {
      if (err && err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          status: 'error',
          code: 'KATEGORI_DUPLIKAT',
          message: 'Nama kategori sudah terdaftar.'
        });
      }
      console.error('Error createKategori:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal menambahkan kategori menu.'
      });
    }
  },

  /**
   * PUT /api/v1/kategori/:idKategori
   */
  async updateKategori(req, res) {
    try {
      const idKategori = Number(req.params.idKategori);
      if (!idKategori || Number.isNaN(idKategori)) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'ID kategori tidak valid.'
        });
      }

      const existing = await RestoranModel.findKategoriById(idKategori);
      if (!existing) {
        return res.status(404).json({
          status: 'error',
          code: 'KATEGORI_TIDAK_DITEMUKAN',
          message: 'Data kategori tidak ditemukan.'
        });
      }

      const nama_kategori =
        typeof req.body.nama_kategori === 'string' ? req.body.nama_kategori.trim() : '';

      if (!nama_kategori) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'Nama kategori wajib diisi.'
        });
      }

      const duplicate = await RestoranModel.findKategoriByName(nama_kategori);
      if (duplicate && duplicate.id_kategori !== idKategori) {
        return res.status(409).json({
          status: 'error',
          code: 'KATEGORI_DUPLIKAT',
          message: 'Nama kategori sudah digunakan oleh kategori lain.'
        });
      }

      const updated = await RestoranModel.updateKategori(idKategori, nama_kategori);
      return res.status(200).json({
        status: 'success',
        message: 'Kategori menu berhasil diperbarui.',
        data: updated
      });
    } catch (err) {
      if (err && err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          status: 'error',
          code: 'KATEGORI_DUPLIKAT',
          message: 'Nama kategori sudah terdaftar.'
        });
      }
      console.error('Error updateKategori:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal memperbarui kategori menu.'
      });
    }
  },

  /**
   * DELETE /api/v1/kategori/:idKategori
   */
  async deleteKategori(req, res) {
    try {
      const idKategori = Number(req.params.idKategori);
      if (!idKategori || Number.isNaN(idKategori)) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'ID kategori tidak valid.'
        });
      }

      const existing = await RestoranModel.findKategoriById(idKategori);
      if (!existing) {
        return res.status(404).json({
          status: 'error',
          code: 'KATEGORI_TIDAK_DITEMUKAN',
          message: 'Data kategori tidak ditemukan.'
        });
      }

      await RestoranModel.deleteKategori(idKategori);
      return res.status(200).json({
        status: 'success',
        message: 'Kategori menu berhasil dihapus.'
      });
    } catch (err) {
      if (err && err.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(409).json({
          status: 'error',
          code: 'KATEGORI_TERPAKAI',
          message: 'Kategori masih digunakan oleh menu dan tidak dapat dihapus.'
        });
      }
      console.error('Error deleteKategori:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal menghapus kategori menu.'
      });
    }
  },

  // ===== CRUD MEJA & GENERATOR QR CODE (Admin - FR-01 / generateQRMeja) =====
  /**
   * POST /api/v1/meja
   */
  async createMeja(req, res) {
    try {
      const rawNomor = typeof req.body.nomor_meja === 'string' ? req.body.nomor_meja.trim() : '';
      const nomor_meja = rawNomor.slice(0, 10);
      if (!nomor_meja) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'Nomor meja wajib diisi.'
        });
      }

      const rawQr = typeof req.body.qr_code === 'string' ? req.body.qr_code.trim() : '';
      const qr_code = rawQr || `RASAKITA-MEJA-${nomor_meja.padStart(2, '0').toUpperCase()}`;

      const status_meja =
        req.body.status_meja !== undefined ? String(req.body.status_meja).trim() : 'Tersedia';
      if (!['Tersedia', 'Terisi'].includes(status_meja)) {
        return res.status(400).json({
          status: 'error',
          code: 'STATUS_MEJA_TIDAK_VALID',
          message: "Status meja harus bernilai 'Tersedia' atau 'Terisi'."
        });
      }

      const existingNomor = await RestoranModel.findMejaByNomor(nomor_meja);
      if (existingNomor) {
        return res.status(409).json({
          status: 'error',
          code: 'MEJA_DUPLIKAT',
          message: 'Nomor meja sudah terdaftar.'
        });
      }

      const existingQr = await RestoranModel.findMejaByQrCode(qr_code);
      if (existingQr) {
        return res.status(409).json({
          status: 'error',
          code: 'MEJA_DUPLIKAT',
          message: 'Kode QR meja sudah terdaftar.'
        });
      }

      const created = await RestoranModel.createMeja({ nomor_meja, qr_code, status_meja });
      return res.status(201).json({
        status: 'success',
        message: 'Meja baru berhasil ditambahkan.',
        data: created
      });
    } catch (err) {
      if (err && err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          status: 'error',
          code: 'MEJA_DUPLIKAT',
          message: 'Nomor meja atau QR Code sudah terdaftar.'
        });
      }
      console.error('Error createMeja:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal menambahkan meja.'
      });
    }
  },

  /**
   * PUT /api/v1/meja/:idMeja
   */
  async updateMeja(req, res) {
    try {
      const idMeja = Number(req.params.idMeja);
      if (!idMeja || Number.isNaN(idMeja)) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'ID meja tidak valid.'
        });
      }

      const existing = await RestoranModel.findMejaById(idMeja);
      if (!existing) {
        return res.status(404).json({
          status: 'error',
          code: 'MEJA_TIDAK_DITEMUKAN',
          message: 'Data meja tidak ditemukan.'
        });
      }

      const nomor_meja =
        req.body.nomor_meja !== undefined
          ? String(req.body.nomor_meja).trim().slice(0, 10)
          : existing.nomor_meja;
      const qr_code =
        req.body.qr_code !== undefined
          ? String(req.body.qr_code).trim() ||
            `RASAKITA-MEJA-${nomor_meja.padStart(2, '0').toUpperCase()}`
          : existing.qr_code;
      const status_meja =
        req.body.status_meja !== undefined
          ? String(req.body.status_meja).trim()
          : existing.status_meja;

      if (!nomor_meja) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'Nomor meja tidak boleh kosong.'
        });
      }

      if (!['Tersedia', 'Terisi'].includes(status_meja)) {
        return res.status(400).json({
          status: 'error',
          code: 'STATUS_MEJA_TIDAK_VALID',
          message: "Status meja harus bernilai 'Tersedia' atau 'Terisi'."
        });
      }

      const updated = await RestoranModel.updateMeja(idMeja, {
        nomor_meja,
        qr_code,
        status_meja
      });

      return res.status(200).json({
        status: 'success',
        message: 'Data meja berhasil diperbarui.',
        data: updated
      });
    } catch (err) {
      if (err && err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          status: 'error',
          code: 'MEJA_DUPLIKAT',
          message: 'Nomor meja atau QR Code sudah digunakan oleh meja lain.'
        });
      }
      console.error('Error updateMeja:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal memperbarui data meja.'
      });
    }
  },

  /**
   * DELETE /api/v1/meja/:idMeja
   */
  async deleteMeja(req, res) {
    try {
      const idMeja = Number(req.params.idMeja);
      if (!idMeja || Number.isNaN(idMeja)) {
        return res.status(400).json({
          status: 'error',
          code: 'BAD_REQUEST',
          message: 'ID meja tidak valid.'
        });
      }

      const existing = await RestoranModel.findMejaById(idMeja);
      if (!existing) {
        return res.status(404).json({
          status: 'error',
          code: 'MEJA_TIDAK_DITEMUKAN',
          message: 'Data meja tidak ditemukan.'
        });
      }

      await RestoranModel.deleteMeja(idMeja);
      return res.status(200).json({
        status: 'success',
        message: 'Meja berhasil dihapus.'
      });
    } catch (err) {
      if (err && err.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(409).json({
          status: 'error',
          code: 'MEJA_TERPAKAI',
          message: 'Meja sudah memiliki riwayat pesanan dan tidak dapat dihapus.'
        });
      }
      console.error('Error deleteMeja:', err);
      return res.status(500).json({
        status: 'error',
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Gagal menghapus meja.'
      });
    }
  }
};

module.exports = MenuController;
