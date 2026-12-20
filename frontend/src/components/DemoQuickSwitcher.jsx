import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { SlidersHorizontal, X, QrCode, Users, FlaskConical } from 'lucide-react';
import { getHomeRouteForRole, useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Kitchen', username: 'kitchen', password: 'kitchen123' },
  { label: 'Pelayan', username: 'pelayan', password: 'pelayan123' },
  { label: 'Kasir', username: 'kasir', password: 'kasir123' },
  { label: 'Admin', username: 'admin', password: 'admin123' },
  { label: 'Pemilik', username: 'pemilik', password: 'pemilik123' }
];

const MEJA_LIST = ['01', '02', '03', '04', '05', '06', '07', '08'];

export default function DemoQuickSwitcher() {
  const [open, setOpen] = useState(false);
  const [loadingRole, setLoadingRole] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const { pengguna, loginWithCredentials } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Posisi adaptif agar tidak menutupi tombol CTA sticky footer di layar mobile
  const isDetailOrCart = /^\/meja\/[^/]+\/(menu\/[^/]+|keranjang)\/?$/.test(pathname);
  const isMenuHome = /^\/meja\/[^/]+\/?$/.test(pathname);
  const positionClass = isDetailOrCart
    ? 'bottom-36 right-4 sm:bottom-6 sm:right-6'
    : isMenuHome
    ? 'bottom-24 right-4 sm:bottom-6 sm:right-6'
    : 'bottom-5 right-4 sm:bottom-6 sm:right-6';

  const handleSwitchStaff = async (acc) => {
    setLoadingRole(acc.label);
    setErrMsg('');
    try {
      const user = await loginWithCredentials(acc.username, acc.password);
      setOpen(false);
      navigate(getHomeRouteForRole(user.role));
    } catch (err) {
      setErrMsg(err.message || 'Gagal berpindah akun.');
    } finally {
      setLoadingRole('');
    }
  };

  const handleScanMeja = (nomor) => {
    setOpen(false);
    navigate(`/meja/RASAKITA-MEJA-${nomor}`);
  };

  return (
    <div className={`no-print fixed ${positionClass} z-50 flex flex-col items-end`}>
      {open && (
        <div className="mb-3 w-[min(20rem,calc(100vw-2rem))] max-h-[75vh] overflow-y-auto bg-surface border border-slate-200 rounded-2xl shadow-xl p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div>
              <p className="text-xs font-bold text-ink-primary">Mode Demo — Quick Switcher</p>
              <p className="text-[11px] text-ink-secondary">
                {pengguna ? `Aktif: ${pengguna.role}` : 'Mode Pelanggan (QR)'}
              </p>
            </div>
            <button
              type="button"
              aria-label="Tutup Mode Demo"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg text-ink-secondary hover:bg-soft"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 flex items-start gap-2 text-[11px] text-amber-950 leading-relaxed">
            <FlaskConical className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Aplikasi Demo Prototipe</strong> — Panel ini disediakan khusus untuk simulasi presentasi dan pengujian seluruh 6 peran RasaKita tanpa perlu keluar-masuk manual. Permintaan/login pertama mungkin memerlukan waktu ±30–60 detik karena <em>cold start</em> server backend (Render Free).
            </span>
          </div>

          {errMsg && (
            <p className="text-[11px] text-red-600 bg-red-50 px-2.5 py-1.5 rounded-lg">
              {errMsg}
            </p>
          )}

          {/* Simulasi Scan QR Pelanggan */}
          <div className="space-y-2">
            <p className="text-[11px] font-semibold text-ink-secondary flex items-center gap-1.5">
              <QrCode className="w-3.5 h-3.5 text-primary" />
              Simulasi Scan QR Pelanggan
            </p>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('/');
              }}
              className="w-full py-2 px-3 rounded-xl border border-primary/30 bg-soft hover:bg-slate-200 text-primary text-xs font-semibold transition"
            >
              Halaman Scan QR (UC-01)
            </button>
            <button
              type="button"
              onClick={() => handleScanMeja('08')}
              className="w-full py-2 px-3 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition"
            >
              Scan QR Meja 08 (Default)
            </button>
            <div className="grid grid-cols-4 gap-1.5">
              {MEJA_LIST.map((no) => (
                <button
                  key={no}
                  type="button"
                  onClick={() => handleScanMeja(no)}
                  className="py-1.5 rounded-lg bg-soft hover:bg-slate-200 text-[11px] font-semibold text-ink-primary"
                >
                  M-{no}
                </button>
              ))}
            </div>
          </div>

          {/* Beralih Akun Staf */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <p className="text-[11px] font-semibold text-ink-secondary flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-primary" />
              Login Cepat Akun Staf
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.username}
                  type="button"
                  disabled={loadingRole !== ''}
                  onClick={() => handleSwitchStaff(acc)}
                  className="py-2 px-2.5 rounded-xl border border-slate-200 bg-surface hover:bg-soft text-xs font-semibold text-ink-primary disabled:opacity-50 transition"
                >
                  {loadingRole === acc.label ? '...' : acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        aria-expanded={open}
        aria-label="Buka panel Mode Demo untuk berpindah meja atau akun staf"
        onClick={() => setOpen((prev) => !prev)}
        className="ml-auto min-h-[56px] px-5 py-3 rounded-2xl bg-ink-primary hover:bg-slate-900 border-2 border-amber-400 text-white shadow-xl flex items-center gap-3 transition"
        title="Buka Mode Demo Quick-Switcher"
      >
        <SlidersHorizontal className="w-5 h-5 text-amber-300 shrink-0" aria-hidden="true" />
        <span className="text-left">
          <span className="text-sm sm:text-base font-bold leading-tight block">Mode Demo</span>
          <span className="text-[11px] font-medium text-amber-200 leading-tight block">
            Ganti Meja / Akun Staf
          </span>
        </span>
      </button>
    </div>
  );
}
