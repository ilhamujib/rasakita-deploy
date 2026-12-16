import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import QRCode from 'qrcode';
import {
  Camera,
  CameraOff,
  Upload,
  QrCode,
  Grid2X2,
  Download,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Loader2,
  X
} from 'lucide-react';
import { api } from '../../api/client';
import { useCart } from '../../context/CartContext';
import { DEFAULT_TABLES, extractQrCodeFromPayload } from '../../utils/qrParser';
import { BrandHeader } from '../../components/BrandHeader';

const READER_ELEMENT_ID = 'rasakita-qr-reader';
const FILE_READER_ELEMENT_ID = 'rasakita-qr-file-reader';

export default function ScanQrPage() {
  const navigate = useNavigate();
  const { setTableContext } = useCart();

  const html5QrRef = useRef(null);
  const fileInputRef = useRef(null);
  const isProcessingRef = useRef(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [validating, setValidating] = useState(false);
  const [cameraNotice, setCameraNotice] = useState('');
  const [qrError, setQrError] = useState('');
  const [statusLabel, setStatusLabel] = useState('Kamera belum aktif');

  const [tables, setTables] = useState(DEFAULT_TABLES);
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [qrListModalOpen, setQrListModalOpen] = useState(false);
  const [qrImages, setQrImages] = useState({});

  // Muat daftar meja dari backend (fallback ke DEFAULT_TABLES jika offline)
  useEffect(() => {
    api
      .getAllMeja()
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setTables(res.data);
        }
      })
      .catch(() => {
        setTables(DEFAULT_TABLES);
      });
  }, []);

  // Generate gambar QR asli PNG untuk Meja 01-08 saat modal Daftar QR dibuka
  useEffect(() => {
    if (!qrListModalOpen) return;
    let active = true;
    (async () => {
      const generated = {};
      for (const meja of tables) {
        try {
          generated[meja.qr_code] = await QRCode.toDataURL(meja.qr_code, {
            width: 320,
            margin: 2,
            color: {
              dark: '#1B4332',
              light: '#FFFFFF'
            }
          });
        } catch (_) {
          // Abaikan
        }
      }
      if (active) setQrImages(generated);
    })();
    return () => {
      active = false;
    };
  }, [qrListModalOpen, tables]);

  const stopCamera = useCallback(async () => {
    const instance = html5QrRef.current;
    if (!instance) {
      setCameraActive(false);
      return;
    }
    try {
      if (instance.isScanning) {
        await instance.stop();
      }
      await instance.clear();
    } catch (_) {
      // Abaikan galat cleanup
    } finally {
      html5QrRef.current = null;
      setCameraActive(false);
      setStatusLabel('Kamera berhenti');
    }
  }, []);

  // Pastikan kamera berhenti saat meninggalkan halaman
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const validateAndEnterTable = useCallback(
    async (rawDecodedText) => {
      if (isProcessingRef.current) return;
      isProcessingRef.current = true;
      setQrError('');
      setCameraNotice('');
      setValidating(true);
      setStatusLabel('Memvalidasi QR Code meja...');

      await stopCamera();

      const parsedCode = extractQrCodeFromPayload(rawDecodedText);
      if (!parsedCode) {
        setQrError('QR Code meja tidak valid');
        setStatusLabel('QR Code tidak dikenali');
        setValidating(false);
        isProcessingRef.current = false;
        return;
      }

      try {
        const res = await api.getMenuByQrCode(parsedCode);
        const meja = res.data.meja;
        setTableContext(meja, meja.qr_code);
        setStatusLabel(`Meja ${meja.nomor_meja} terdeteksi`);
        navigate(`/meja/${encodeURIComponent(meja.qr_code)}`, { replace: false });
      } catch (_) {
        setQrError('QR Code meja tidak valid');
        setStatusLabel('QR Code meja tidak valid');
      } finally {
        setValidating(false);
        isProcessingRef.current = false;
      }
    },
    [navigate, setTableContext, stopCamera]
  );

  const startCamera = async () => {
    setQrError('');
    setCameraNotice('');
    setCameraBusy(true);
    setStatusLabel('Menyiapkan kamera...');

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('NO_CAMERA_SUPPORT');
      }

      await stopCamera();
      const scanner = new Html5Qrcode(READER_ELEMENT_ID, { verbose: false });
      html5QrRef.current = scanner;

      const scanConfig = {
        fps: 10,
        qrbox: (viewfinderWidth, viewfinderHeight) => {
          const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
          const boxSize = Math.max(150, Math.min(240, Math.floor(minEdge * 0.72)));
          return { width: boxSize, height: boxSize };
        }
      };

      const onSuccess = (decodedText) => {
        validateAndEnterTable(decodedText);
      };
      const onFrameError = () => {
        // Abaikan frame yang belum mendeteksi QR
      };

      // Prioritaskan kamera belakang; jika gagal (mis. webcam laptop), pilih kamera tersedia
      try {
        await scanner.start({ facingMode: 'environment' }, scanConfig, onSuccess, onFrameError);
      } catch (envErr) {
        const errText = String(envErr?.message || envErr || '');
        if (errText.includes('NotAllowedError') || errText.toLowerCase().includes('permission')) {
          throw envErr;
        }
        const cameras = await Html5Qrcode.getCameras();
        if (!cameras || cameras.length === 0) {
          throw new Error('NotFoundError');
        }
        const backCam = cameras.find((c) =>
          /back|rear|environment/i.test(c.label || '')
        );
        const chosenId = (backCam || cameras[0]).id;
        await scanner.start(chosenId, scanConfig, onSuccess, onFrameError);
      }

      setCameraActive(true);
      setStatusLabel('Memindai QR Code... Arahkan ke QR meja');
    } catch (err) {
      const msg = String(err?.message || err || '');
      if (msg.includes('NotAllowedError') || msg.toLowerCase().includes('permission')) {
        setCameraNotice(
          'Izin kamera ditolak oleh browser. Aktifkan izin kamera pada pengaturan browser, atau gunakan tombol "Unggah Gambar QR" / "Pilih Meja Manual".'
        );
      } else if (
        msg.includes('NotFoundError') ||
        msg.includes('NO_CAMERA_SUPPORT') ||
        msg.toLowerCase().includes('no camera')
      ) {
        setCameraNotice(
          'Kamera tidak terdeteksi pada perangkat ini. Silakan gunakan tombol "Unggah Gambar QR" atau "Pilih Meja Manual".'
        );
      } else {
        setCameraNotice(
          'Kamera belum dapat diakses saat ini. Silakan coba lagi, unggah gambar QR, atau pilih meja secara manual.'
        );
      }
      setStatusLabel('Kamera tidak tersedia');
      await stopCamera();
    } finally {
      setCameraBusy(false);
    }
  };

  const handleToggleCamera = () => {
    if (cameraActive) {
      stopCamera();
    } else {
      startCamera();
    }
  };

  const handleUploadFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setQrError('');
    setCameraNotice('');
    setValidating(true);
    setStatusLabel('Membaca gambar QR Code...');
    await stopCamera();

    const fileScanner = new Html5Qrcode(FILE_READER_ELEMENT_ID);
    try {
      const decodedText = await fileScanner.scanFile(file, false);
      await fileScanner.clear();
      setValidating(false);
      await validateAndEnterTable(decodedText);
    } catch (_) {
      try {
        await fileScanner.clear();
      } catch (__) {
        // Abaikan
      }
      setQrError('QR Code meja tidak valid');
      setStatusLabel('Gambar QR tidak dapat dibaca');
      setValidating(false);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleResetScan = () => {
    setQrError('');
    setCameraNotice('');
    setStatusLabel('Kamera belum aktif');
    startCamera();
  };

  const handleSelectManualTable = (meja) => {
    setManualModalOpen(false);
    validateAndEnterTable(meja.qr_code);
  };

  const handleDownloadQrPng = (meja) => {
    const dataUrl = qrImages[meja.qr_code];
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${meja.qr_code}.png`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-page flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-surface flex flex-col shadow-sm">
        <BrandHeader />

        <main className="flex-1 px-4 pt-5 pb-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            {/* Banner Status Panduan */}
            <div className="bg-soft rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {validating ? (
                  <Loader2 className="w-4 h-4 text-primary animate-spin shrink-0" />
                ) : qrError ? (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                ) : cameraActive ? (
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                ) : (
                  <QrCode className="w-4 h-4 text-primary shrink-0" />
                )}
                <span className="text-xs font-semibold text-ink-primary truncate">
                  {statusLabel}
                </span>
              </div>
              <span className="text-[11px] font-medium text-ink-secondary shrink-0">
                Pindai QR
              </span>
            </div>

            {/* Judul Sapaan */}
            <section className="space-y-1">
              <h1 className="text-2xl font-bold text-ink-primary tracking-tight">
                Pindai QR Code Meja
              </h1>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Arahkan kamera ke QR Code di meja Anda untuk membuka daftar menu dan memesan langsung.
              </p>
            </section>

            {/* Area Pemindai Kamera (wadah selalu memiliki dimensi nyata agar video tidak gelap/0x0) */}
            <section
              aria-label="Area pemindai QR Code"
              className={`relative rounded-2xl overflow-hidden border-2 transition min-h-[260px] ${
                cameraActive
                  ? 'border-primary bg-black'
                  : 'border-dashed border-slate-300 bg-soft/70'
              }`}
            >
              <div
                id={READER_ELEMENT_ID}
                className="w-full min-h-[260px]"
              />
              {/* Container tersembunyi khusus scanFile */}
              <div id={FILE_READER_ELEMENT_ID} className="hidden" />

              {!cameraActive && (
                <div className="absolute inset-0 bg-soft/95 p-6 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="w-16 h-16 rounded-2xl bg-surface border border-primary/20 text-primary flex items-center justify-center shadow-sm">
                    {cameraBusy ? (
                      <Loader2 className="w-8 h-8 animate-spin" />
                    ) : (
                      <QrCode className="w-8 h-8" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-ink-primary">
                      {cameraBusy ? 'Mengaktifkan Kamera...' : 'Pemindai Kamera Siap Digunakan'}
                    </p>
                    <p className="text-xs text-ink-secondary max-w-[260px]">
                      Tekan tombol di bawah untuk mengaktifkan kamera belakang atau unggah foto QR meja.
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* Tombol Kamera & Unggah Gambar QR */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={cameraBusy || validating}
                onClick={handleToggleCamera}
                className={`min-h-[48px] px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition shadow-sm ${
                  cameraActive
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-primary hover:bg-primary-hover text-white'
                } disabled:opacity-60`}
              >
                {cameraActive ? (
                  <>
                    <CameraOff className="w-4 h-4" />
                    Hentikan Kamera
                  </>
                ) : (
                  <>
                    <Camera className="w-4 h-4" />
                    {cameraBusy ? 'Membuka...' : 'Mulai Pindai Kamera'}
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={validating}
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[48px] px-4 rounded-xl bg-soft hover:bg-slate-200 border border-slate-200 text-ink-primary text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60"
              >
                <Upload className="w-4 h-4 text-primary" />
                Unggah Gambar QR
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadFile}
                className="hidden"
                aria-label="Unggah file gambar QR Code"
              />
            </div>

            {/* Pesan Pemberitahuan Kamera (izin ditolak / tanpa kamera) */}
            {cameraNotice && (
              <div
                role="status"
                className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3.5 flex items-start gap-2.5 text-xs leading-relaxed"
              >
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>{cameraNotice}</span>
              </div>
            )}

            {/* Penanganan Galat QR Tidak Valid (Bab 7.2) */}
            {qrError && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-red-800">{qrError}</p>
                    <p className="text-xs text-red-700 mt-0.5">
                      Pastikan Anda memindai QR Code resmi meja RasaKita (contoh: RASAKITA-MEJA-08).
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleResetScan}
                    className="w-full min-h-[44px] bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Muat Ulang / Pindai Ulang
                  </button>
                  <button
                    type="button"
                    onClick={() => setManualModalOpen(true)}
                    className="w-full min-h-[44px] bg-surface border border-slate-300 hover:bg-soft text-ink-primary text-xs font-semibold rounded-xl transition"
                  >
                    Pilih Meja Manual (Demo / Dibantu Pelayan)
                  </button>
                </div>
              </div>
            )}

            {/* Tombol Fallback & Simulasi Demo (Meja 1-8) */}
            <section className="pt-3 border-t border-slate-100 space-y-2.5">
              <p className="text-xs font-semibold text-ink-secondary">
                Opsi Alternatif & Simulasi Presentasi
              </p>
              <button
                type="button"
                onClick={() => setManualModalOpen(true)}
                className="w-full min-h-[46px] px-4 rounded-xl bg-soft hover:bg-slate-200 border border-slate-200 text-ink-primary text-sm font-semibold flex items-center justify-center gap-2 transition"
              >
                <Grid2X2 className="w-4 h-4 text-primary" />
                Pilih Meja Manual (Demo / Dibantu Pelayan)
              </button>

              <button
                type="button"
                onClick={() => setQrListModalOpen(true)}
                className="w-full min-h-[46px] px-4 rounded-xl bg-surface hover:bg-soft border border-slate-300 text-ink-primary text-sm font-semibold flex items-center justify-center gap-2 transition"
              >
                <QrCode className="w-4 h-4 text-primary" />
                Lihat Daftar QR Meja 1–8
              </button>
            </section>
          </div>

          {/* Tautan Kecil Staf di Bagian Bawah */}
          <footer className="pt-4 border-t border-slate-100 text-center">
            <Link
              to="/login"
              className="inline-flex items-center justify-center min-h-[44px] px-3 text-xs font-semibold text-ink-secondary hover:text-primary transition"
            >
              Masuk sebagai Staf
            </Link>
          </footer>
        </main>
      </div>

      {/* Modal 1: Pilih Meja Manual (Meja 01-08) */}
      {manualModalOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-manual-title"
        >
          <div className="bg-surface rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h2 id="modal-manual-title" className="text-base font-bold text-ink-primary">
                  Pilih Meja Manual
                </h2>
                <p className="text-xs text-ink-secondary">
                  Pilih nomor meja untuk membuka halaman menu (WF-01).
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup modal pilih meja"
                onClick={() => setManualModalOpen(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-ink-secondary hover:bg-soft"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {tables.map((meja) => (
                <button
                  key={meja.qr_code}
                  type="button"
                  onClick={() => handleSelectManualTable(meja)}
                  className="min-h-[54px] p-3 rounded-xl bg-soft hover:bg-primary hover:text-white border border-slate-200 text-left transition group"
                >
                  <p className="text-sm font-bold text-ink-primary group-hover:text-white">
                    Meja {meja.nomor_meja}
                  </p>
                  <p className="text-[11px] text-ink-secondary group-hover:text-emerald-100">
                    {meja.qr_code}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Daftar QR Code Asli Meja 1-8 + Unduh PNG */}
      {qrListModalOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-qrlist-title"
        >
          <div className="bg-surface rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 id="modal-qrlist-title" className="text-base font-bold text-ink-primary">
                  Daftar QR Code Meja 1–8
                </h2>
                <p className="text-xs text-ink-secondary">
                  Unduh PNG untuk dicetak atau diuji coba menggunakan fitur Pindai / Unggah Gambar QR.
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup modal daftar QR"
                onClick={() => setQrListModalOpen(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-ink-secondary hover:bg-soft"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {tables.map((meja) => {
                const imgSrc = qrImages[meja.qr_code];
                return (
                  <div
                    key={meja.qr_code}
                    className="bg-soft/70 border border-slate-200 rounded-2xl p-3 flex flex-col items-center text-center space-y-2"
                  >
                    <div className="w-full aspect-square bg-surface rounded-xl p-2 border border-slate-200 flex items-center justify-center">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={`QR Code Meja ${meja.nomor_meja} (${meja.qr_code})`}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <Loader2 className="w-5 h-5 text-primary animate-spin" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-ink-primary">
                        Meja {meja.nomor_meja}
                      </p>
                      <p className="text-[10px] font-medium text-ink-secondary break-all">
                        {meja.qr_code}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!imgSrc}
                      onClick={() => handleDownloadQrPng(meja)}
                      className="w-full min-h-[44px] px-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Unduh PNG
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
