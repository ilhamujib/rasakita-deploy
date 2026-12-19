import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { QrCode, RefreshCw, ShoppingBag, Plus, AlertCircle } from 'lucide-react';
import { api } from '../../api/client';
import { useCart } from '../../context/CartContext';
import { formatRupiah } from '../../utils/format';
import { getMenuImage } from '../../utils/menuImages';
import { BrandHeader } from '../../components/BrandHeader';

export default function BerandaMenuPage() {
  const { qrCode = 'RASAKITA-MEJA-08' } = useParams();
  const navigate = useNavigate();
  const { items, totalItems, totalHarga, setTableContext, addItem } = useCart();

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [meja, setMeja] = useState(null);
  const [kategoriList, setKategoriList] = useState([]);
  const [menuList, setMenuList] = useState([]);
  const [selectedKategori, setSelectedKategori] = useState('Semua');
  const [toastText, setToastText] = useState('');

  const loadData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.getMenuByQrCode(qrCode);
      setMeja(res.data.meja);
      setKategoriList(res.data.kategori || []);
      setMenuList(res.data.menu || []);
      setTableContext(res.data.meja, qrCode);
    } catch (err) {
      setErrorMsg(err.message || 'QR Code meja tidak valid');
      setMeja(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qrCode]);

  const filteredMenus = useMemo(() => {
    if (selectedKategori === 'Semua') return menuList;
    return menuList.filter((m) => m.nama_kategori === selectedKategori);
  }, [menuList, selectedKategori]);

  const qtyByMenuId = useMemo(() => {
    const map = new Map();
    for (const item of items) {
      map.set(item.id_menu, item.jumlah);
    }
    return map;
  }, [items]);

  const handleQuickAdd = (e, menu) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(menu, 1, '');
    setToastText(`${menu.nama_menu} ditambahkan ke keranjang`);
    window.clearTimeout(window.__rasakitaToast);
    window.__rasakitaToast = window.setTimeout(() => setToastText(''), 1800);
  };

  return (
    <div className="min-h-screen bg-page flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-surface flex flex-col shadow-sm relative">
        <BrandHeader
          rightSlot={
            <Link
              to="/login"
              className="text-xs font-medium text-ink-secondary hover:text-primary px-2 py-1 rounded-md"
            >
              Staf
            </Link>
          }
        />

        <main className="flex-1 px-4 pt-4 pb-28">
          {loading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-12 bg-soft rounded-xl" />
              <div className="h-7 w-48 bg-slate-200 rounded" />
              <div className="h-4 w-64 bg-slate-100 rounded" />
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-9 w-20 bg-slate-200 rounded-full" />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-56 bg-slate-100 rounded-2xl" />
                ))}
              </div>
            </div>
          ) : errorMsg ? (
            <div className="mt-10 bg-soft border border-slate-200 rounded-2xl p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h1 className="text-lg font-bold text-ink-primary">{errorMsg}</h1>
                <p className="text-sm text-ink-secondary">
                  Pastikan Anda memindai QR Code meja yang benar atau hubungi pelayan untuk bantuan pemilihan meja.
                </p>
              </div>
              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  onClick={loadData}
                  className="w-full min-h-[44px] bg-primary hover:bg-primary-hover text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition"
                >
                  <RefreshCw className="w-4 h-4" />
                  Muat Ulang
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="w-full min-h-[44px] bg-white border border-slate-300 text-ink-primary font-semibold rounded-xl transition hover:bg-slate-50"
                >
                  Pindai Ulang / Pilih Meja Manual
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Banner Identitas Meja (MK-01) */}
              <div className="bg-soft rounded-xl px-3.5 py-2.5 flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-primary" aria-hidden="true" />
                  <span className="text-sm font-semibold text-ink-primary">
                    Meja {meja?.nomor_meja}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-primary inline-block" aria-hidden="true" />
                  <span className="text-xs font-medium text-ink-secondary">
                    Terdeteksi dari QR Code
                  </span>
                </div>
              </div>

              {/* Teks Sapaan */}
              <section className="mb-4">
                <h1 className="text-2xl font-bold text-ink-primary tracking-tight">
                  Selamat datang!
                </h1>
                <p className="text-sm text-ink-secondary mt-0.5">
                  Pilih menu favoritmu, pesan langsung dari meja.
                </p>
              </section>

              {/* Chip Filter Kategori (Pill/Kapsul) */}
              <nav
                aria-label="Filter kategori menu"
                className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 mb-5"
              >
                {['Semua', ...kategoriList.map((k) => k.nama_kategori)].map((kat) => {
                  const active = selectedKategori === kat;
                  return (
                    <button
                      key={kat}
                      type="button"
                      onClick={() => setSelectedKategori(kat)}
                      className={`shrink-0 min-h-[44px] px-4 py-1.5 rounded-full text-sm font-medium transition ${
                        active
                          ? 'bg-primary text-white shadow-sm'
                          : 'bg-surface border border-slate-200 text-ink-primary hover:bg-soft'
                      }`}
                    >
                      {kat}
                    </button>
                  );
                })}
              </nav>

              {/* Subjudul Menu Pilihan */}
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-base font-bold text-ink-primary">Menu pilihan</h2>
                <span className="text-xs text-ink-secondary">
                  {filteredMenus.length} menu
                </span>
              </div>

              {/* Grid 2 Kolom Daftar Menu */}
              {filteredMenus.length === 0 ? (
                <div className="bg-soft rounded-2xl p-6 text-center text-sm text-ink-secondary">
                  Belum ada menu tersedia pada kategori ini.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {filteredMenus.map((menu) => {
                    const qtyInCart = qtyByMenuId.get(menu.id_menu) || 0;
                    return (
                      <article
                        key={menu.id_menu}
                        className="bg-surface border border-slate-200 rounded-2xl overflow-hidden flex flex-col shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-slate-300 transition"
                      >
                        <Link
                          to={`/meja/${encodeURIComponent(qrCode)}/menu/${menu.id_menu}`}
                          state={{ menu, meja }}
                          className="block flex-1"
                        >
                          <div className="relative aspect-[4/3] bg-slate-50 overflow-hidden">
                            <img
                              src={getMenuImage(menu.nama_menu)}
                              alt={`Foto menu ${menu.nama_menu}`}
                              className="w-full h-full object-cover"
                            />
                            {qtyInCart > 0 && (
                              <span className="absolute top-2 right-2 bg-primary text-white text-xs font-semibold px-2 py-0.5 rounded-full shadow">
                                {qtyInCart}×
                              </span>
                            )}
                          </div>
                          <div className="px-3 pt-2.5 pb-2">
                            <h3 className="text-sm font-semibold text-ink-primary line-clamp-1">
                              {menu.nama_menu}
                            </h3>
                            <p className="text-sm font-semibold text-accent mt-0.5">
                              {formatRupiah(menu.harga)}
                            </p>
                          </div>
                        </Link>
                        <div className="px-3 pb-3 pt-1">
                          <button
                            type="button"
                            onClick={(e) => handleQuickAdd(e, menu)}
                            className="w-full min-h-[44px] bg-surface border border-slate-300 hover:bg-soft text-ink-primary text-xs font-semibold rounded-xl flex items-center justify-center gap-1 transition"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Tambah
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </main>

        {/* Toast Notifikasi Ringan */}
        {toastText && (
          <div
            role="status"
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 bg-ink-primary/90 text-white text-xs font-medium px-4 py-2 rounded-full shadow-lg"
          >
            {toastText}
          </div>
        )}

        {/* Tombol Utama Bawah: Lihat Keranjang (MK-01) */}
        {!loading && !errorMsg && (
          <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-surface border-t border-slate-200 p-4 z-20">
            <button
              type="button"
              onClick={() => navigate(`/meja/${encodeURIComponent(qrCode)}/keranjang`)}
              className="w-full min-h-[48px] bg-primary hover:bg-primary-hover text-white font-semibold text-sm rounded-xl px-4 flex items-center justify-center gap-2 shadow-sm transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Lihat Keranjang</span>
              {totalItems > 0 && (
                <span className="ml-1 bg-white/20 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {totalItems} • {formatRupiah(totalHarga)}
                </span>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
