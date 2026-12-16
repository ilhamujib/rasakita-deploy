import { Navigate, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { getHomeRouteForRole, useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { isAuthenticated, pengguna } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(pengguna.role)) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center p-4">
        <div className="bg-surface border border-slate-200 rounded-2xl p-6 max-w-md w-full text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-bold text-ink-primary">
              Akses ditolak untuk peran ini.
            </h1>
            <p className="text-sm text-ink-secondary">
              Akun Anda saat ini masuk sebagai <strong>{pengguna.role}</strong>.
            </p>
          </div>
          <Link
            to={getHomeRouteForRole(pengguna.role)}
            className="inline-flex items-center justify-center w-full min-h-[44px] bg-primary hover:bg-primary-hover text-white text-sm font-semibold rounded-xl transition"
          >
            Kembali ke Halaman Utama Peran Anda
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
