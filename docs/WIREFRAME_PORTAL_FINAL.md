# Wireframe Portal Minimalis (Final) — Nebulora
Peta tata letak resmi Ruang Utama (Terkunci & Tidak Diubah)
## Bagian 1: Wireframe Final — Tampilan Laptop (Desktop)

```text
+-----------------------------------------------------------------------+


| [LOGO + NEBULORA]              [Profil][Atlas][Timer][Log][👁][⚙]     |
|                                                                       |
|                                                                       |
|               Selamat pagi · Rabu, 30 Desember 2026                   |
|        "Di antara alam dan semesta, rasa ingin tahu adalah cahaya."   |
|                                                                       |
|                 <      [   RUANG BELAJAR   ]      >                   |
|                           Klik untuk masuk                            |
|                            •  ○  ○  ○  ○                              |
|                                                                       |
|                                                                       |
| [☀ Cerah · 28°C · Siang · 10:30]                                       |
+-----------------------------------------------------------------------+



```

## Bagian 2: Wireframe Final — Tampilan HP (Mobile)


```text
+-----------------------------------+
| [LOGO]      [P][A][T][L][👁][⚙]   |
|                                   |
|                                   |
|                                   |
|  Selamat siang · Rab, 30 Des 2026 |
|   "Di antara alam dan semesta,    |
|   rasa ingin tahu adalah cahaya." |
|                                   |
|   <    [  RUANG BELAJAR  ]    >   |
|         Klik untuk masuk          |
|           •  ○  ○  ○  ○           |
|                                   |
|                                   |
|                                   |
| [☀ 28°C · 10:30 · Siang]          |
+-----------------------------------+
```

## Bagian 3: Peta Posisi Elemen (Terkunci & Tidak Diubah)
* Kiri Atas: Logo bulat + teks NEBULORA (di HP cukup Logo agar tidak sempit).
* Kanan Atas: 6 ikon bulat glassmorphism sejajar (berurutan):
   1. Profil: Siluet pengguna murni, tanpa huruf P. Metrik kartu: `Streak`, `Modul`, `Belajar`.
   2. Atlas: Ikon representasi Peta Dunia (2 tingkat, dilengkapi progres eksplorasi ruang belajar).
   3. Fokus / Timer: Indikator manajemen waktu & fokus.
   4. Jurnal / Logbook: Akses catatan harian personal (4 pilihan suasana hati: `Tenang`, `Semangat`, `Fokus`, `Lelah`).
   5. Mode Pemandangan / Zen Mode: Ikon mata — menyembunyikan semua elemen visual agar hanya menyisakan pemandangan + cuaca; hanya ikon mata redup yang tetap dipertahankan di sudut untuk mengembalikan tampilan ke mode normal.
   6. Pengaturan / Setting: Panel preferensi sistem (termasuk pengatur volume dan bagian **Informasi & Bantuan** bertab: *Tentang*, *Privasi*, *Kontak*).
* Tengah Layar (Bersih): Sapaan & tanggal otomatis, kutipan harian inspiratif, serta tombol portal utama RUANG BELAJAR dengan navigasi panah `< >` (didukung gestur swipe pada HP) serta deretan titik indikator visual `• ○ ○ ○ ○` di bawahnya.
* Kiri Bawah: Pill status cuaca, suhu, fase waktu, & jam aktif saat ini (dengan *popover* detail cuaca saat diklik).
* Kanan Bawah: **Bersih / Kosong** sesuai rancangan final terkunci; seluruh tautan *Tentang · Privasi · Kontak* berada di dalam panel **Pengaturan → Informasi & Bantuan** (modal bertab).

## Catatan Tema 4 Waktu Otomatis
Seluruh elemen kaca buram (*glassmorphism*), garis tepi, partikel, dan pendar cahaya menyesuaikan **100% otomatis** mengikuti siklus waktu (tanpa pengalih tema manual di `Pengaturan`; `Galeri Alam` hanya berfungsi sebagai pratinjau sementara dengan tombol *Kembali ke Otomatis*):
* **Fajar:** `04:30 – 07:00`
* **Siang:** `07:00 – 16:30`
* **Senja:** `16:30 – 18:30`
* **Malam:** `18:30 – 04:30`

## Keputusan Final Sprint 1, Pemandangan Hidup Hybrid & Arsitektur Berikutnya
* **Zen Mode:** Tetap menyisakan pemandangan hidup + *pill* cuaca (`#weatherPill`) dan tombol *Tampilkan UI*.
* **Mode Hening Nyepi:** Membisukan **seluruh** audio aplikasi termasuk lonceng, lanskap suara, efek tetes air danau, dan **Azan**.
* **Audio Alam:** Menggunakan 5 lanskap suara prosedural Web Audio API (bebas cipta, *offline*, 0 KB) + suara percikan tetes air lembut saat danau disentuh.
* **Pemandangan Hidup Hybrid (`sky.js` & `living-scene.js`):** Melapisi 4 lukisan `.webp` Drive asli dengan awan *wispy* parallax, pohon cemara tepi organik berayun tertiup angin, riak gelombang air interaktif (klik/sentuh/seret danau), pencahayaan matahari/bulan real-time, cakram fase bulan astronomis (ditampilkan ringkas di dalam **`#weatherPopover`** dan **`Observatorium` → `#obsDateLine`**), burung langit tinggi, kupu-kupu tepi hutan, kunang-kunang, bintang jatuh, hujan miring, dan kilat jauh saat badai petir.
* **Ruang Belajar & 4 Sub-Ruang (Rencana Berikutnya):** Menggunakan pola **single-tab SPA router** (tetap 1 tab browser dengan transisi ruang dan *breadcrumb* kembali ke Ruang Utama).
