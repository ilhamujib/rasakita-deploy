import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Printer, UtensilsCrossed, AlertCircle } from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatRupiah, formatTanggalWaktu } from '../../utils/format';
import StaffLayout from '../../components/StaffLayout';

export default function NotaPage() {
  const { idTransaksi } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [nota, setNota] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const sessionBayar = location.state?.jumlah_bayar;
  const sessionKembalian = location.state?.kembalian;

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.getNota(token, idTransaksi);
        if (!active) return;
        setNota(res.data);
      } catch (err) {
        if (!active) return;
        setErrorMsg(err.message || 'Data nota tidak ditemukan.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [token, idTransaksi]);

  return (
    <StaffLayout
      title="Nota Pembayaran"
      subtitle="Nota pembayaran resmi yang dapat ditampilkan di layar atau dicetak (WF-09)."
    >
      <div className="no-print max-w-md mx-auto mb-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/kasir')}
          className="inline-flex items-center gap-1 text-sm font-semibold text-ink-primary hover:text-primary"
        >
          <ChevronLeft className="w-4 h-4" />
          Kembali ke Kasir
        </button>

        {nota && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-xl shadow-sm transition"
          >
            <Printer className="w-4 h-4" />
            Cetak Nota
          </button>
        )}
      </div>

      {loading ? (
        <div className="max-w-md mx-auto h-96 bg-surface rounded-2xl border border-slate-200 animate-pulse" />
      ) : errorMsg || !nota ? (
        <div className="max-w-md mx-auto bg-surface border border-slate-200 rounded-2xl p-6 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
          <p className="text-sm font-semibold text-ink-primary">
            {errorMsg || 'Data nota tidak ditemukan.'}
          </p>
        </div>
      ) : (
        <div className="max-w-md mx-auto bg-surface border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
          {/* Header Nota */}
          <div className="text-center pb-4 border-b border-dashed border-slate-300 space-y-1">
            <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center mx-auto mb-2">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-ink-primary">RasaKita</h2>
            <p className="text-xs text-ink-secondary">
              Sistem Pemesanan Restoran Berbasis QR Code
            </p>
            <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-primary text-[11px] font-bold">
              {nota.status_pembayaran?.toUpperCase() || 'LUNAS'}
            </span>
          </div>

          {/* Metadata Transaksi */}
          <div className="space-y-1.5 text-xs pb-4 border-b border-dashed border-slate-300">
            <div className="flex justify-between">
              <span className="text-ink-secondary">No. Nota</span>
              <span className="font-semibold text-ink-primary">
                NTA-{String(nota.id_nota).padStart(5, '0')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">No. Pesanan</span>
              <span className="font-semibold text-ink-primary">{nota.nomor_pesanan}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">Meja</span>
              <span className="font-semibold text-ink-primary">Meja {nota.nomor_meja}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">Tanggal</span>
              <span className="font-semibold text-ink-primary">
                {formatTanggalWaktu(nota.tanggal_nota || nota.tanggal_transaksi)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">Metode Bayar</span>
              <span className="font-semibold text-ink-primary">{nota.metode_pembayaran}</span>
            </div>
          </div>

          {/* Rincian Item */}
          <div className="space-y-2.5 pb-4 border-b border-dashed border-slate-300">
            {(nota.rincian || []).map((item) => (
              <div key={item.id_detail} className="flex items-start justify-between text-sm">
                <div>
                  <p className="font-semibold text-ink-primary">{item.nama_menu}</p>
                  <p className="text-xs text-ink-secondary">
                    {item.jumlah} × {formatRupiah(item.harga)}
                  </p>
                </div>
                <span className="font-semibold text-ink-primary">
                  {formatRupiah(item.subtotal)}
                </span>
              </div>
            ))}
          </div>

          {/* Ringkasan Total */}
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between font-bold text-base">
              <span className="text-ink-primary">Total Pembayaran</span>
              <span className="text-ink-primary">{formatRupiah(nota.total_nota)}</span>
            </div>
            {sessionBayar !== undefined && (
              <>
                <div className="flex justify-between text-xs text-ink-secondary">
                  <span>Jumlah Bayar</span>
                  <span className="font-semibold text-ink-primary">
                    {formatRupiah(sessionBayar)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-ink-secondary">
                  <span>Kembalian</span>
                  <span className="font-semibold text-primary">
                    {formatRupiah(sessionKembalian || 0)}
                  </span>
                </div>
              </>
            )}
          </div>

          <p className="text-center text-xs text-ink-secondary pt-3 border-t border-slate-100">
            Terima kasih telah berkunjung ke RasaKita!
          </p>
        </div>
      )}
    </StaffLayout>
  );
}
