# Aturan Proyek: RasaKita (QR Code Restaurant Ordering)

## Identitas & Bahasa
- Gunakan Bahasa Indonesia untuk seluruh teks antarmuka (UI), tombol, label, dan pesan galat.
- Gunakan format mata uang Rupiah dengan titik ribuan tanpa spasi setelah simbol (contoh: Rp25.000).

## Panduan Gaya (WAJIB)
- Font: Inter.
- Warna Utama (brand, chip aktif, tombol primary, tombol +): #1B4332 (Hijau tua solid).
- Warna Aksen (khusus harga menu): #E07A5F (Oranye terakota).
- Warna Netral: #FFFFFF (kartu/header), #E7EBEA (latar halaman), #EDF2F0 (banner meja/tombol -).
- Warna Teks: #000000 (utama), #64748B (deskripsi/sekunder).
- Tata letak Pelanggan: Mobile-first, daftar menu grid 2 kolom, filter kategori berbentuk pill/kapsul.

## Aturan Bisnis & Aktor
- 6 Aktor: Pelanggan (tanpa login, via QR meja), Pelayan, Kitchen (Dapur), Kasir, Admin, Pemilik Restoran.
- Siklus status pesanan bersifat searah dan tidak boleh melompat: MENUNGGU -> DIPROSES -> SELESAI.
- Referensi penomoran layar mengacu pada Subbab 5.1 (WF-01 sampai WF-11).

## Batasan (JANGAN DIBUAT)
- Jangan tambahkan integrasi GoFood/GrabFood, payment gateway otomatis, fitur membership/poin, atau prediksi AI.
- Jangan buat halaman atau fitur di luar ruang lingkup SDD.
