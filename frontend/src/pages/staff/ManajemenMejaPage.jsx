import { useCallback, useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Plus,
  Download,
  Printer,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  QrCode,
  X
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import StaffLayout from '../../components/StaffLayout';

export default function ManajemenMejaPage() {
  const { token } = useAuth();

  const [mejaList, setMejaList] = useState([]);
  const [qrImages, setQrImages] = useState({});
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [nomorMeja, setNomorMeja] = useState('');
  const [customQr, setCustomQr] = useState('');
  const [saving, setSaving] = useState(false);

  const loadMeja = useCallback(async () => {
    try {
      const res = await api.getAllMeja();
      setMejaList(res.data || []);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat data meja.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMeja();
  }, [loadMeja]);

  // Generate QR Code PNG data URL untuk setiap meja
  useEffect(() => {
    let active = true;
    (async () => {
      const generated = {};
      for (const meja of mejaList) {
        try {
          generated[meja.qr_code] = await QRCode.toDataURL(meja.qr_code, {
            width: 320,
            margin: 2,
            color: {
              dark: '#1B4332',
              light: '#FFFFFF'
            }
          });
        } catch (_) {
          // Abaikan galat pembuatan QR individual
        }
      }
      if (active) setQrImages(generated);
    })();
    return () => {
      active = false;
    };
  }, [mejaList]);

  const handleCreateMeja = async (e) => {
    e.preventDefault();
    const cleanedNomor = nomorMeja.trim();
    if (!cleanedNomor) {
      setErrorMsg('Nomor meja wajib diisi.');
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');
    setSaving(true);
    try {
      const payload = { nomor_meja: cleanedNomor };
      if (customQr.trim()) {
        payload.qr_code = customQr.trim();
      }
      await api.createMeja(token, payload);
      setModalOpen(false);
      setNomorMeja('');
      setCustomQr('');
      setSuccessMsg(`Meja ${cleanedNomor} dan QR Code berhasil ditambahkan.`);
      await loadMeja();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menambahkan meja.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (meja) => {
    const nextStatus = meja.status_meja === 'Tersedia' ? 'Terisi' : 'Tersedia';
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.updateMeja(token, meja.id_meja, { status_meja: nextStatus });
      setSuccessMsg(`Status Meja ${meja.nomor_meja} diubah menjadi ${nextStatus}.`);
      await loadMeja();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memperbarui status meja.');
    }
  };

  const handleDeleteMeja = async (meja) => {
    if (!window.confirm(`Hapus Meja ${meja.nomor_meja} (${meja.qr_code})?`)) return;
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.deleteMeja(token, meja.id_meja);
      setSuccessMsg(`Meja ${meja.nomor_meja} berhasil dihapus.`);
      await loadMeja();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menghapus meja.');
    }
  };

  const handleDownloadQr = (meja) => {
    const dataUrl = qrImages[meja.qr_code];
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${meja.qr_code}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <StaffLayout
      title="Manajemen Meja & QR Code"
      subtitle="Kelola daftar meja restoran, ubah status ketersediaan, serta unduh atau cetak QR Code meja (FR-01)."
    >
      <div className="no-print flex items-center justify-between flex-wrap gap-3 mb-5">
        <p className="text-sm text-ink-secondary">
          Total meja terdaftar:{' '}
          <strong className="text-ink-primary">{mejaList.length} meja</strong>
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={loadMeja}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-surface border border-slate-200 hover:bg-soft text-xs font-semibold text-ink-primary transition"
          >
            <RefreshCw className="w-4 h-4" />
            Muat Ulang
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-surface border border-slate-200 hover:bg-soft text-xs font-semibold text-ink-primary transition"
          >
            <Printer className="w-4 h-4" />
            Cetak QR
          </button>
          <button
            type="button"
            onClick={() => {
              setNomorMeja('');
              setCustomQr('');
              setErrorMsg('');
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 bg-primary hover:bg-primary-hover text-white text-sm font-semibold rounded-xl shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            Tambah Meja
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="no-print mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl p-3.5 flex items-center gap-2 text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="no-print mb-4 bg-emerald-50 border border-emerald-200 text-primary rounded-xl p-3.5 flex items-center gap-2 text-sm font-medium"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-72 bg-surface rounded-2xl border border-slate-200" />
          ))}
        </div>
      ) : mejaList.length === 0 ? (
        <div className="bg-surface border border-slate-200 rounded-2xl p-10 text-center space-y-2">
          <QrCode className="w-10 h-10 text-ink-secondary mx-auto opacity-60" />
          <p className="text-sm font-semibold text-ink-primary">
            Belum ada data meja terdaftar.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {mejaList.map((meja) => {
            const isTersedia = meja.status_meja === 'Tersedia';
            const qrSrc = qrImages[meja.qr_code];
            return (
              <article
                key={meja.id_meja}
                className="bg-surface border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-3 break-inside-avoid"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-ink-primary">
                      Meja {meja.nomor_meja}
                    </h2>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                        isTersedia
                          ? 'bg-emerald-50 text-primary border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {meja.status_meja}
                    </span>
                  </div>

                  <div className="bg-soft rounded-xl p-3 flex flex-col items-center justify-center gap-2">
                    {qrSrc ? (
                      <img
                        src={qrSrc}
                        alt={`QR Code Meja ${meja.nomor_meja}`}
                        className="w-40 h-40 rounded-lg bg-white p-1.5 border border-slate-200"
                      />
                    ) : (
                      <div className="w-40 h-40 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-xs text-ink-secondary">
                        Membuat QR...
                      </div>
                    )}
                    <code className="text-[11px] font-semibold text-ink-primary tracking-wide break-all text-center">
                      {meja.qr_code}
                    </code>
                  </div>
                </div>

                <div className="no-print space-y-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(meja)}
                    className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 hover:bg-soft text-xs font-semibold text-ink-primary transition"
                  >
                    Ubah ke {isTersedia ? 'Terisi' : 'Tersedia'}
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={!qrSrc}
                      onClick={() => handleDownloadQr(meja)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-60 text-white text-xs font-semibold transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Unduh PNG
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMeja(meja)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-2.5 rounded-xl border border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-xs font-semibold text-ink-secondary transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Tambah Meja */}
      {modalOpen && (
        <div
          className="no-print fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-surface rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink-primary">Tambah Meja Baru</h2>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-ink-secondary hover:bg-soft"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateMeja} className="space-y-4">
              <div>
                <label
                  htmlFor="nomor-meja-input"
                  className="block text-xs font-semibold text-ink-primary mb-1"
                >
                  Nomor Meja
                </label>
                <input
                  id="nomor-meja-input"
                  type="text"
                  required
                  maxLength={10}
                  value={nomorMeja}
                  onChange={(e) => setNomorMeja(e.target.value)}
                  placeholder="Contoh: 09 atau VIP1"
                  className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="qr-code-input"
                  className="block text-xs font-semibold text-ink-primary mb-1"
                >
                  Kode QR (Opsional)
                </label>
                <input
                  id="qr-code-input"
                  type="text"
                  maxLength={100}
                  value={customQr}
                  onChange={(e) => setCustomQr(e.target.value)}
                  placeholder={
                    nomorMeja.trim()
                      ? `Otomatis: RASAKITA-MEJA-${nomorMeja.trim().padStart(2, '0').toUpperCase()}`
                      : 'Kosongkan untuk generate otomatis'
                  }
                  className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm focus:border-primary"
                />
                <p className="text-[11px] text-ink-secondary mt-1">
                  Jika dikosongkan, kode QR akan dibuat otomatis dengan format{' '}
                  <code>RASAKITA-MEJA-XX</code>.
                </p>
              </div>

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
                  {saving ? 'Menyimpan...' : 'Simpan & Generate QR'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </StaffLayout>
  );
}
