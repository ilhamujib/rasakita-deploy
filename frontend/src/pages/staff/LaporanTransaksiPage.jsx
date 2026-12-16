import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Receipt,
  Calendar,
  AlertCircle,
  BarChart3
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatRupiah, formatTanggalWaktu } from '../../utils/format';
import StaffLayout from '../../components/StaffLayout';

export default function LaporanTransaksiPage() {
  const { token } = useAuth();

  const [tanggalMulai, setTanggalMulai] = useState('');
  const [tanggalSelesai, setTanggalSelesai] = useState('');
  const [ringkasan, setRingkasan] = useState({
    total_pendapatan: 0,
    jumlah_transaksi: 0,
    rata_rata_transaksi: 0
  });
  const [transaksi, setTransaksi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadLaporan = useCallback(
    async (mulai = tanggalMulai, selesai = tanggalSelesai) => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await api.getLaporanTransaksi(token, {
          tanggal_mulai: mulai || undefined,
          tanggal_selesai: selesai || undefined
        });
        setRingkasan(
          res.data?.ringkasan || {
            total_pendapatan: 0,
            jumlah_transaksi: 0,
            rata_rata_transaksi: 0
          }
        );
        setTransaksi(res.data?.transaksi || []);
      } catch (err) {
        setErrorMsg(err.message || 'Gagal memuat laporan transaksi.');
      } finally {
        setLoading(false);
      }
    },
    [token, tanggalMulai, tanggalSelesai]
  );

  useEffect(() => {
    loadLaporan('', '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    loadLaporan(tanggalMulai, tanggalSelesai);
  };

  const handleReset = () => {
    setTanggalMulai('');
    setTanggalSelesai('');
    loadLaporan('', '');
  };

  return (
    <StaffLayout
      title="Laporan Transaksi"
      subtitle="Pantau ringkasan pendapatan dan riwayat transaksi lunas berdasarkan rentang tanggal (WF-10)."
    >
      {/* Filter Rentang Tanggal */}
      <form
        onSubmit={handleFilterSubmit}
        className="bg-surface border border-slate-200 rounded-2xl p-4 mb-5 flex flex-wrap items-end gap-3 shadow-sm"
      >
        <div>
          <label
            htmlFor="tgl-mulai"
            className="block text-xs font-semibold text-ink-secondary mb-1"
          >
            Tanggal Mulai
          </label>
          <input
            id="tgl-mulai"
            type="date"
            value={tanggalMulai}
            onChange={(e) => setTanggalMulai(e.target.value)}
            className="min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm text-ink-primary"
          />
        </div>
        <div>
          <label
            htmlFor="tgl-selesai"
            className="block text-xs font-semibold text-ink-secondary mb-1"
          >
            Tanggal Selesai
          </label>
          <input
            id="tgl-selesai"
            type="date"
            value={tanggalSelesai}
            onChange={(e) => setTanggalSelesai(e.target.value)}
            className="min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm text-ink-primary"
          />
        </div>
        <button
          type="submit"
          className="min-h-[42px] px-4 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-xl transition"
        >
          Terapkan Filter
        </button>
        {(tanggalMulai || tanggalSelesai) && (
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[42px] px-4 bg-soft hover:bg-slate-200 text-ink-primary text-xs font-semibold rounded-xl transition"
          >
            Reset
          </button>
        )}
      </form>

      {errorMsg && (
        <div
          role="alert"
          className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl p-3.5 flex items-center gap-2 text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Kartu Ringkasan */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-surface border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-ink-secondary">Total Pendapatan</span>
            <TrendingUp className="w-4 h-4 text-primary" />
          </div>
          <p className="text-2xl font-bold text-primary">
            {formatRupiah(ringkasan.total_pendapatan)}
          </p>
        </div>

        <div className="bg-surface border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-ink-secondary">Jumlah Transaksi Lunas</span>
            <Receipt className="w-4 h-4 text-primary" />
          </div>
          <p className="text-2xl font-bold text-ink-primary">
            {ringkasan.jumlah_transaksi}
          </p>
        </div>

        <div className="bg-surface border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-ink-secondary">Rata-rata per Transaksi</span>
            <BarChart3 className="w-4 h-4 text-accent" />
          </div>
          <p className="text-2xl font-bold text-accent">
            {formatRupiah(ringkasan.rata_rata_transaksi)}
          </p>
        </div>
      </div>

      {/* Tabel Riwayat Transaksi */}
      {loading ? (
        <div className="h-56 bg-surface rounded-2xl border border-slate-200 animate-pulse" />
      ) : transaksi.length === 0 ? (
        <div className="bg-surface border border-slate-200 rounded-2xl p-10 text-center space-y-2">
          <Calendar className="w-9 h-9 text-ink-secondary mx-auto opacity-60" />
          <h2 className="text-base font-bold text-ink-primary">
            Belum ada transaksi pada periode ini
          </h2>
          <p className="text-sm text-ink-secondary">
            Transaksi yang telah dilunasi oleh kasir akan otomatis muncul pada laporan ini.
          </p>
        </div>
      ) : (
        <div className="bg-surface border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-soft/70 border-b border-slate-200 text-xs font-semibold text-ink-secondary uppercase tracking-wider">
                  <th className="py-3.5 px-4">No. Nota</th>
                  <th className="py-3.5 px-4">No. Pesanan</th>
                  <th className="py-3.5 px-4">Meja</th>
                  <th className="py-3.5 px-4">Tanggal</th>
                  <th className="py-3.5 px-4">Metode</th>
                  <th className="py-3.5 px-4">Total</th>
                  <th className="py-3.5 px-4 text-right">Nota</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {transaksi.map((trx) => (
                  <tr key={trx.id_transaksi} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4 font-semibold text-ink-primary">
                      NTA-{String(trx.id_nota || trx.id_transaksi).padStart(5, '0')}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-ink-primary">
                      {trx.nomor_pesanan}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="bg-soft text-primary text-xs font-semibold px-2.5 py-0.5 rounded-full">
                        Meja {trx.nomor_meja}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-ink-secondary">
                      {formatTanggalWaktu(trx.tanggal_transaksi)}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-ink-primary">
                      {trx.metode_pembayaran}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-accent">
                      {formatRupiah(trx.total_pembayaran)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to={`/kasir/nota/${trx.id_transaksi}`}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Lihat Nota
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </StaffLayout>
  );
}
