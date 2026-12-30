<p align="center">
  <img src="./assets/logo/logo-nebulora-horizontal.jpg" alt="Nebulora — Portal Pengetahuan & Alam" width="460" />
</p>

<h1 align="center">Nebulora — Ruang Utama</h1>

<p align="center">
  <strong>Portal pengetahuan, ketenangan, dan alam Indonesia</strong> dengan sistem tema 4 waktu 100% otomatis (Fajar, Siang, Senja, Malam), 100 kutipan terverifikasi, 105 gaya tipografi, 5 lanskap audio prosedural offline, cuaca langsung, jadwal salat akurat per zona waktu, timer fokus, dan jurnal pribadi.
</p>

<p align="center">
  <a href="https://trimoy.github.io/Nebulora/"><img alt="Live" src="https://img.shields.io/badge/demo-GitHub%20Pages-6EE7B7?style=flat-square&labelColor=0B1026" /></a>
  <img alt="Kutipan" src="https://img.shields.io/badge/kutipan-100%20terverifikasi-F6B97E?style=flat-square&labelColor=0B1026" />
  <img alt="Tipografi" src="https://img.shields.io/badge/tipografi-105%20gaya-FCD3A1?style=flat-square&labelColor=0B1026" />
  <img alt="Teknologi" src="https://img.shields.io/badge/stack-HTML%20%C2%B7%20CSS%20%C2%B7%20ES%20Modules-6EE7B7?style=flat-square&labelColor=0B1026" />
  <img alt="PWA" src="https://img.shields.io/badge/offline-Service%20Worker%20%2B%20WebP-38BDF8?style=flat-square&labelColor=0B1026" />
  <img alt="Privasi" src="https://img.shields.io/badge/data-100%25%20lokal%20(localStorage)-2C6E63?style=flat-square&labelColor=0B1026" />
</p>

---

## Fitur Utama

- **Pemandangan Hidup Interaktif Hybrid (`sky.js`, `living-scene.js` & `animations.css`)** — Melapisi lukisan gunung-danau asli Google Drive (`.webp`) dengan **awan *wispy* berlapis parallax** (offscreen sprite bebas tepi terpotong), **siluet pohon cemara tepi organik** berayun lentur mengikuti hembusan angin, **riak & gelombang konsentris interaktif saat danau disentuh/diklik/diseret** lengkap dengan efek suara tetesan air halus (Web Audio, otomatis hening saat Nyepi), **pencahayaan Matahari & Bulan real-time** lengkap dengan **pita pantulan air bergradien**, **cakram Fase Bulan akurat offline** (Meeus Ch. 47/48 + *earthshine* adaptif & kilau Bima Sakti tipis saat Bulan Baru), **burung langit tinggi** (otomatis bersih saat malam/hujan), **kupu-kupu bersayap anggun** di tepi hutan, kunang-kunang (Malam/Senja), bintang jatuh, hujan miring dinamis + kilat jauh (Badai Petir), serta *splash* orbit logo (`body.is-ready`). Seluruh loop `requestAnimationFrame` *delta-time* otomatis berhenti saat tab tersembunyi atau efek dimatikan lewat sakelar **Animasi Alam**.
- **Tema 4 Fase Waktu 100% Otomatis (`Fajar`, `Siang`, `Senja`, `Malam`)** — Tanpa pengalih tema manual permanen (sesuai rancangan awal): latar **WebP ringan (~25–39 KB/berkas, hemat ~95% vs JPEG)** bertransisi *dual-layer crossfade* responsif pada `04:30`, `07:00`, `16:30`, dan `18:30`, lengkap dengan *preload* fase aktif & berikutnya, serta deteksi pergantian hari tengah malam (*midnight rollover*).
- **100 Kutipan Terverifikasi (`q001`–`q100`) & 105 Gaya Tipografi** — Kurasi kutipan tokoh dunia dan Nusantara dalam 6 kategori lengkap dengan sorotan `accentKeyword`, seluruh ornamen tipografi katalog `styleId 1–105`, tombol navigasi/acak/favorit/salin yang stabil tanpa bergeser saat *hover*, serta modal **Perpustakaan Kutipan** untuk mencari dan memfilter.
- **Carousel 5 Portal & Atlas 2 Tingkat** — Mendukung klik panah, indikator titik (`28×28` area tap nyaman), tombol panah keyboard, dan gestur *swipe* layar sentuh:
  1. `RUANG BELAJAR` — Peta 2 tingkat menuju Ilmu Alam, Kosmos, Sejarah, dan Filsafat lengkap dengan **bilah progres eksplorasi** tersimpan lokal.
  2. `PERPUSTAKAAN` — Pencarian & kurasi seluruh 100 kutipan serta daftar Favorit.
  3. `GALERI ALAM` — **Pratinjau visual sementara** (tidak disimpan permanen) untuk melihat suasana 4 waktu dengan tombol **Kembali ke Otomatis**.
  4. `OBSERVATORIUM` — Siklus fase waktu (ikon Fajar/Senja berbeda tegas), **fase bulan hari ini & iluminasi**, hitung mundur pergantian fase, **Jadwal Salat** harian akurat sesuai zona waktu kota (WIB/WITA, Aladhan/Kemenag), dan kalender tanggal khusus terdekat.
  5. `RUANG REFLEKSI` — Akses cepat ke Jurnal / Logbook harian.
