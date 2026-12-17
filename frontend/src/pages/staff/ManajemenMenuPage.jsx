import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  X
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatRupiah } from '../../utils/format';
import { getMenuImage } from '../../utils/menuImages';
import StaffLayout from '../../components/StaffLayout';

const EMPTY_FORM = {
  nama_menu: '',
  id_kategori: '1',
  harga: '',
  deskripsi: '',
  ketersediaan: true
};

export default function ManajemenMenuPage() {
  const { token } = useAuth();

  const [menuList, setMenuList] = useState([]);
  const [kategoriList, setKategoriList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // State kelola kategori menu
  const [newKategoriName, setNewKategoriName] = useState('');
  const [savingKategori, setSavingKategori] = useState(false);
  const [editingKategoriId, setEditingKategoriId] = useState(null);
  const [editingKategoriName, setEditingKategoriName] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [menuRes, katRes] = await Promise.all([
        api.getAllMenuAdmin(token),
        api.getAllKategori()
      ]);
      setMenuList(menuRes.data || []);
      setKategoriList(katRes.data || []);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat data menu.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      id_kategori: String(kategoriList[0]?.id_kategori || 1)
    });
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEditModal = (menu) => {
    setEditingId(menu.id_menu);
    setForm({
      nama_menu: menu.nama_menu,
      id_kategori: String(menu.id_kategori),
      harga: String(Math.round(Number(menu.harga))),
      deskripsi: menu.deskripsi || '',
      ketersediaan: Boolean(menu.ketersediaan)
    });
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSaving(true);

    try {
      const payload = {
        nama_menu: form.nama_menu.trim(),
        id_kategori: Number(form.id_kategori),
        harga: Number(form.harga),
        deskripsi: form.deskripsi.trim(),
        ketersediaan: Boolean(form.ketersediaan)
      };

      if (editingId) {
        await api.updateMenu(token, editingId, payload);
        setSuccessMsg('Data menu berhasil diperbarui.');
      } else {
        await api.createMenu(token, payload);
        setSuccessMsg('Menu baru berhasil ditambahkan.');
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menyimpan data menu.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleKetersediaan = async (menu) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const nextStatus = !menu.ketersediaan;
      await api.updateMenu(token, menu.id_menu, { ketersediaan: nextStatus });
      setSuccessMsg(
        `Status "${menu.nama_menu}" diubah menjadi ${nextStatus ? 'Tersedia' : 'Habis'}.`
      );
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memperbarui ketersediaan menu.');
    }
  };

  const handleDelete = async (menu) => {
    if (!window.confirm(`Hapus menu "${menu.nama_menu}"?`)) return;
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.deleteMenu(token, menu.id_menu);
      setSuccessMsg(`Menu "${menu.nama_menu}" berhasil dihapus.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menghapus menu.');
    }
  };

  const handleCreateKategori = async (e) => {
    e.preventDefault();
    const nama = newKategoriName.trim();
    if (!nama) return;
    setErrorMsg('');
    setSuccessMsg('');
    setSavingKategori(true);
    try {
      await api.createKategori(token, { nama_kategori: nama });
      setNewKategoriName('');
      setSuccessMsg(`Kategori "${nama}" berhasil ditambahkan.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menambahkan kategori.');
    } finally {
      setSavingKategori(false);
    }
  };

  const handleStartEditKategori = (kat) => {
    setEditingKategoriId(kat.id_kategori);
    setEditingKategoriName(kat.nama_kategori);
    setErrorMsg('');
  };

  const handleSaveEditKategori = async (idKategori) => {
    const nama = editingKategoriName.trim();
    if (!nama) {
      setErrorMsg('Nama kategori tidak boleh kosong.');
      return;
    }
    setErrorMsg('');
    setSuccessMsg('');
    setSavingKategori(true);
    try {
      await api.updateKategori(token, idKategori, { nama_kategori: nama });
      setEditingKategoriId(null);
      setEditingKategoriName('');
      setSuccessMsg('Kategori menu berhasil diperbarui.');
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memperbarui kategori.');
    } finally {
      setSavingKategori(false);
    }
  };

  const handleDeleteKategori = async (kat) => {
    if (!window.confirm(`Hapus kategori "${kat.nama_kategori}"?`)) return;
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.deleteKategori(token, kat.id_kategori);
      setSuccessMsg(`Kategori "${kat.nama_kategori}" berhasil dihapus.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menghapus kategori.');
    }
  };

  return (
    <StaffLayout
      title="Manajemen Menu"
      subtitle="Kelola data menu, kategori, harga, dan status ketersediaan menu restoran (WF-07)."
    >
      <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
        <p className="text-sm text-ink-secondary">
          Total terdaftar: <strong className="text-ink-primary">{menuList.length} menu</strong>
        </p>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-4 bg-primary hover:bg-primary-hover text-white text-sm font-semibold rounded-xl shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Tambah Menu
        </button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl p-3.5 flex items-center gap-2 text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="mb-4 bg-emerald-50 border border-emerald-200 text-primary rounded-xl p-3.5 flex items-center gap-2 text-sm font-medium"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Kelola Kategori Menu */}
      <section className="mb-6 bg-surface border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-base font-bold text-ink-primary">Kelola Kategori Menu</h2>
            <p className="text-xs text-ink-secondary">
              Tambahkan, ubah, atau hapus kategori pengelompokan menu restoran.
            </p>
          </div>
          <form onSubmit={handleCreateKategori} className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="text"
              value={newKategoriName}
              onChange={(e) => setNewKategoriName(e.target.value)}
              placeholder="Nama kategori baru..."
              maxLength={50}
              className="flex-1 sm:w-56 min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm focus:border-primary"
            />
            <button
              type="submit"
              disabled={savingKategori || !newKategoriName.trim()}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 bg-primary hover:bg-primary-hover disabled:opacity-60 text-white text-xs font-semibold rounded-xl transition shrink-0"
            >
              <Plus className="w-4 h-4" />
              Tambah
            </button>
          </form>
        </div>

        <div className="flex flex-wrap gap-2">
          {kategoriList.map((kat) => {
            const isEditing = editingKategoriId === kat.id_kategori;
            return (
              <div
                key={kat.id_kategori}
                className="flex items-center gap-1.5 bg-soft border border-slate-200 rounded-xl px-3 py-1.5"
              >
                {isEditing ? (
                  <>
                    <input
                      type="text"
                      value={editingKategoriName}
                      onChange={(e) => setEditingKategoriName(e.target.value)}
                      maxLength={50}
                      className="w-36 px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs font-medium text-ink-primary"
                    />
                    <button
                      type="button"
                      disabled={savingKategori}
                      onClick={() => handleSaveEditKategori(kat.id_kategori)}
                      className="px-2 py-1 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-hover disabled:opacity-60"
                    >
                      Simpan
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingKategoriId(null);
                        setEditingKategoriName('');
                      }}
                      className="p-1 rounded-lg text-ink-secondary hover:bg-slate-200"
                      aria-label="Batal edit kategori"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-xs font-semibold text-ink-primary pr-1">
                      {kat.nama_kategori}
                    </span>
                    <button
                      type="button"
                      aria-label={`Edit kategori ${kat.nama_kategori}`}
                      onClick={() => handleStartEditKategori(kat)}
                      className="p-1 rounded-lg text-ink-secondary hover:text-primary hover:bg-white transition"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus kategori ${kat.nama_kategori}`}
                      onClick={() => handleDeleteKategori(kat)}
                      className="p-1 rounded-lg text-ink-secondary hover:text-red-600 hover:bg-white transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            );
          })}
          {kategoriList.length === 0 && !loading && (
            <p className="text-xs text-ink-secondary">Belum ada kategori menu terdaftar.</p>
          )}
        </div>
      </section>

      {loading ? (
        <div className="h-64 bg-surface rounded-2xl border border-slate-200 animate-pulse" />
      ) : (
        <div className="bg-surface border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-soft/70 border-b border-slate-200 text-xs font-semibold text-ink-secondary uppercase tracking-wider">
                  <th className="py-3.5 px-4">Menu</th>
                  <th className="py-3.5 px-4">Kategori</th>
                  <th className="py-3.5 px-4">Harga</th>
                  <th className="py-3.5 px-4">Ketersediaan</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {menuList.map((menu) => (
                  <tr key={menu.id_menu} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={getMenuImage(menu.nama_menu)}
                          alt={`Foto ${menu.nama_menu}`}
                          className="w-12 h-12 rounded-xl object-cover bg-slate-50 border border-slate-200 shrink-0"
                        />
                        <div>
                          <p className="font-semibold text-ink-primary">{menu.nama_menu}</p>
                          <p className="text-xs text-ink-secondary line-clamp-1 max-w-xs">
                            {menu.deskripsi || '-'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block text-xs font-medium bg-soft text-primary px-2.5 py-1 rounded-full">
                        {menu.nama_kategori}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-accent">
                      {formatRupiah(menu.harga)}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleKetersediaan(menu)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                          menu.ketersediaan
                            ? 'bg-emerald-50 text-primary border-emerald-200 hover:bg-emerald-100'
                            : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                        }`}
                      >
                        {menu.ketersediaan ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Tersedia
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" /> Habis
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(menu)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-soft text-xs font-semibold text-ink-primary"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(menu)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-xs font-semibold text-ink-secondary"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Menu */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-surface rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink-primary">
                {editingId ? 'Edit Data Menu' : 'Tambah Menu Baru'}
              </h2>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-ink-secondary hover:bg-soft"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink-primary mb-1">
                  Nama Menu
                </label>
                <input
                  type="text"
                  required
                  value={form.nama_menu}
                  onChange={(e) => setForm({ ...form, nama_menu: e.target.value })}
                  placeholder="Contoh: Nasi Goreng Spesial"
                  className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    Kategori
                  </label>
                  <select
                    value={form.id_kategori}
                    onChange={(e) => setForm({ ...form, id_kategori: e.target.value })}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {kategoriList.map((k) => (
                      <option key={k.id_kategori} value={k.id_kategori}>
                        {k.nama_kategori}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    Harga (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    step="500"
                    value={form.harga}
                    onChange={(e) => setForm({ ...form, harga: e.target.value })}
                    placeholder="25000"
                    className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-primary mb-1">
                  Deskripsi
                </label>
                <textarea
                  rows={3}
                  value={form.deskripsi}
                  onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                  placeholder="Deskripsi singkat bahan atau penyajian..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm font-medium text-ink-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.ketersediaan}
                  onChange={(e) => setForm({ ...form, ketersediaan: e.target.checked })}
                  className="w-4 h-4 accent-primary rounded"
                />
                Menu tersedia untuk dipesan pelanggan
              </label>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 min-h-[44px] rounded-xl border border-slate-300 text-sm font-semibold text-ink-primary hover:bg-soft"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 min-h-[44px] rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-white text-sm font-semibold"
                >
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </StaffLayout>
  );
}
