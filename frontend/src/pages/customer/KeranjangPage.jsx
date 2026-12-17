import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Minus, Plus, Trash2, ShoppingBag, AlertCircle } from 'lucide-react';
import { api } from '../../api/client';
import { useCart } from '../../context/CartContext';
import { formatRupiah } from '../../utils/format';
import { getMenuImage } from '../../utils/menuImages';

export default function KeranjangPage() {
  const { qrCode = 'RASAKITA-MEJA-08' } = useParams();
  const navigate = useNavigate();
  const {
    meja,
    items,
    totalHarga,
    setTableContext,
    ensureServerKeranjang,
    updateQuantity,
    updateCatatan,
    removeItem,
    clearCart
  } = useCart();

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Pastikan konteks meja terisi bila halaman dibuka langsung
  useEffect(() => {
    if (meja) return;
    api
      .getMenuByQrCode(qrCode)
      .then((res) => setTableContext(res.data.meja, qrCode))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qrCode, meja]);

  const handleKonfirmasi = async () => {
    setErrorMsg('');
    if (items.length === 0) {
      setErrorMsg('Keranjang pesanan masih kosong.');
      return;
    }

    setSubmitting(true);
    try {
      let currentMeja = meja;
      if (!currentMeja) {
        const mejaRes = await api.getMenuByQrCode(qrCode);
        currentMeja = mejaRes.data.meja;
        setTableContext(currentMeja, qrCode);
      }

      const serverKeranjangId = await ensureServerKeranjang(
        currentMeja.id_meja,
        currentMeja.qr_code
      );

      const res = await api.konfirmasiPesanan({
        id_meja: currentMeja.id_meja,
        id_keranjang: serverKeranjangId,
        qr_code: currentMeja.qr_code,
        items: items.map((item) => ({
          id_menu: item.id_menu,
          jumlah: item.jumlah,
          catatan: item.catatan || null
        }))
      });

      const pesanan = res.data;
      clearCart();
      navigate(
        `/meja/${encodeURIComponent(qrCode)}/pesanan/${encodeURIComponent(pesanan.nomor_pesanan)}`,
        { state: { pesanan } }
      );
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menyimpan pesanan, silakan coba kembali.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-page flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-surface flex flex-col shadow-sm relative">
        {/* Header WF-03 */}
        <header className="sticky top-0 z-20 bg-surface border-b border-slate-200 px-4 py-3.5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(`/meja/${encodeURIComponent(qrCode)}`)}
            className="inline-flex items-center gap-1 text-sm font-medium text-ink-primary hover:text-primary min-h-[36px]"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Kembali</span>
          </button>
          <h1 className="text-base font-bold text-ink-primary">Keranjang Pesanan</h1>
          <span className="text-xs font-semibold text-primary bg-soft px-2.5 py-1 rounded-full">
            Meja {meja?.nomor_meja || '--'}
          </span>
        </header>

        <main className="flex-1 px-4 pt-4 pb-40">
          {errorMsg && (
            <div
              role="alert"
              className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl p-3.5 flex items-start gap-2.5 text-sm"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {items.length === 0 ? (
            <div className="mt-12 bg-soft rounded-2xl p-8 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-white text-primary flex items-center justify-center mx-auto shadow-sm">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-bold text-ink-primary">
                  Keranjang pesanan masih kosong.
                </h2>
                <p className="text-sm text-ink-secondary">
                  Pilih makanan atau minuman favoritmu terlebih dahulu dari daftar menu.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/meja/${encodeURIComponent(qrCode)}`)}
                className="w-full min-h-[46px] bg-primary hover:bg-primary-hover text-white font-semibold text-sm rounded-xl transition"
              >
                Pilih Menu
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <article
                  key={item.id_menu}
                  className="bg-surface border border-slate-200 rounded-2xl p-3.5 space-y-3"
                >
                  <div className="flex gap-3">
                    <img
                      src={getMenuImage(item.nama_menu)}
                      alt={`Foto ${item.nama_menu}`}
                      className="w-16 h-16 rounded-xl object-cover bg-slate-50 border border-slate-100 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-sm font-semibold text-ink-primary truncate">
                          {item.nama_menu}
                        </h2>
                        <button
                          type="button"
                          aria-label={`Hapus ${item.nama_menu}`}
                          onClick={() => removeItem(item.id_menu)}
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center -mr-2 -mt-2 text-ink-secondary hover:text-red-600 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs font-semibold text-accent mt-0.5">
                        {formatRupiah(item.harga)}
                      </p>
                      <div className="flex items-center justify-between mt-2.5">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={`Kurangi ${item.nama_menu}`}
                            onClick={() => updateQuantity(item.id_menu, -1)}
                            className="w-11 h-11 rounded-lg bg-soft text-ink-primary flex items-center justify-center hover:bg-slate-200 transition"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="min-w-[24px] text-center text-sm font-bold text-ink-primary">
                            {item.jumlah}
                          </span>
                          <button
                            type="button"
                            aria-label={`Tambah ${item.nama_menu}`}
                            onClick={() => updateQuantity(item.id_menu, 1)}
                            className="w-11 h-11 rounded-lg bg-primary hover:bg-primary-hover text-white flex items-center justify-center transition"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-sm font-bold text-ink-primary">
                          {formatRupiah(Number(item.harga) * item.jumlah)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Catatan per item */}
                  <input
                    type="text"
                    maxLength={255}
                    value={item.catatan || ''}
                    onChange={(e) => updateCatatan(item.id_menu, e.target.value)}
                    placeholder="Tambah catatan (opsional, mis. tidak pedas)"
                    className="w-full rounded-xl bg-soft/60 border border-slate-200 px-3 py-2 text-xs text-ink-primary placeholder:text-slate-400 focus:bg-white focus:border-primary"
                  />
                </article>
              ))}

              <button
                type="button"
                onClick={() => navigate(`/meja/${encodeURIComponent(qrCode)}`)}
                className="w-full min-h-[44px] bg-surface border border-slate-300 hover:bg-soft text-ink-primary text-sm font-semibold rounded-xl transition"
              >
                + Tambah Menu Lain
              </button>
            </div>
          )}
        </main>

        {/* Footer Ringkasan & Konfirmasi Pesanan */}
        {items.length > 0 && (
          <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-surface border-t border-slate-200 p-4 space-y-3 z-20">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-ink-secondary">Total Pembayaran</span>
              <span className="text-lg font-bold text-ink-primary">
                {formatRupiah(totalHarga)}
              </span>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={handleKonfirmasi}
              className="w-full min-h-[48px] bg-primary hover:bg-primary-hover disabled:opacity-60 text-white font-semibold text-sm rounded-xl transition shadow-sm"
            >
              {submitting ? 'Mengirim Pesanan...' : 'Konfirmasi Pesanan'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
