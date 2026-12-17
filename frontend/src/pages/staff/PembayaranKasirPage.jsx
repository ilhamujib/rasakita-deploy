import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard,
  Receipt,
  RefreshCw,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatRupiah, formatTanggalWaktu } from '../../utils/format';
import StaffLayout from '../../components/StaffLayout';

const METODE_OPTIONS = ['Tunai', 'QRIS', 'Debit'];

export default function PembayaranKasirPage() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('BELUM_BAYAR');
  const [selectedNomor, setSelectedNomor] = useState('');
  const [metode, setMetode] = useState('Tunai');
  const [jumlahBayar, setJumlahBayar] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadOrders = useCallback(async () => {
    try {
      const res = await api.getAntreanPembayaran(token);
      const list = res.data || [];
      setOrders(list);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memuat daftar pembayaran.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const filteredOrders = useMemo(() => {
    if (tab === 'BELUM_BAYAR') {
      return orders.filter((o) => o.status_pembayaran !== 'Lunas');
    }
    return orders.filter((o) => o.status_pembayaran === 'Lunas');
  }, [orders, tab]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.nomor_pesanan === selectedNomor) || null,
    [orders, selectedNomor]
  );

  // Pilih pesanan pertama yang belum bayar secara otomatis bila belum ada pilihan
  useEffect(() => {
    if (!selectedNomor && filteredOrders.length > 0 && tab === 'BELUM_BAYAR') {
      const first = filteredOrders[0];
      setSelectedNomor(first.nomor_pesanan);
      setJumlahBayar(String(Math.round(Number(first.total_tagihan))));
    }
  }, [filteredOrders, selectedNomor, tab]);

  const handleSelectOrder = (order) => {
    setSelectedNomor(order.nomor_pesanan);
    setErrorMsg('');
    setMetode('Tunai');
    setJumlahBayar(String(Math.round(Number(order.total_tagihan))));
  };

  const nominalBayar = Number(jumlahBayar) || 0;
  const totalTagihan = selectedOrder ? Number(selectedOrder.total_tagihan) : 0;
  const kembalian = nominalBayar - totalTagihan;

  const handleProsesPembayaran = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setErrorMsg('');

    if (!metode) {
      setErrorMsg('Metode pembayaran wajib dipilih.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.prosesPembayaran(token, {
        nomor_pesanan: selectedOrder.nomor_pesanan,
        jumlah_bayar: nominalBayar,
        metode_pembayaran: metode
      });

      const trx = res.data;
      navigate(`/kasir/nota/${trx.id_transaksi}`, {
        state: {
          jumlah_bayar: trx.jumlah_bayar,
          kembalian: trx.kembalian
        }
      });
    } catch (err) {
      setErrorMsg(err.message || 'Gagal memproses pembayaran.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StaffLayout
      title="Pembayaran Kasir"
      subtitle="Catat pelunasan pesanan pelanggan dan terbitkan nota pembayaran (WF-08)."
    >
      <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('BELUM_BAYAR');
              setSelectedNomor('');
            }}
            className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold transition ${
              tab === 'BELUM_BAYAR'
                ? 'bg-primary text-white'
                : 'bg-surface border border-slate-200 text-ink-primary hover:bg-soft'
            }`}
          >
            Belum Bayar ({orders.filter((o) => o.status_pembayaran !== 'Lunas').length})
          </button>
          <button
            type="button"
            onClick={() => setTab('LUNAS')}
            className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold transition ${
              tab === 'LUNAS'
                ? 'bg-primary text-white'
                : 'bg-surface border border-slate-200 text-ink-primary hover:bg-soft'
            }`}
          >
            Sudah Lunas ({orders.filter((o) => o.status_pembayaran === 'Lunas').length})
          </button>
        </div>

        <button
          type="button"
          onClick={loadOrders}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface border border-slate-200 hover:bg-soft text-xs font-semibold text-ink-primary"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Muat Ulang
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Daftar Pesanan */}
        <section className="lg:col-span-7 space-y-3">
          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-24 bg-surface rounded-2xl border border-slate-200" />
              ))}
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-surface border border-slate-200 rounded-2xl p-8 text-center space-y-2">
              <CreditCard className="w-9 h-9 text-ink-secondary mx-auto opacity-60" />
              <p className="text-sm font-semibold text-ink-primary">
                {tab === 'BELUM_BAYAR'
                  ? 'Tidak ada pesanan yang menunggu pembayaran.'
                  : 'Belum ada transaksi yang lunas.'}
              </p>
            </div>
          ) : (
            filteredOrders.map((order) => {
              const active = selectedOrder?.nomor_pesanan === order.nomor_pesanan;
              const isLunas = order.status_pembayaran === 'Lunas';
              return (
                <article
                  key={order.nomor_pesanan}
                  onClick={() => handleSelectOrder(order)}
                  className={`cursor-pointer bg-surface rounded-2xl p-4 border transition flex items-center justify-between gap-3 ${
                    active
                      ? 'border-primary ring-1 ring-primary shadow-sm'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="bg-soft text-primary text-xs font-bold px-2.5 py-0.5 rounded-full">
                        Meja {order.nomor_meja}
                      </span>
                      <span className="text-sm font-bold text-ink-primary">
                        {order.nomor_pesanan}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-ink-secondary">
                        Dapur: {order.status_pesanan}
                      </span>
                    </div>
                    <p className="text-xs text-ink-secondary">
                      {formatTanggalWaktu(order.tanggal_pesanan)} • {order.rincian?.length || 0} item
                    </p>
                  </div>

                  <div className="text-right space-y-1 shrink-0">
                    <p className="text-base font-bold text-accent">
                      {formatRupiah(order.total_tagihan)}
                    </p>
                    {isLunas ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/kasir/nota/${order.id_transaksi}`);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        Lihat Nota
                      </button>
                    ) : (
                      <span className="text-[11px] font-semibold text-amber-700">
                        Belum Bayar
                      </span>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </section>

        {/* Panel Proses Pembayaran */}
        <section className="lg:col-span-5">
          <div className="bg-surface border border-slate-200 rounded-2xl p-5 sticky top-24 space-y-4">
            {!selectedOrder ? (
              <div className="py-10 text-center text-sm text-ink-secondary">
                Pilih salah satu pesanan di sebelah kiri untuk melihat rincian dan memproses pembayaran.
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <p className="text-xs text-ink-secondary">Rincian Tagihan</p>
                    <h2 className="text-base font-bold text-ink-primary">
                      {selectedOrder.nomor_pesanan} (Meja {selectedOrder.nomor_meja})
                    </h2>
                  </div>
                  <span className="text-xs font-semibold bg-soft text-primary px-2.5 py-1 rounded-full">
                    {selectedOrder.status_pesanan}
                  </span>
                </div>

                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {(selectedOrder.rincian || []).map((item) => (
                    <div
                      key={item.id_detail}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-ink-primary">
                        {item.jumlah}× {item.nama_menu}
                      </span>
                      <span className="font-semibold text-ink-primary">
                        {formatRupiah(item.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-sm font-bold text-ink-primary">Total Tagihan</span>
                  <span className="text-xl font-bold text-accent">
                    {formatRupiah(totalTagihan)}
                  </span>
                </div>

                {selectedOrder.status_pembayaran === 'Lunas' ? (
                  <div className="space-y-3 pt-2">
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-primary text-xs font-semibold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      Pesanan ini sudah dilunasi ({selectedOrder.metode_pembayaran}).
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/kasir/nota/${selectedOrder.id_transaksi}`)}
                      className="w-full min-h-[46px] bg-primary hover:bg-primary-hover text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition"
                    >
                      <Receipt className="w-4 h-4" />
                      Tampilkan / Cetak Nota
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleProsesPembayaran} className="space-y-4 pt-2">
                    {selectedOrder.status_pesanan !== 'SELESAI' && (
                      <div
                        role="alert"
                        className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium flex items-start gap-2"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          Pesanan masih berstatus {selectedOrder.status_pesanan}. Pembayaran hanya dapat diproses setelah dapur menandai pesanan SELESAI.
                        </span>
                      </div>
                    )}

                    <div>
                      <span className="block text-xs font-semibold text-ink-primary mb-2">
                        Metode Pembayaran
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {METODE_OPTIONS.map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => {
                              setMetode(m);
                              if (m !== 'Tunai') {
                                setJumlahBayar(String(Math.round(totalTagihan)));
                              }
                            }}
                            className={`min-h-[42px] rounded-xl text-xs font-semibold border transition ${
                              metode === m
                                ? 'bg-primary text-white border-primary'
                                : 'bg-surface text-ink-primary border-slate-200 hover:bg-soft'
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="jumlah-bayar"
                        className="block text-xs font-semibold text-ink-primary mb-1.5"
                      >
                        Jumlah Bayar (Rp)
                      </label>
                      <input
                        id="jumlah-bayar"
                        type="number"
                        min={0}
                        step="500"
                        value={jumlahBayar}
                        onChange={(e) => setJumlahBayar(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-semibold text-ink-primary focus:border-primary"
                      />
                      <div className="flex gap-1.5 mt-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setJumlahBayar(String(Math.round(totalTagihan)))}
                          className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-soft text-primary hover:bg-slate-200"
                        >
                          Uang Pas
                        </button>
                        {[50000, 100000].map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setJumlahBayar(String(val))}
                            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-soft text-ink-primary hover:bg-slate-200"
                          >
                            {formatRupiah(val)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-soft flex items-center justify-between">
                      <span className="text-xs font-semibold text-ink-secondary">Kembalian</span>
                      <span
                        className={`text-base font-bold ${
                          kembalian < 0 ? 'text-red-600' : 'text-primary'
                        }`}
                      >
                        {kembalian < 0
                          ? `Kurang ${formatRupiah(Math.abs(kembalian))}`
                          : formatRupiah(kembalian)}
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || selectedOrder.status_pesanan !== 'SELESAI'}
                      className="w-full min-h-[48px] bg-primary hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition shadow-sm"
                    >
                      {submitting ? 'Memproses Pembayaran...' : 'Proses Pembayaran & Terbitkan Nota'}
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </section>
      </div>
    </StaffLayout>
  );
}
