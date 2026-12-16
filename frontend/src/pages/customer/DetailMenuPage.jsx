import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Minus, Plus } from 'lucide-react';
import { api } from '../../api/client';
import { useCart } from '../../context/CartContext';
import { formatRupiah } from '../../utils/format';
import { getMenuImage } from '../../utils/menuImages';

export default function DetailMenuPage() {
  const { qrCode = 'RASAKITA-MEJA-08', idMenu } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addItem, setTableContext } = useCart();

  const [menu, setMenu] = useState(location.state?.menu || null);
  const [loading, setLoading] = useState(!location.state?.menu);
  const [errorMsg, setErrorMsg] = useState('');
  const [jumlah, setJumlah] = useState(1);
  const [catatan, setCatatan] = useState('');

  useEffect(() => {
    if (menu) return;
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await api.getMenuByQrCode(qrCode);
        if (!active) return;
        setTableContext(res.data.meja, qrCode);
        const found = (res.data.menu || []).find(
          (m) => String(m.id_menu) === String(idMenu)
        );
        if (!found) {
          setErrorMsg('Menu tidak ditemukan atau sedang tidak tersedia.');
        } else {
          setMenu(found);
        }
      } catch (err) {
        if (!active) return;
        setErrorMsg(err.message || 'Gagal memuat detail menu.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qrCode, idMenu]);

  const subtotal = menu ? Number(menu.harga) * jumlah : 0;

  const handleTambah = () => {
    if (!menu) return;
    addItem(menu, jumlah, catatan);
    navigate(`/meja/${encodeURIComponent(qrCode)}`);
  };

  return (
    <div className="min-h-screen bg-page flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-surface flex flex-col shadow-sm relative">
        {/* Header Navigasi (WF-02) */}
        <header className="sticky top-0 z-20 bg-surface border-b border-slate-200 px-4 py-3.5 flex items-center">
          <button
            type="button"
            onClick={() => navigate(`/meja/${encodeURIComponent(qrCode)}`)}
            className="inline-flex items-center gap-1 text-sm font-medium text-ink-primary hover:text-primary min-h-[36px] pr-2"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Kembali</span>
          </button>
          <h1 className="flex-1 text-center text-base font-bold text-ink-primary pr-16">
            Detail Menu
          </h1>
        </header>

        <main className="flex-1 px-4 pt-4 pb-36">
          {loading ? (
            <div className="space-y-4 animate-pulse">
              <div className="aspect-[4/3] bg-slate-200 rounded-2xl" />
              <div className="h-7 w-48 bg-slate-200 rounded" />
              <div className="h-5 w-28 bg-slate-200 rounded" />
              <div className="h-16 bg-slate-100 rounded-xl" />
            </div>
          ) : errorMsg || !menu ? (
            <div className="mt-10 bg-soft rounded-2xl p-6 text-center space-y-4">
              <p className="text-sm font-medium text-ink-primary">
                {errorMsg || 'Menu tidak ditemukan.'}
              </p>
              <button
                type="button"
                onClick={() => navigate(`/meja/${encodeURIComponent(qrCode)}`)}
                className="w-full min-h-[44px] bg-primary text-white text-sm font-semibold rounded-xl"
              >
                Kembali ke Daftar Menu
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Foto Menu Besar */}
              <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-50 border border-slate-200">
                <img
                  src={getMenuImage(menu.nama_menu)}
                  alt={`Foto detail menu ${menu.nama_menu}`}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Blok Informasi Nama - Harga - Deskripsi */}
              <section className="space-y-1.5">
                <span className="inline-block text-xs font-medium text-primary bg-soft px-2.5 py-1 rounded-full">
                  {menu.nama_kategori}
                </span>
                <h2 className="text-2xl font-bold text-ink-primary">
                  {menu.nama_menu}
                </h2>
                <p className="text-lg font-bold text-accent">
                  {formatRupiah(menu.harga)}
                </p>
                <p className="text-sm text-ink-secondary leading-relaxed pt-1">
                  {menu.deskripsi || 'Disiapkan segar langsung dari dapur RasaKita.'}
                </p>
              </section>

              {/* Pengatur Jumlah (Stepper - Bab 5.5) */}
              <section className="flex items-center justify-between pt-3 border-t border-slate-100">
                <div>
                  <p className="text-sm font-semibold text-ink-primary">
                    Jumlah pesanan
                  </p>
                  <p className="text-xs text-ink-secondary">Porsi</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Kurangi jumlah"
                    onClick={() => setJumlah((q) => Math.max(1, q - 1))}
                    disabled={jumlah <= 1}
                    className="w-11 h-11 rounded-xl bg-soft text-ink-primary flex items-center justify-center disabled:opacity-40 hover:bg-slate-200 transition"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span
                    className="min-w-[28px] text-center text-base font-bold text-ink-primary"
                    aria-live="polite"
                  >
                    {jumlah}
                  </span>
                  <button
                    type="button"
                    aria-label="Tambah jumlah"
                    onClick={() => setJumlah((q) => q + 1)}
                    className="w-11 h-11 rounded-xl bg-primary hover:bg-primary-hover text-white flex items-center justify-center transition"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </section>

              {/* Catatan Pesanan Opsional */}
              <section className="pt-2">
                <label
                  htmlFor="catatan-menu"
                  className="block text-sm font-semibold text-ink-primary mb-1.5"
                >
                  Catatan untuk dapur <span className="font-normal text-ink-secondary">(opsional)</span>
                </label>
                <textarea
                  id="catatan-menu"
                  rows={2}
                  maxLength={255}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Contoh: tidak pedas, tanpa acar, es sedikit..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-ink-primary placeholder:text-slate-400 focus:border-primary"
                />
              </section>
            </div>
          )}
        </main>

        {/* Ringkasan Subtotal & Tombol Aksi Utama (WF-02) */}
        {!loading && menu && (
          <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-surface border-t border-slate-200 p-4 space-y-3 z-20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-ink-primary">Subtotal</p>
                <p className="text-xs text-ink-secondary">
                  {jumlah} × {formatRupiah(menu.harga)}
                </p>
              </div>
              <p className="text-lg font-bold text-ink-primary">
                {formatRupiah(subtotal)}
              </p>
            </div>
            <button
              type="button"
              onClick={handleTambah}
              className="w-full min-h-[48px] bg-primary hover:bg-primary-hover text-white font-semibold text-sm rounded-xl transition shadow-sm"
            >
              Tambah ke Keranjang
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
