import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, CheckCircle2, Clock, ChefHat, AlertCircle } from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatRupiah, formatTanggalWaktu } from '../../utils/format';
import StaffLayout from '../../components/StaffLayout';

export default function PembaruanStatusPage() {
  const { nomorPesanan } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [pesanan, setPesanan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadDetail = useCallback(async () => {
    try {
      const res = await api.getDetailPesanan(nomorPesanan, { token });
      setPesanan(res.data);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(err.message || 'Pesanan tidak ditemukan.');
    } finally {
      setLoading(false);
    }
  }, [nomorPesanan, token]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleUpdateStatus = async (statusBaru) => {
    setUpdating(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await api.perbaruiStatusPesanan(token, nomorPesanan, statusBaru);
      setSuccessMsg(res.message || `Status diperbarui menjadi ${statusBaru}.`);
      await loadDetail();
    } catch (err) {
      setErrorMsg(err.message || 'Transisi status pesanan tidak valid.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <StaffLayout
      title="Pembaruan Status Pesanan"
      subtitle="Transisi status bersifat searah sesuai STM-01: MENUNGGU → DIPROSES → SELESAI."
    >
      <div className="mb-4">
        <button
          type="button"
          onClick={() => navigate('/dapur')}
          className="inline-flex items-center gap-1 text-sm font-semibold text-ink-primary hover:text-primary"
        >
          <ChevronLeft className="w-4 h-4" />
          Kembali ke Pesanan Masuk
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

      {loading ? (
        <div className="h-64 bg-surface rounded-2xl border border-slate-200 animate-pulse" />
      ) : !pesanan ? (
        <div className="bg-surface rounded-2xl border border-slate-200 p-8 text-center">
          <p className="text-sm font-semibold text-ink-primary">Pesanan tidak ditemukan.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Kolom Kiri: Detail Pesanan */}
          <section className="lg:col-span-2 bg-surface border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <p className="text-xs text-ink-secondary">Nomor Pesanan</p>
                <h2 className="text-lg font-bold text-ink-primary">{pesanan.nomor_pesanan}</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="bg-soft text-primary text-xs font-bold px-3 py-1 rounded-full">
                  Meja {pesanan.nomor_meja}
                </span>
                <span className="bg-primary text-white text-xs font-bold px-3 py-1 rounded-full">
                  {pesanan.status_pesanan}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-ink-primary">Rincian Item</h3>
              <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl">
                {(pesanan.rincian || []).map((item) => (
                  <div
                    key={item.id_detail}
                    className="p-3.5 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-ink-primary">
                        {item.jumlah}× {item.nama_menu}
                      </p>
                      <p className="text-xs text-ink-secondary">
                        Harga satuan: {formatRupiah(item.harga)}
                      </p>
                      {item.catatan && (
                        <p className="text-xs text-amber-800 bg-amber-50 px-2 py-0.5 rounded mt-1 inline-block">
                          Catatan: {item.catatan}
                        </p>
                      )}
                    </div>
                    <p className="text-sm font-bold text-ink-primary">
                      {formatRupiah(item.subtotal)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-sm font-bold text-ink-primary">Total Tagihan</span>
                <span className="text-lg font-bold text-accent">
                  {formatRupiah(pesanan.total_harga)}
                </span>
              </div>
            </div>
          </section>

          {/* Kolom Kanan: Kontrol Transisi Status & Stempel Waktu */}
          <section className="bg-surface border border-slate-200 rounded-2xl p-5 space-y-5">
            <h3 className="text-sm font-bold text-ink-primary">Kontrol Status (STM-01)</h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-soft flex items-center justify-between">
                <span className="text-ink-secondary flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Waktu Masuk
                </span>
                <span className="font-semibold text-ink-primary">
                  {formatTanggalWaktu(pesanan.waktu_masuk || pesanan.tanggal_pesanan)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-soft flex items-center justify-between">
                <span className="text-ink-secondary flex items-center gap-1.5">
                  <ChefHat className="w-3.5 h-3.5" /> Mulai Diproses
                </span>
                <span className="font-semibold text-ink-primary">
                  {formatTanggalWaktu(pesanan.waktu_mulai_diproses)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-soft flex items-center justify-between">
                <span className="text-ink-secondary flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Waktu Selesai
                </span>
                <span className="font-semibold text-ink-primary">
                  {formatTanggalWaktu(pesanan.waktu_selesai)}
                </span>
              </div>
            </div>

            <div className="pt-2 space-y-2.5">
              {pesanan.status_pesanan === 'MENUNGGU' && (
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => handleUpdateStatus('DIPROSES')}
                  className="w-full min-h-[48px] bg-primary hover:bg-primary-hover disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition shadow-sm"
                >
                  {updating ? 'Memproses...' : 'Mulai Proses (DIPROSES)'}
                </button>
              )}

              {pesanan.status_pesanan === 'DIPROSES' && (
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => handleUpdateStatus('SELESAI')}
                  className="w-full min-h-[48px] bg-primary hover:bg-primary-hover disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition shadow-sm"
                >
                  {updating ? 'Memproses...' : 'Tandai Selesai (SELESAI)'}
                </button>
              )}

              {pesanan.status_pesanan === 'SELESAI' && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-primary text-xs font-semibold text-center">
                  Pesanan berstatus SELESAI dan tidak dapat dikembalikan ke status sebelumnya. Silakan lanjutkan ke kasir untuk pembayaran.
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </StaffLayout>
  );
}
