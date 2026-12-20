import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UtensilsCrossed, Lock, User, AlertCircle, Info } from 'lucide-react';
import { getHomeRouteForRole, useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { loginWithCredentials } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username.trim() || !password) {
      setErrorMsg('Username dan kata sandi wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const pengguna = await loginWithCredentials(username.trim(), password);
      navigate(getHomeRouteForRole(pengguna.role), { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Username atau kata sandi salah.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-page flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-surface border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center mx-auto shadow-sm">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-ink-primary">Masuk Staf RasaKita</h1>
          <p className="text-sm text-ink-secondary">
            Silakan masuk menggunakan akun operasional Anda (Admin, Kasir, Kitchen, Pelayan, atau Pemilik Restoran).
          </p>
        </div>

        <div
          role="note"
          className="bg-amber-50 border border-amber-200 text-amber-950 rounded-xl p-3 flex items-start gap-2.5 text-xs leading-relaxed"
        >
          <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Aplikasi ini berjalan dalam <strong>Mode Demo</strong>. Anda dapat memasukkan kredensial akun demo atau menggunakan tombol <strong>Mode Demo</strong> di pojok kanan bawah untuk berpindah peran staf dengan cepat. Proses masuk pertama mungkin memerlukan waktu ±30–60 detik karena <em>cold start</em> server backend (Render Free).
          </span>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3.5 flex items-start gap-2.5 text-sm"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-username"
              className="block text-sm font-semibold text-ink-primary mb-1.5"
            >
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-ink-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username"
                className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-slate-300 text-sm text-ink-primary focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-semibold text-ink-primary mb-1.5"
            >
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-ink-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-slate-300 text-sm text-ink-primary focus:border-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] bg-primary hover:bg-primary-hover disabled:opacity-60 text-white font-semibold text-sm rounded-xl transition shadow-sm"
          >
            {loading ? 'Memverifikasi...' : 'Masuk'}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-center">
          <Link
            to="/"
            className="text-xs font-semibold text-primary hover:underline"
          >
            ← Kembali ke Halaman Scan QR Pelanggan
          </Link>
        </div>
      </div>
    </div>
  );
}
