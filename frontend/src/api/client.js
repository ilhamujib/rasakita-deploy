const RAW_API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000')
  .trim()
  .replace(/\/+$/, '');

const API_BASE = RAW_API_URL.endsWith('/api/v1') ? RAW_API_URL : `${RAW_API_URL}/api/v1`;
const API_TIMEOUT_MS = 65000;

export class ApiError extends Error {
  constructor(message, status, code, errors = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

export async function apiRequest(
  endpoint,
  { method = 'GET', body, token, timeoutMs = API_TIMEOUT_MS } = {}
) {
  const headers = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new ApiError(
        'Waktu koneksi ke server habis. Server mungkin sedang aktif kembali, silakan coba lagi.',
        408,
        'REQUEST_TIMEOUT'
      );
    }
    throw new ApiError(
      'Tidak dapat terhubung ke server. Periksa koneksi internet Anda dan coba lagi.',
      0,
      'NETWORK_ERROR'
    );
  } finally {
    clearTimeout(timeoutId);
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch (_) {
    payload = null;
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.message || 'Terjadi kesalahan saat menghubungi server.',
      response.status,
      payload?.code || 'API_ERROR',
      payload?.errors || []
    );
  }

  return payload;
}

export const api = {
  // Pelanggan (Publik)
  getAllMeja: () => apiRequest('/meja'),
  getMenuByQrCode: (qrCode) => apiRequest(`/meja/${encodeURIComponent(qrCode)}/menu`),
  initKeranjang: (idMeja, qrCode) =>
    apiRequest('/keranjang', {
      method: 'POST',
      body: { id_meja: idMeja, qr_code: qrCode }
    }),
  konfirmasiPesanan: (payload) =>
    apiRequest('/pesanan', {
      method: 'POST',
      body: payload
    }),
  getDetailPesanan: (nomorPesanan, { token, qrCode } = {}) => {
    const qs = qrCode ? `?qr_code=${encodeURIComponent(qrCode)}` : '';
    return apiRequest(`/pesanan/${encodeURIComponent(nomorPesanan)}${qs}`, { token });
  },

  // Autentikasi Staf (UC-14)
  login: (username, password) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: { username, password }
    }),

  // Kitchen & Pelayan (UC-07, UC-08)
  getAntreanDapur: (token, status = '') => {
    const qs = status ? `?status=${encodeURIComponent(status)}` : '';
    return apiRequest(`/dapur/antrean${qs}`, { token });
  },
  perbaruiStatusPesanan: (token, nomorPesanan, statusBaru) =>
    apiRequest(`/pesanan/${encodeURIComponent(nomorPesanan)}/status`, {
      method: 'PATCH',
      token,
      body: { status_baru: statusBaru }
    }),

  // Kasir (UC-11, UC-12)
  getAntreanPembayaran: (token) => apiRequest('/pembayaran/antrean', { token }),
  prosesPembayaran: (token, payload) =>
    apiRequest('/pembayaran', {
      method: 'POST',
      token,
      body: payload
    }),
  getNota: (token, idTransaksi) =>
    apiRequest(`/nota/${encodeURIComponent(idTransaksi)}`, { token }),

  // Pemilik Restoran & Admin (UC-13)
  getLaporanTransaksi: (token, { tanggal_mulai, tanggal_selesai } = {}) => {
    const params = new URLSearchParams();
    if (tanggal_mulai) params.set('tanggal_mulai', tanggal_mulai);
    if (tanggal_selesai) params.set('tanggal_selesai', tanggal_selesai);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return apiRequest(`/laporan/transaksi${qs}`, { token });
  },

  // Admin: Manajemen Menu & Kategori (UC-09, UC-10)
  getAllKategori: () => apiRequest('/kategori'),
  createKategori: (token, payload) =>
    apiRequest('/kategori', { method: 'POST', token, body: payload }),
  updateKategori: (token, idKategori, payload) =>
    apiRequest(`/kategori/${encodeURIComponent(idKategori)}`, {
      method: 'PUT',
      token,
      body: payload
    }),
  deleteKategori: (token, idKategori) =>
    apiRequest(`/kategori/${encodeURIComponent(idKategori)}`, {
      method: 'DELETE',
      token
    }),

  // Admin: Manajemen Meja & QR Code (FR-01)
  createMeja: (token, payload) =>
    apiRequest('/meja', { method: 'POST', token, body: payload }),
  updateMeja: (token, idMeja, payload) =>
    apiRequest(`/meja/${encodeURIComponent(idMeja)}`, {
      method: 'PUT',
      token,
      body: payload
    }),
  deleteMeja: (token, idMeja) =>
    apiRequest(`/meja/${encodeURIComponent(idMeja)}`, {
      method: 'DELETE',
      token
    }),

  getAllMenuAdmin: (token) => apiRequest('/menu', { token }),
  createMenu: (token, payload) =>
    apiRequest('/menu', { method: 'POST', token, body: payload }),
  updateMenu: (token, idMenu, payload) =>
    apiRequest(`/menu/${encodeURIComponent(idMenu)}`, {
      method: 'PUT',
      token,
      body: payload
    }),
  deleteMenu: (token, idMenu) =>
    apiRequest(`/menu/${encodeURIComponent(idMenu)}`, {
      method: 'DELETE',
      token
    })
};

export { API_BASE };
