import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SlidersHorizontal, X, QrCode, Users } from 'lucide-react';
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
  if (!import.meta.env.DEV) return null;

  const [open, setOpen] = useState(false);
  const [loadingRole, setLoadingRole] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const { pengguna, loginWithCredentials } = useAuth();
  const navigate = useNavigate();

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
    <div className="no-print fixed bottom-4 right-4 z-50">
      {open && (
        <div className="mb-2 w-72 bg-surface border border-slate-200 rounded-2xl shadow-xl p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div>
              <p className="text-xs font-bold text-ink-primary">Demo Quick-Switcher</p>
              <p className="text-[11px] text-ink-secondary">
                {pengguna ? `Aktif: ${pengguna.role}` : 'Mode Pelanggan (QR)'}
              </p>
            </div>
            <button
              type="button"
              aria-label="Tutup Demo Quick-Switcher"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg text-ink-secondary hover:bg-soft"
            >
              <X className="w-4 h-4" />
            </button>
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
        onClick={() => setOpen((prev) => !prev)}
        className="ml-auto flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-ink-primary/90 hover:bg-ink-primary text-white text-xs font-semibold shadow-lg transition"
        title="Buka Demo Quick-Switcher"
      >
        <SlidersHorizontal className="w-3.5 h-3.5" />
        <span>Demo</span>
      </button>
    </div>
  );
}