- **5 Lanskap Audio Prosedural Offline (Web Audio API)** — Bebas hak cipta, 0 KB beban aset, dan mulus tanpa sambungan *loop*: `Otomatis`, `Hujan & Riak Air` (tirai *pink noise* + tetesan), `Angin Pinus` (*bandpass LFO*), `Jangkrik Malam` (derik jauh lembut), dan `Drone Kosmik` (harmoni lembut C3/G3/E4), plus bunyi percikan tetes air lembut saat danau disentuh.
- **Cuaca Langsung, Popover Detail, Fase Bulan & Efek Cuaca** — Terintegrasi dengan Open-Meteo (tanpa API key) untuk 8 kota Indonesia atau GPS otomatis (*offline fallback*), **baris fase bulan astronomis real-time** (SVG cakram + nama fase + estimasi Purnama/Bulan Baru), panah caret popover presisi di tengah `#weatherPill`, label ringkas `Otomatis (GPS)` di mobile, serta pemilih **Efek Cuaca** (`Live` / `Hujan` / `Kabut` / `Cerah`).
- **Panel Profil Lengkap** — Unggah foto avatar (256×256), sunting nama *inline*, kartu metrik (`Streak`, `Modul`, `Belajar`), **grafik garis progres 7 hari (`Sen–Min`)** berbasis filter SVG `userSpaceOnUse` (garis `0 m` tetap tampil tegas), serta **50 aset lencana segienam asli** dengan tampilan tunggal saat `Lihat 50` dibuka (tanpa duplikasi) dan *fallback* heksagon bila gambar gagal dimuat.
- **Timer Fokus Akurat (*Drift-free*)** — Berbasis *wall-clock*, preset aktif (`15m`, `45m`, `60m`, kustom), mode Istirahat, hitung mundur di judul tab, suara lonceng Web Audio, dan pencatatan otomatis ke grafik mingguan.
- **Jurnal / Logbook Aman** — Pilihan 4 suasana hati berlabel teks jelas & ikon berbeda (`Tenang`, `Semangat`, `Fokus`, `Lelah`), `aria-checked` radio aksesibel, perenderan teks bebas XSS, hapus per catatan, ekspor `.txt`, dan **toast notifikasi `popover="manual"`** responsif (di bawah bilah atas pada mobile) yang selalu tampil di atas `<dialog>`.
- **Mode Pemandangan (*Zen Mode*)** — Menyembunyikan seluruh antarmuka utama dan **tetap menyisakan pemandangan hidup + pill cuaca** (sesuai Wireframe Final) serta tombol *Tampilkan UI*.
- **Pengaturan Audio, Azan & Info Bertab** — *Slider* volume langsung (0–100%) untuk audio suasana, lonceng, dan **Azan** (lengkap dengan tombol **Stop** / **Hentikan**), notifikasi **Mode Hening Total Nyepi** yang membisukan **seluruh audio termasuk Azan & suara riak air**, serta **Informasi & Bantuan** bertab (*Tentang*, *Privasi*, *Kontak*).
- **Dukungan Offline PWA (`sw.js` & `manifest.webmanifest`)** — *Service Worker* ringan (network-first untuk shell HTML/CSS/JS, cache-first untuk gambar/audio statis) dan ikon aplikasi `icon-192.png` & `icon-512.png`.
- **Tanggal Khusus & Mode Hening Nyepi** — 22 tanggal tetap tahunan + 25 tanggal hari besar keagamaan/lunar resmi **SKB 3 Menteri 2026 & 2027**, termasuk penggabungan otomatis tanggal yang bertabrakan (contoh: `28 Maret 2027` menampilkan **Hari Raya Paskah & Ulang Tahun**) serta **Mode Hening Total** saat Nyepi (`2026-03-19`, `2027-03-08`).
- **Privasi Penuh & Cadangan Lokal** — Tanpa akun, tanpa pelacak, seluruh data tersimpan di `localStorage` dengan fitur **Ekspor/Impor JSON**.

