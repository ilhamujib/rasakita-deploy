import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  UtensilsCrossed,
  ChefHat,
  CreditCard,
  ClipboardList,
  QrCode,
  BarChart3,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  {
    to: '/dapur',
    label: 'Pesanan Masuk',
    icon: ChefHat,
    roles: ['Kitchen', 'Pelayan']
  },
  {
    to: '/kasir',
    label: 'Pembayaran',
    icon: CreditCard,
    roles: ['Kasir']
  },
  {
    to: '/admin/menu',
    label: 'Manajemen Menu',
    icon: ClipboardList,
    roles: ['Admin']
  },
  {
    to: '/admin/meja',
    label: 'Manajemen Meja',
    icon: QrCode,
    roles: ['Admin']
  },
  {
    to: '/laporan',
    label: 'Laporan Transaksi',
    icon: BarChart3,
    roles: ['Pemilik Restoran', 'Admin']
  }
];

export default function StaffLayout({ title, subtitle, children }) {
  const { pengguna, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const visibleNav = NAV_ITEMS.filter(
    (item) => pengguna && item.roles.includes(pengguna.role)
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-page flex flex-col">
      <header className="no-print sticky top-0 z-20 bg-surface border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center shadow-sm">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-bold text-ink-primary block leading-tight">
                    RasaKita
                  </span>
                  <span className="no-print text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 leading-none">
                    Demo
                  </span>
                </div>
                <span className="text-[11px] text-ink-secondary block leading-tight">
                  Portal Operasional • Mode Demo
                </span>
              </div>
            </div>

            <nav className="flex items-center gap-1.5" aria-label="Navigasi staf">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                const active = location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition ${
                      active
                        ? 'bg-primary text-white'
                        : 'text-ink-secondary hover:bg-soft hover:text-ink-primary'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {pengguna && (
              <div className="bg-soft px-3 py-1.5 rounded-full text-xs font-semibold text-ink-primary">
                {pengguna.username} • <span className="text-primary">{pengguna.role}</span>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-surface hover:bg-red-50 hover:text-red-600 hover:border-red-200 text-xs font-semibold text-ink-secondary transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {(title || subtitle) && (
          <div className="no-print mb-5">
            {title && (
              <h1 className="text-xl sm:text-2xl font-bold text-ink-primary">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-sm text-ink-secondary mt-0.5">{subtitle}</p>
            )}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
