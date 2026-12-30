# Spesifikasi Final Panel Profil — Nebulora

Dokumen ini memuat panduan implementasi antarmuka, perilaku interaktif, serta sistem visual dinamis untuk modul Panel Profil platform Nebulora.

## 1. Identitas Pengguna & Avatar

Komponen identitas menyajikan informasi profil dasar penjelajah dengan interaksi cepat tanpa proses konfigurasi yang rumit.
- Avatar Lingkaran:
  - Dilengkapi tombol kamera mini pada sudut kanan bawah lingkaran avatar.
  - Mendukung unggah langsung dari galeri berkas perangkat (desktop maupun mobile).
  - Data citra disimpan secara lokal pada penyimpanan peramban (local storage/IndexedDB), menghilangkan kebutuhan input tautan atau kode manual.
- Nama Pengguna:
  - Nilai bawaan (default): "Penjelajah".
  - Dapat disunting secara langsung (in-line editing) melalui tombol ikon pensil (✎).
- Label Keanggotaan:
  - Label status statis: "Bergabung 2026", diposisikan tepat di bawah nama pengguna.

## 2. Kartu Statistik Ringkas

Tiga unit kartu ringkasan metrik belajar yang responsif terhadap capaian harian pengguna.
- Streak: Menghitung akumulasi hari berturut-turut pengguna aktif berkunjung atau menyelesaikan sesi belajar.
- Modul: Menampilkan jumlah total materi terstruktur atau ruang kecil (micro-spaces) yang telah diselesaikan.
- Waktu: Akumulasi total durasi fokus/belajar yang terintegrasi secara otomatis dengan fitur Timer.
- Karakteristik Visual: Warna dasar dan pendar tepi (glow border) pada ketiga kartu bertransisi dinamis mengikuti tema fase waktu aktif saat ini.

## 3. Statistik Progres Belajar

Visualisasi riwayat aktivitas mingguan guna memantau konsistensi belajar penjelajah.
- Tipe Diagram: Diagram Garis (Line Chart) halus dengan pencahayaan lembut serta sapuan gradasi transparan di bawah kurva area.
- Sumbu Horizontal (Label Hari): Menampilkan siklus 7 hari: Sen, Sel, Rab, Kam, Jum, Sab, Min.
- Aksen Warna: Garis tren dan titik data (data nodes) mengadopsi palet aksen dari fase waktu yang sedang aktif.

## 4. Lencana & Rencana Pencapaian

Sistem gamifikasi berbasis pencapaian menggunakan aset grafis terstandarisasi.
- Aset Grafis: Menggunakan seri 50 logo lencana segienam bergaya frosted glass (01_Koleksi_50_Logo_Lencana_Nebulora.jpg).
- Kondisi Belum Diraih (Locked): Ikon ditampilkan redup (low opacity) disertai aksen kunci tipis untuk menandakan status terkunci.
- Kondisi Sudah Diraih (Unlocked): Ikon menyala lembut (soft bloom) dengan aksen warna yang selaras dengan tema fase waktu aktif.

## 5. Tema & Transisi 4 Waktu

Seluruh hierarki visual antarmuka—termasuk latar material kaca (glassmorphism), garis tepi (border), tipografi, avatar, kartu metrik, kurva diagram, dan elemen lencana—berpindah secara halus saat pergantian waktu lokal maupun saat pengguna pertama kali membuka panel.

| Fase Transisi | Karakter Visual Utama | Rim Accent |
| :--- | :--- | :--- |
| 01 · Fajar → Siang | Kaca ungu-emas hangat bertransisi ke kaca kabut putih bersih | Rim emas lembut (#F6B97E) beralih ke aksen rim kabut pekat (#2C6E63) |
| 02 · Siang → Senja | Kaca kabut putih bersih bertransisi ke kaca nila-koral hangat | Rim kabut pekat beralih ke krem lembut (#FCD3A1) |
| 03 · Senja → Malam | Kaca nila-koral hangat bertransisi ke kaca biru kosmik gelap | Rim krem lembut beralih ke pendar aurora cyan (#6EE7B7) |
| 04 · Malam → Fajar | Kaca biru kosmik gelap bertransisi kembali ke kaca ungu-emas hangat | Rim aurora cyan beralih kembali ke rim emas lembut (#F6B97E) |
