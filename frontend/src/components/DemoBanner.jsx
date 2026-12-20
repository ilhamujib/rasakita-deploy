import { FlaskConical } from 'lucide-react';

/**
 * Banner global non-sticky (no-print) untuk menegaskan bahwa aplikasi ini
 * adalah prototipe demo RasaKita (Kelompok Roda5 — ADPL).
 */
export default function DemoBanner() {
  return (
    <div
      role="note"
      aria-label="Pemberitahuan mode demo"
      className="no-print w-full bg-amber-50 border-b border-amber-300 text-amber-950 px-3 py-2"
    >
      <div className="max-w-6xl mx-auto flex items-center justify-center gap-2 flex-wrap text-center sm:text-left text-xs leading-snug">
        <span className="inline-flex items-center gap-1 bg-amber-700 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0">
          <FlaskConical className="w-3 h-3" aria-hidden="true" />
          Mode Demo
        </span>
        <span>
          Aplikasi ini adalah <strong>prototipe demo RasaKita</strong> (Kelompok Roda5 — ADPL) untuk simulasi &amp; pengujian. Gunakan tombol <strong>Mode Demo</strong> di pojok kanan bawah untuk berpindah meja atau akun staf. <strong>Catatan:</strong> permintaan awal dapat memakan waktu ±30–60 detik karena <em>cold start</em> backend (Render Free).
        </span>
      </div>
    </div>
  );
}
