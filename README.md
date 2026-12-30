<p align="center">
  <img src="./assets/logo/logo-nebulora-horizontal.jpg" alt="Nebulora — Portal Pengetahuan & Alam" width="460" />
</p>

<h1 align="center">Nebulora — Ruang Utama</h1>

<p align="center">
  <strong>Portal pengetahuan, ketenangan, dan alam Indonesia</strong> dengan sistem tema 4 waktu otomatis (Fajar, Siang, Senja, Malam), 100 kutipan terverifikasi, 105 gaya tipografi, cuaca langsung, jadwal salat, timer fokus, dan jurnal pribadi.
</p>

<p align="center">
  <img alt="Status" src="https://img.shields.io/badge/status-siap%20deploy-6EE7B7?style=flat-square&labelColor=0B1026" />
  <img alt="Kutipan" src="https://img.shields.io/badge/kutipan-100%20terverifikasi-F6B97E?style=flat-square&labelColor=0B1026" />
  <img alt="Tipografi" src="https://img.shields.io/badge/tipografi-105%20gaya-FCD3A1?style=flat-square&labelColor=0B1026" />
  <img alt="Teknologi" src="https://img.shields.io/badge/stack-HTML%20%C2%B7%20CSS%20%C2%B7%20ES%20Modules-6EE7B7?style=flat-square&labelColor=0B1026" />
  <img alt="Privasi" src="https://img.shields.io/badge/data-100%25%20lokal%20(localStorage)-2C6E63?style=flat-square&labelColor=0B1026" />
</p>

---

## Fitur Utama

- **Tema 4 Fase Waktu Otomatis (`Fajar`, `Siang`, `Senja`, `Malam`)** — Transisi latar *dual-layer crossfade* responsif (desktop & mobile) beserta palet *glassmorphism* dan pendar tepi (*rim accent*) dinamis.
- **100 Kutipan Terverifikasi (`q001`–`q100`) & 105 Gaya Tipografi** — Kurasi kutipan tokoh dunia dan Nusantara dalam 6 kategori lengkap dengan sorotan `accentKeyword`, ornamen tipografi sesuai katalog `styleId 1–105`, tombol navigasi/acak/favorit/salin, serta modal **Perpustakaan Kutipan** untuk mencari dan memfilter.
- **Carousel 5 Portal & Atlas 2 Tingkat** — Mendukung klik panah, indikator titik, tombol panah keyboard, dan gestur *swipe* layar sentuh:
  1. `RUANG BELAJAR` — Peta 2 tingkat menuju Ilmu Alam, Kosmos, Sejarah, dan Filsafat.
  2. `PERPUSTAKAAN` — Pencarian & kurasi seluruh 100 kutipan serta daftar Favorit.
  3. `GALERI ALAM` — Pratinjau dan pemilihan langsung lanskap 4 waktu.
  4. `OBSERVATORIUM` — Siklus fase waktu, hitung mundur pergantian fase, **Jadwal Salat** harian (Aladhan/Kemenag), dan kalender tanggal khusus terdekat.
  5. `RUANG REFLEKSI` — Akses cepat ke Jurnal / Logbook harian.
- **Cuaca Langsung & Popover Detail** — Terintegrasi dengan Open-Meteo (tanpa API key) untuk 8 kota Indonesia atau GPS otomatis, lengkap dengan mode *offline fallback*, rentang suhu, kelembapan, kecepatan angin, dan efek partikel hujan otomatis saat cuaca hujan.
- **Panel Profil Lengkap** — Unggah foto avatar (otomatis dikompresi ke 256×256), sunting nama *inline*, kartu metrik (`Streak`, `Sesi`, `Waktu`), **grafik garis progres 7 hari (`Sen–Min`)**, dan **8 lencana pencapaian segienam**.
- **Timer Fokus Akurat (*Drift-free*)** — Berbasis *wall-clock* sehingga tetap presisi walau tab di latar belakang, dilengkapi preset (`15m`, `25m`, `45m`, `60m`, kustom), mode Istirahat, hitung mundur di judul tab, suara lonceng Web Audio, dan pencatatan otomatis ke grafik mingguan.
- **Jurnal / Logbook Aman** — Pilihan 5 suasana hati (*Tenang*, *Semangat*, *Fokus*, *Syukur*, *Lelah*), perenderan teks bebas XSS, hapus per catatan, dan ekspor `.txt`.
- **Mode Pemandangan (*Zen Mode*)** — Menyembunyikan seluruh antarmuka agar menyisakan pemandangan danau dan pegunungan secara penuh.
- **Pengingat Azan & Audio Suasana** — Audio suasana berbasis *Web Audio API* (*brown noise* lembut yang adaptif terhadap fase waktu dan hujan) serta pemutaran `./assets/audio/azan.mp3` otomatis maupun tes manual.
- **Partikel Alam & 19 Tanggal Khusus** — Efek `star`, `lantern` (28 Maret Ulang Tahun, Hari Guru, Halloween), `petal` (Kartini, Hari Ibu, Hari Batik, Pahlawan, Kasih Sayang), `firefly` (Hari Bumi, Hardiknas, Hari Tani), `sparkle` (Tahun Baru, Kemerdekaan RI, Pancasila, Sumpah Pemuda, Natal, HAM), dan `rain`.
- **Privasi Penuh & Cadangan Lokal** — Tanpa akun, tanpa pelacak, seluruh data tersimpan di `localStorage` dengan fitur **Ekspor/Impor JSON**.

