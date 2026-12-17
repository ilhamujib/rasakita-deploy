/**
 * Mengekstrak kode QR meja RasaKita dari teks mentah maupun URL lengkap.
 * Mendukung:
 * - Teks langsung: "RASAKITA-MEJA-08"
 * - URL dengan query: "https://rasakita.app/menu?qr=RASAKITA-MEJA-08"
 * - URL dengan path: "https://rasakita.app/meja/RASAKITA-MEJA-08"
 * Jika tidak cocok pola standar, mengembalikan teks hasil trim agar tetap
 * divalidasi oleh backend dan menghasilkan galat "QR Code meja tidak valid".
 */
export function extractQrCodeFromPayload(rawText) {
  const cleaned = String(rawText || '').trim();
  if (!cleaned) return '';

  // 1. Cocokkan langsung pola RASAKITA-MEJA-<kode> (angka 1+ digit maupun alfanumerik seperti VIP1)
  const directMatch = cleaned.match(/RASAKITA-MEJA-([A-Z0-9]+)/i);
  if (directMatch) {
    const suffix = directMatch[1].toUpperCase();
    const normalized = /^\d+$/.test(suffix) ? suffix.padStart(2, '0') : suffix;
    return `RASAKITA-MEJA-${normalized}`;
  }

  // 2. Coba parse sebagai URL (query ?qr=... atau segmen /meja/...)
  try {
    const url = new URL(cleaned);
    const qrParam = url.searchParams.get('qr') || url.searchParams.get('code');
    if (qrParam && qrParam.trim()) {
      return qrParam.trim().toUpperCase();
    }
    const pathSegments = url.pathname.split('/').filter(Boolean);
    const mejaIdx = pathSegments.findIndex((s) => s.toLowerCase() === 'meja');
    if (mejaIdx >= 0 && pathSegments[mejaIdx + 1]) {
      return decodeURIComponent(pathSegments[mejaIdx + 1]).trim().toUpperCase();
    }
  } catch (_) {
    // Bukan URL penuh, lanjutkan
  }

  return cleaned;
}

export const DEFAULT_TABLES = [
  { id_meja: 1, nomor_meja: '01', qr_code: 'RASAKITA-MEJA-01', status_meja: 'Tersedia' },
  { id_meja: 2, nomor_meja: '02', qr_code: 'RASAKITA-MEJA-02', status_meja: 'Tersedia' },
  { id_meja: 3, nomor_meja: '03', qr_code: 'RASAKITA-MEJA-03', status_meja: 'Tersedia' },
  { id_meja: 4, nomor_meja: '04', qr_code: 'RASAKITA-MEJA-04', status_meja: 'Tersedia' },
  { id_meja: 5, nomor_meja: '05', qr_code: 'RASAKITA-MEJA-05', status_meja: 'Tersedia' },
  { id_meja: 6, nomor_meja: '06', qr_code: 'RASAKITA-MEJA-06', status_meja: 'Tersedia' },
  { id_meja: 7, nomor_meja: '07', qr_code: 'RASAKITA-MEJA-07', status_meja: 'Tersedia' },
  { id_meja: 8, nomor_meja: '08', qr_code: 'RASAKITA-MEJA-08', status_meja: 'Tersedia' }
];
