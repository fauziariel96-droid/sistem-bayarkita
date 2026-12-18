# BayarKita — Aplikasi Web Pembayaran Tagihan Multi-Layanan & Pengisian Pulsa

Project **UAS Mata Kuliah Pemrograman Web II** (Frontend Only, Desktop-first untuk NIM ganjil).

> **Catatan Penting:** Seluruh data tagihan, mahasiswa, saldo, pembayaran, dan struk pada aplikasi **BayarKita** bersifat **simulasi**. Tidak ada backend, API pembayaran sungguhan, maupun database server. Seluruh data disimpan secara lokal di browser menggunakan `LocalStorage`.

## Teknologi yang Digunakan
- **HTML5** (Semantik & SPA layout tanpa reload)
- **CSS3** (CSS Variables, Flexbox, Grid, Light/Dark Mode, Responsif)
- **Vanilla JavaScript ES6+** (Tanpa framework backend)
- **LocalStorage** (Penyimpanan saldo, status tagihan, cicilan SPP, riwayat, & tema)
- **Font Awesome 6 CDN** & **Google Fonts (Inter)**

## Daftar Fitur Utama
1. **Dashboard Interaktif** — Saldo simulasi, total transaksi, jumlah tagihan belum dibayar, total pengeluaran, banner promo, quick access, grafik pengeluaran Canvas, dan transaksi terbaru.
2. **Bayar Tagihan Multi-Layanan** — Kategori **PLN** (5 data dummy), **PDAM** (3 data), **Internet** (3 data), dan **Seminar/Event** (3 data). Validasi input, loading animation, blokir pembayaran ganda untuk tagihan lunas.
3. **Biaya Kuliah / SPP** — Input & validasi NIM, 3 data mahasiswa dummy (6–8 cicilan per mahasiswa), checkbox multi-pilih cicilan, kalkulasi total otomatis.
4. **Isi Pulsa & Paket Data** — 6 provider (Telkomsel, XL, Indosat, Tri, Smartfren, Axis), auto-deteksi provider dari prefix nomor HP, validasi 10–13 digit dimulai `08`, preview pembelian.
5. **Sistem Pembayaran Simulasi** — **Virtual Account** (BCA, BNI, Mandiri, BRI), **QRIS** (QR simulasi + countdown 5 menit), dan **Teller/Kasir**. Dilengkapi konfirmasi, loading, nomor transaksi unik, bukti pembayaran, dan **Cetak Struk**.
6. **Riwayat Transaksi** — Pencarian, filter kategori, filter tanggal, detail transaksi, cetak ulang struk, dan hapus semua riwayat dengan konfirmasi.
7. **Fitur Tambahan** — Toast notification, modal konfirmasi, Dark Mode, profil pengguna simulasi (Top Up & Reset Demo).

## Struktur Folder
```text
BayarKita/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   ├── data.js
│   ├── storage.js
│   ├── payment.js
│   └── app.js
└── assets/
    └── images/
        └── logo.svg
```

## Cara Menjalankan Aplikasi
1. Ekstrak file `BayarKita_UAS_Pemrograman_Web_II.zip`.
2. Buka folder `BayarKita`.
3. Klik dua kali file `index.html` untuk membukanya langsung di browser (Chrome, Edge, Firefox).
4. Tidak memerlukan instalasi server tambahan (Node.js/PHP/MySQL).

## Data Akun / NIM & ID Demo untuk Pengujian
- **NIM Demo SPP:**
  - `231011403077` — Ariel Fauzi Purnomo *(default demo)*
  - `231011403088` — Budi Santoso
  - `231011403099` — Siti Rahmawati
- **PLN:** `PLN10001`, `PLN10002`, `PLN10003`, `PLN10004` (Lunas), `PLN10005`
- **PDAM:** `PDAM20001`, `PDAM20002`, `PDAM20003` (Lunas)
- **Internet:** `NET30001`, `NET30002`, `NET30003` (Lunas)
- **Seminar/Event:** `SEM40001`, `SEM40002`, `SEM40003` (Lunas)
- **Contoh Nomor HP Pulsa:** `081234567890` (Telkomsel), `087812345678` (XL), `085712345678` (Indosat)

## Screenshot Aplikasi
- **Tampilan Desktop:** *(Tambahkan screenshot `assets/images/desktop-preview.png` di sini)*
- **Tampilan Mobile:** *(Tambahkan screenshot `assets/images/mobile-preview.png` di sini)*