---

## Struktur Repositori

```text
Nebulora/
├── index.html                  # Kerangka utama, native <dialog> & [popover] cuaca
├── styles.css                  # Sistem tema 4 waktu, glassmorphism, & 105 gaya tipografi
├── app.js                      # Logika utama (ES Module)
├── events.js                   # Kalender 19 tanggal khusus & helper jadwal terdekat
├── quotes.js                   # Batch 1: 100 kutipan terverifikasi (q001–q100)
├── typography.js               # Pemetaan lengkap styleId 1–105 ke font & ornamen
├── icons.js                    # Ikon vektor line-art SVG seragam (tanpa emoji)
├── manifest.webmanifest        # Metadata PWA siap pasang
├── .nojekyll                   # Konfigurasi sajian statis GitHub Pages
├── .gitignore                  # Pengabaian file sementara & sistem
├── assets/
│   ├── bg/                     # 8 gambar latar (fajar/siang/senja/malam × desktop/mobile)
│   ├── logo/                   # logo-nebulora-mark.png, logo-nebulora-horizontal.jpg & logo-nebulora-icon.png
│   ├── badges/                 # 50 lencana segienam asli (badge-01.png s.d. badge-50.png)
│   └── audio/                  # azan.mp3
└── docs/
    ├── WIREFRAME_PORTAL_FINAL.md      # Peta tata letak resmi desktop & mobile
    ├── SPESIFIKASI_PANEL_PROFIL.md    # Spesifikasi identitas, grafik, & lencana profil
    ├── KATALOG_105_GAYA_TIPOGRAFI.md  # Katalog lengkap 105 gaya tipografi kutipan
    └── QUOTES_BATCH_1_MATRIX.md       # Matriks distribusi & sumber 100 kutipan Batch 1
```

---

## Referensi Teknik CSS & Ikon (GitHub)

- [`lucide-icons/lucide`](https://github.com/lucide-icons/lucide) — acuan proporsi ikon vektor garis tipis (*stroke* 1.7–1.75).
- [`kevinbism/liquid-glass-effect`](https://github.com/kevinbism/liquid-glass-effect) — teknik *multi-layer glassmorphism* dengan `inset` highlight & `backdrop-filter`.
- [`Universal-Coding-Experiments/pulse-ring-2.0`](https://github.com/Universal-Coding-Experiments/pulse-ring-2.0) & [`mihaiapostol14/pulse-icon-effect`](https://github.com/mihaiapostol14/pulse-icon-effect) — inspirasi gelombang *pulse/ripple* berlapis pada tombol portal dan ikon orb.
- [`barawalojas/Aurora-Animation`](https://github.com/barawalojas/Aurora-Animation) — teknik atmosfer aurora & cahaya halus berbasis GPU CSS.

---

## Menjalankan secara Lokal

Karena `app.js` menggunakan **ES Modules** (`type="module"`), jalankan melalui server HTTP lokal (bukan klik dua kali `file://`):

```bash
# Menggunakan Python 3
python3 -m http.server 8080

# Atau menggunakan Node.js
npx serve .
```

Lalu buka `http://localhost:8080` di browser.

---

## Deploy ke GitHub Pages

1. Buka **Settings → Pages** pada repositori ini.
2. Pada bagian **Build and deployment**, pilih **Source: Deploy from a branch**.
3. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
4. File `.nojekyll` sudah tersedia agar seluruh aset statis disajikan apa adanya.

---

## Palet Tema 4 Waktu

| Fase | Rentang Waktu | Karakter Kaca (*Glassmorphism*) | Rim Accent |
| :--- | :--- | :--- | :--- |
| **Fajar** | `04:00 – 07:00` | Kaca ungu-emas hangat | `#F6B97E` |
| **Siang** | `07:00 – 16:00` | Kaca kabut putih jernih | `#2C6E63` |
| **Senja** | `16:00 – 19:00` | Kaca nila-koral hangat | `#FCD3A1` |
| **Malam** | `19:00 – 04:00` | Kaca biru kosmik gelap | `#6EE7B7` |

---

## Catatan Sumber Kutipan

- `q017` (*Galileo Galilei*) — atribusi populer tanpa rujukan naskah primer langsung.
- `q068` (*Stephen Hawking*) — berasal dari dialog film biografi *The Theory of Everything* (2014).
- Matriks lengkap dan rujukan sumber tersedia di [`docs/QUOTES_BATCH_1_MATRIX.md`](./docs/QUOTES_BATCH_1_MATRIX.md).

---

## Rencana Pengembangan

- [ ] Kurasi Kutipan Batch 2 (`q101`–`q200`) mencakup sastra klasik Nusantara dan filsuf tambahan.
- [ ] Modul interaktif dalam sub-ruang **Ilmu Alam**, **Kosmos**, **Sejarah**, dan **Filsafat**.
- [ ] Ekspansi sistem pencapaian menuju seri lengkap 50 lencana segienam.
- [ ] Service worker untuk dukungan *offline* penuh (PWA).
