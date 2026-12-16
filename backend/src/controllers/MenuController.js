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
  }
};

module.exports = MenuController;