---

## Struktur Repositori

```text
Nebulora/
├── index.html                  # Kerangka utama, splash screen, native <dialog> sticky header & [popover]
├── styles.css                  # Tema 4 waktu, glassmorphism, 105 gaya tipografi & polish responsif
├── animations.css              # Keyframe, splash, body.is-ready entrance, portal swirl, aurora & reduce-motion
├── app.js                      # Logika utama (ES Module, audio prosedural, SW, zona waktu, plink air)
├── sky.js                      # Astronomi lokal offline (fase bulan Meeus, lintasan matahari/bulan, SVG disc)
├── living-scene.js             # Mesin pemandangan hidup hybrid (awan wispy, cemara lentur, riak, satwa)
├── sw.js                       # Service Worker PWA untuk dukungan offline app shell
├── events.js                   # 22 tanggal tetap + 25 hari besar SKB 3 Menteri 2026–2027 (penggabungan tabrakan)
├── quotes.js                   # Batch 1: 100 kutipan terverifikasi (q001–q100)
├── typography.js               # Pemetaan lengkap styleId 1–105 ke font & ornamen
├── icons.js                    # Ikon vektor line-art SVG seragam (tanpa emoji)
├── manifest.webmanifest        # Metadata PWA siap pasang (icon-192 & icon-512)
├── .nojekyll                   # Konfigurasi sajian statis GitHub Pages
├── .gitignore                  # Pengabaian file sementara & sistem
├── assets/
│   ├── bg/                     # 8 gambar latar WebP ringan (~247 KB total, fajar/siang/senja/malam × desktop/mobile)
│   ├── logo/                   # logo-nebulora-mark.png, icon-192.png, icon-512.png, logo-nebulora-horizontal.jpg & logo-nebulora-icon.png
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

Karena `app.js` menggunakan **ES Modules** (`type="module"`) dan **Service Worker**, jalankan melalui server HTTP lokal:

```bash
# Menggunakan Python 3
python3 -m http.server 8080

# Atau menggunakan Node.js
npx serve .
```

Lalu buka `http://localhost:8080` di browser.

---

## Palet Tema 4 Waktu

| Fase | Rentang Waktu | Karakter Kaca (*Glassmorphism*) | Rim Accent |
| :--- | :--- | :--- | :--- |
| **Fajar** | `04:30 – 07:00` | Kaca ungu-emas hangat | `#F6B97E` |
| **Siang** | `07:00 – 16:30` | Kaca kabut putih jernih | `#2C6E63` |
| **Senja** | `16:30 – 18:30` | Kaca nila-koral hangat | `#FCD3A1` |
| **Malam** | `18:30 – 04:30` | Kaca biru kosmik gelap | `#6EE7B7` |

---

## Rencana Pengembangan (Tahap Berikutnya)

- [x] Service Worker offline (`sw.js`), ikon PWA, kompresi WebP (~95% lebih ringan), 5 lanskap suara Web Audio, dan perbaikan kritis Sprint 1 (Desktop & Mobile).
- [ ] Kurasi Kutipan Batch 2–5 (`q101`–`q500`) mencakup sastra klasik Nusantara dan filsuf tambahan.
- [ ] Arsitektur **single-tab SPA router** (tetap 1 tab browser dengan navigasi *breadcrumb*) untuk **Ruang Belajar** dan 4 sub-ruangnya (**Ilmu Alam**, **Kosmos**, **Sejarah**, **Filsafat**).
- [ ] Nama & syarat lengkap untuk 42 lencana segienam berikutnya (saat ini 8 lencana inti aktif).
- [ ] Pembaruan tanggal resmi hari besar **SKB 3 Menteri 2028+** ketika diterbitkan.
- [ ] Opsi penambahan berkas audio alam MP3 rekaman asli bebas cipta apabila diinginkan melengkapi sintesis Web Audio.
