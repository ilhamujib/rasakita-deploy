/**
 * Format mata uang Rupiah dengan pemisah ribuan titik tanpa spasi setelah simbol.
 * Contoh: 25000 -> "Rp25.000" (sesuai Bab 5.5 & rasakita.md)
 */
export function formatRupiah(nominal) {
  const angka = Math.round(Number(nominal) || 0);
  const formatted = Math.abs(angka)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return angka < 0 ? `-Rp${formatted}` : `Rp${formatted}`;
}

/**
 * Format tanggal & waktu dalam Bahasa Indonesia
 */
export function formatTanggalWaktu(dateInput) {
  if (!dateInput) return '-';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}
