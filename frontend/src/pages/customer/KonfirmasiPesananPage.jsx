import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, ChefHat, RefreshCw, Utensils } from 'lucide-react';
import { api } from '../../api/client';
import { formatRupiah, formatTanggalWaktu } from '../../utils/format';
import { BrandHeader } from '../../components/BrandHeader';

const STATUS_STEPS = [
  { key: 'MENUNGGU', label: 'Menunggu', desc: 'Pesanan masuk antrean dapur', icon: Clock },
  { key: 'DIPROSES', label: 'Diproses', desc: 'Sedang disiapkan oleh dapur', icon: ChefHat },
  { key: 'SELESAI', label: 'Selesai', desc: 'Siap disajikan / dibayar di kasir', icon: Utensils }
];

export default function KonfirmasiPesananPage() {
  const { qrCode = 'RASAKITA-MEJA-08', nomorPesanan } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [pesanan, setPesanan] = useState(location.state?.pesanan || null);
  const [loading, setLoading] = useState(!location.state?.pesanan);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchPesanan = async (silent = false) => {
    if (!silent) setRefreshing(true);
    try {
      const res = await api.getDetailPesanan(nomorPesanan, { qrCode });
      setPesanan(res.data);
      setErrorMsg('');
    } catch (err) {
      if (!pesanan) setErrorMsg(err.message || 'Pesanan tidak ditemukan.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPesanan(true);
    const interval = setInterval(() => fetchPesanan(true), 8000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nomorPesanan]);

  const currentIdx = STATUS_STEPS.findIndex(
    (s) => s.key === pesanan?.status_pesanan
  );

  return (
    <div className="min-h-screen bg-page flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-surface flex flex-col shadow-sm">
        <BrandHeader />

        <main className="flex-1 px-4 pt-5 pb-10 space-y-5">
          {loading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-36 bg-soft rounded-2xl" />
              <div className="h-44 bg-slate-100 rounded-2xl" />
            </div>
          ) : errorMsg || !pesanan ? (
            <div className="bg-soft rounded-2xl p-6 text-center space-y-4">
              <p className="text-sm font-semibold text-ink-primary">
                {errorMsg || 'Pesanan tidak ditemukan.'}
              </p>
              <button
                type="button"
                onClick={() => navigate(`/meja/${encodeURIComponent(qrCode)}`)}
                className="w-full min-h-[46px] bg-primary text-white text-sm font-semibold rounded-xl"
              >
                Kembali ke Beranda Menu
              </button>
            </div>
          ) : (
            <>
              {/* Kartu Konfirmasi Sukses */}
              <section className="bg-primary text-white rounded-2xl p-5 text-center space-y-2 shadow-sm">
                <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-200" />
                <h1 className="text-lg font-bold">Pesanan Dikonfirmasi!</h1>
                <p className="text-xs text-emerald-100">
                  Pesanan Anda telah diteruskan ke dapur. Pembayaran dilakukan melalui kasir.
                </p>
                <div className="pt-2 flex items-center justify-center gap-2 flex-wrap">
                  <span className="bg-white/15 px-3 py-1 rounded-full text-xs font-bold tracking-wide">
                    {pesanan.nomor_pesanan}
                  </span>
                  <span className="bg-white/15 px-3 py-1 rounded-full text-xs font-semibold">
                    Meja {pesanan.nomor_meja || mejaNumberFallback(qrCode)}
                  </span>
                </div>
              </section>

              {/* Progres Status Pesanan (STM-01: MENUNGGU -> DIPROSES -> SELESAI) */}
              <section className="bg-soft rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-ink-primary">Status Pesanan</h2>
                  <button
                    type="button"
                    onClick={() => fetchPesanan(false)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                    Perbarui
                  </button>
                </div>

                <div className="space-y-2.5">
                  {STATUS_STEPS.map((step, idx) => {
                    const Icon = step.icon;
                    const reached = idx <= currentIdx;
                    const isCurrent = idx === currentIdx;
                    return (
                      <div
                        key={step.key}
                        className={`flex items-center gap-3 p-2.5 rounded-xl border ${
                          isCurrent
                            ? 'bg-surface border-primary shadow-sm'
                            : reached
                            ? 'bg-surface/80 border-slate-200'
                            : 'bg-transparent border-transparent opacity-50'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                            reached ? 'bg-primary text-white' : 'bg-slate-200 text-ink-secondary'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-ink-primary">
                            {step.label}
                          </p>
                          <p className="text-xs text-ink-secondary">{step.desc}</p>
                        </div>
                        {isCurrent && (
                          <span className="text-[11px] font-bold text-primary bg-soft px-2 py-0.5 rounded-full">
                            Saat ini
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Rincian Pesanan */}
              <section className="bg-surface border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between text-xs text-ink-secondary pb-2 border-b border-slate-100">
                  <span>Waktu pemesanan</span>
                  <span className="font-medium text-ink-primary">
                    {formatTanggalWaktu(pesanan.tanggal_pesanan)}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {(pesanan.rincian || []).map((item, index) => (
                    <div
                      key={item.id_detail || `${item.id_menu}-${index}`}
                      className="flex items-start justify-between gap-2 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-ink-primary">
                          {item.jumlah}× {item.nama_menu}
                        </p>
                        {item.catatan && (
                          <p className="text-xs text-ink-secondary">
                            Catatan: {item.catatan}
                          </p>
                        )}
                      </div>
                      <span className="font-semibold text-ink-primary shrink-0">
                        {formatRupiah(item.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-sm font-bold text-ink-primary">Total Harga</span>
                  <span className="text-base font-bold text-accent">
                    {formatRupiah(pesanan.total_harga)}
                  </span>
                </div>
              </section>

              {/* Tombol Pesan Lagi */}
              <button
                type="button"
                onClick={() => navigate(`/meja/${encodeURIComponent(qrCode)}`)}
                className="w-full min-h-[48px] bg-primary hover:bg-primary-hover text-white font-semibold text-sm rounded-xl transition shadow-sm"
              >
                Pesan Menu Lagi
              </button>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function mejaNumberFallback(qrCode) {
  const match = String(qrCode || '').match(/(\d+)$/);
  return match ? match[1] : '--';
}
