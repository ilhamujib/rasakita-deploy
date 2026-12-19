import { BrowserRouter, Navigate, Route, Routes, useSearchParams } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/ProtectedRoute';
import DemoBanner from './components/DemoBanner';
import DemoQuickSwitcher from './components/DemoQuickSwitcher';
import ScanQrPage from './pages/customer/ScanQrPage';
import BerandaMenuPage from './pages/customer/BerandaMenuPage';
import DetailMenuPage from './pages/customer/DetailMenuPage';
import KeranjangPage from './pages/customer/KeranjangPage';
import KonfirmasiPesananPage from './pages/customer/KonfirmasiPesananPage';
import LoginPage from './pages/staff/LoginPage';
import PesananMasukPage from './pages/staff/PesananMasukPage';
import PembaruanStatusPage from './pages/staff/PembaruanStatusPage';
import PembayaranKasirPage from './pages/staff/PembayaranKasirPage';
import NotaPage from './pages/staff/NotaPage';
import ManajemenMenuPage from './pages/staff/ManajemenMenuPage';
import ManajemenMejaPage from './pages/staff/ManajemenMejaPage';
import LaporanTransaksiPage from './pages/staff/LaporanTransaksiPage';

/**
 * Mendukung tautan QR berbentuk /menu?qr=RASAKITA-MEJA-08 agar langsung masuk ke WF-01
 */
function MenuQueryRedirect() {
  const [params] = useSearchParams();
  const qr = params.get('qr');
  if (qr && qr.trim()) {
    return <Navigate to={`/meja/${encodeURIComponent(qr.trim())}`} replace />;
  }
  return <Navigate to="/" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <DemoBanner />
          <Routes>
            {/* Halaman Pembuka: Scan QR Code (UC-01) */}
            <Route path="/" element={<ScanQrPage />} />
            <Route path="/menu" element={<MenuQueryRedirect />} />

            {/* Alur Pelanggan (WF-01 s.d. WF-04) */}
            <Route path="/meja/:qrCode" element={<BerandaMenuPage />} />
            <Route path="/meja/:qrCode/menu/:idMenu" element={<DetailMenuPage />} />
            <Route path="/meja/:qrCode/keranjang" element={<KeranjangPage />} />
            <Route
              path="/meja/:qrCode/pesanan/:nomorPesanan"
              element={<KonfirmasiPesananPage />}
            />

            {/* Autentikasi Staf (WF-11) */}
            <Route path="/login" element={<LoginPage />} />

            {/* Operasional Kitchen & Pelayan (WF-05 & WF-06) */}
            <Route
              path="/dapur"
              element={
                <ProtectedRoute allowedRoles={['Kitchen', 'Pelayan']}>
                  <PesananMasukPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dapur/pesanan/:nomorPesanan"
              element={
                <ProtectedRoute allowedRoles={['Kitchen', 'Pelayan']}>
                  <PembaruanStatusPage />
                </ProtectedRoute>
              }
            />

            {/* Operasional Kasir (WF-08 & WF-09) */}
            <Route
              path="/kasir"
              element={
                <ProtectedRoute allowedRoles={['Kasir']}>
                  <PembayaranKasirPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/kasir/nota/:idTransaksi"
              element={
                <ProtectedRoute allowedRoles={['Kasir', 'Admin', 'Pemilik Restoran']}>
                  <NotaPage />
                </ProtectedRoute>
              }
            />

            {/* Manajemen Menu Admin (WF-07) */}
            <Route
              path="/admin/menu"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <ManajemenMenuPage />
                </ProtectedRoute>
              }
            />

            {/* Manajemen Meja & QR Code Admin (FR-01) */}
            <Route
              path="/admin/meja"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <ManajemenMejaPage />
                </ProtectedRoute>
              }
            />

            {/* Laporan Transaksi Pemilik & Admin (WF-10) */}
            <Route
              path="/laporan"
              element={
                <ProtectedRoute allowedRoles={['Pemilik Restoran', 'Admin']}>
                  <LaporanTransaksiPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          {/* Floating Demo Quick-Switcher untuk presentasi */}
          <DemoQuickSwitcher />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
