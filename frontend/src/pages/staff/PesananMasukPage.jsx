import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  ChefHat,
  CheckCircle2,
  Radio,
  RefreshCw,
  ArrowRight,
  AlertCircle
} from 'lucide-react';
import { api, API_BASE } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatRupiah, formatTanggalWaktu } from '../../utils/format';
import StaffLayout from '../../components/StaffLayout';

const STATUS_BADGE = {
  MENUNGGU: 'bg-amber-100 text-amber-800 border-amber-200',
  DIPROSES: 'bg-sky-100 text-sky-800 border-sky-200',
  SELESAI: 'bg-emerald-100 text-emerald-800 border-emerald-200'
};

export default function PesananMasukPage() {
  const { token } = useAuth();
  const [antrean, setAntrean] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('SEMUA');
  const [sseConnected, setSseConnected] = useState(false);
  const [updatingNomor, setUpdatingNomor] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAntrean = useCallback(async () => {
    try {
      const res = await api.getAntreanDapur(token);
      setAntrean(res.data || []);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat antrean pesanan.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchAntrean();

    // Koneksi SSE real-time (Bab 7.2) dengan fallback polling setiap 6 detik
    const streamUrl = `${API_BASE}/dapur/stream?token=${encodeURIComponent(token)}`;
    const es = new EventSource(streamUrl);
    let fallbackInterval = null;

    const startFallback = () => {
      if (!fallbackInterval) {
        fallbackInterval = setInterval(fetchAntrean, 6000);
      }
    };

    es.addEventListener('connected', () => {
      setSseConnected(true);
      if (fallbackInterval) {
        clearInterval(fallbackInterval);
        fallbackInterval = null;
      }
    });

    es.addEventListener('pesanan_baru', () => {
      fetchAntrean();
    });

    es.addEventListener('status_diperbarui', () => {
      fetchAntrean();
    });

    es.onerror = () => {
      setSseConnected(false);
      startFallback();
    };

    return () => {
      es.close();
      if (fallbackInterval) clearInterval(fallbackInterval);
    };
  }, [token, fetchAntrean]);

  const handleQuickStatus = async (nomorPesanan, nextStatus) => {
    setUpdatingNomor(nomorPesanan);
    setErrorMsg('');
    try {
      await api.perbaruiStatusPesanan(token, nomorPesanan, nextStatus);
      await fetchAntrean();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memperbarui status pesanan.');
    } finally {
      setUpdatingNomor('');
    }
  };

  const counts = useMemo(() => {
    const c = { MENUNGGU: 0, DIPROSES: 0, SELESAI: 0 };
    for (const item of antrean) {
      if (c[item.status_pesanan] !== undefined) c[item.status_pesanan] += 1;
    }
    return c;
  }, [antrean]);

  const filteredList = useMemo(() => {
    if (filterStatus === 'SEMUA') return antrean;
    return antrean.filter((item) => item.status_pesanan === filterStatus);
  }, [antrean, filterStatus]);

  return (
    <StaffLayout
      title="Pesanan Masuk (Dapur & Pelayan)"
      subtitle="Pantau antrean pesanan pelanggan dan perbarui status pengerjaan secara berurutan (MENUNGGU → DIPROSES → SELESAI)."
    >
      {/* Bar Status Koneksi SSE & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2 flex-wrap">
          {[
            { key: 'SEMUA', label: `Semua (${antrean.length})` },
            { key: 'MENUNGGU', label: `Menunggu (${counts.MENUNGGU})` },
            { key: 'DIPROSES', label: `Diproses (${counts.DIPROSES})` },
            { key: 'SELESAI', label: `Selesai (${counts.SELESAI})` }
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilterStatus(tab.key)}
              className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                filterStatus === tab.key
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-surface border border-slate-200 text-ink-primary hover:bg-soft'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
              sseConnected
                ? 'bg-emerald-50 text-primary border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            {sseConnected ? 'Notifikasi Real-Time Aktif' : 'Sinkronisasi Berkala (6 dtk)'}
          </span>
          <button
            type="button"
            onClick={fetchAntrean}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface border border-slate-200 hover:bg-soft text-xs font-semibold text-ink-primary transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Muat Ulang
          </button>
        </div>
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

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-56 bg-surface rounded-2xl border border-slate-200" />
          ))}
        </div>
      ) : filteredList.length === 0 ? (
        <div className="bg-surface border border-slate-200 rounded-2xl p-10 text-center space-y-2">
          <ChefHat className="w-10 h-10 text-ink-secondary mx-auto opacity-60" />
          <h2 className="text-base font-bold text-ink-primary">Belum ada pesanan pada antrean ini</h2>
          <p className="text-sm text-ink-secondary">
            Pesanan baru dari pelanggan akan muncul otomatis di layar ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredList.map((order) => {
            const isUpdating = updatingNomor === order.nomor_pesanan;
            return (
              <article
                key={order.nomor_pesanan}
                className="bg-surface border border-slate-200 rounded-2xl p-4 flex flex-col justify-between shadow-sm space-y-4"
              >
                <div className="space-y-3">
                  {/* Header Kartu */}
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <span className="inline-block text-xs font-bold text-primary bg-soft px-2.5 py-0.5 rounded-full mb-1">
                        Meja {order.nomor_meja}
                      </span>
                      <h2 className="text-sm font-bold text-ink-primary">
                        {order.nomor_pesanan}
                      </h2>
                      <p className="text-[11px] text-ink-secondary flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        Masuk: {formatTanggalWaktu(order.waktu_masuk)}
                      </p>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                        STATUS_BADGE[order.status_pesanan] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {order.status_pesanan}
                    </span>
                  </div>

                  {/* Rincian Item & Catatan */}
                  <ul className="space-y-2">
                    {(order.rincian || []).map((item) => (
                      <li
                        key={item.id_detail}
                        className="flex items-start justify-between gap-2 text-sm"
                      >
                        <div>
                          <span className="font-semibold text-ink-primary">
                            {item.jumlah}× {item.nama_menu}
                          </span>
                          {item.catatan && (
                            <p className="text-xs text-amber-800 bg-amber-50 px-2 py-0.5 rounded mt-0.5 inline-block">
                              Catatan: {item.catatan}
                            </p>
                          )}
                        </div>
                        <span className="text-xs font-medium text-ink-secondary shrink-0">
                          {formatRupiah(item.subtotal)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tombol Aksi */}
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  {order.status_pesanan === 'MENUNGGU' && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleQuickStatus(order.nomor_pesanan, 'DIPROSES')}
                      className="w-full min-h-[42px] bg-primary hover:bg-primary-hover disabled:opacity-60 text-white text-xs font-semibold rounded-xl transition"
                    >
                      {isUpdating ? 'Memperbarui...' : 'Mulai Proses (DIPROSES)'}
                    </button>
                  )}

                  {order.status_pesanan === 'DIPROSES' && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleQuickStatus(order.nomor_pesanan, 'SELESAI')}
                      className="w-full min-h-[42px] bg-primary hover:bg-primary-hover disabled:opacity-60 text-white text-xs font-semibold rounded-xl transition"
                    >
                      {isUpdating ? 'Memperbarui...' : 'Tandai Selesai (SELESAI)'}
                    </button>
                  )}

                  {order.status_pesanan === 'SELESAI' && (
                    <div className="w-full min-h-[38px] bg-soft text-primary text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Pesanan Selesai
                    </div>
                  )}

                  <Link
                    to={`/dapur/pesanan/${encodeURIComponent(order.nomor_pesanan)}`}
                    className="w-full min-h-[38px] bg-surface border border-slate-200 hover:bg-soft text-ink-primary text-xs font-semibold rounded-xl flex items-center justify-center gap-1 transition"
                  >
                    Detail & Riwayat Status
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </StaffLayout>
  );
}
