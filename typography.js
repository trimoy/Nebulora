/**
 * Nebulora — Katalog 105 Gaya Tipografi & Karakter Kutipan
 * Memetakan setiap styleId (1–105) dari dokumen Drive
 * 02_Dokumen_Dan_Data/Katalog_105_Gaya_Tipografi_Kutipan_Nebulora
 * ke kombinasi keluarga font, spasi, dan ornamen ringan.
 */

const STYLE_CATALOG = [
  // Kategori 1: Kosmik, Semesta & Sains (1–15)
  [1, "Astronomi Sinematik", "cosmic", "orn-star"],
  [2, "Rasi Bintang Minimalis", "clean", "orn-dots"],
  [3, "Observatorium Kuno", "cinzel", "orn-horizon"],
  [4, "Cahaya Aurora", "poetic", "orn-glow"],
  [5, "Jurnal Astrofisika", "mono", "orn-brackets"],
  [6, "Nebula Halus", "fraunces", "orn-soft"],
  [7, "Gerhana Emas", "bold", "orn-rail-left"],
  [8, "Komet Melintas", "clean", "orn-wide"],
  [9, "Orbit Planet", "stoic", "orn-dots"],
  [10, "Galaksi Bima Sakti", "cosmic", "orn-star"],
  [11, "Spektrum Prisma", "sans", "orn-gradient"],
  [12, "Lensa Teleskop", "bold", "orn-crosshair"],
  [13, "Hening Antar-Bintang", "cosmic", "orn-breath"],
  [14, "Gravitasi Tenang", "stoic", "orn-soft"],
  [15, "Kapsul Waktu Kosmik", "mono", "orn-brackets"],

  // Kategori 2: Puitis, Sastra & Jiwa (16–30)
  [16, "Surat Cinta Semesta", "cosmic", "orn-soft"],
  [17, "Halaman Buku Klasik", "baskerville", "orn-dropcap"],
  [18, "Puisi Senja", "poetic", "orn-warm"],
  [19, "Catatan Tinta Emas", "baskerville", "orn-horizon"],
  [20, "Sajak Hujan", "sans", "orn-soft"],
  [21, "Monolog Panggung", "poetic", "orn-rail-left"],
  [22, "Lembar Perkamen", "baskerville", "orn-soft"],
  [23, "Gema Lembut", "cosmic", "orn-glow"],
  [24, "Kidung Fajar", "poetic", "orn-gradient"],
  [25, "Kaligrafi Modern", "cosmic", "orn-dots"],
  [26, "Baik & Bersahaja", "stoic", "orn-soft"],
  [27, "Jejak Pena", "baskerville", "orn-horizon"],
  [28, "Senandung Alam", "stoic", "orn-soft"],
  [29, "Lirih & Dalam", "cosmic", "orn-wide"],
  [30, "Epilog Film", "poetic", "orn-letterbox"],

  // Kategori 3: Filsafat, Kebijaksanaan & Stoikisme (31–45)
  [31, "Pilar Yunani", "cinzel", "orn-wide"],
  [32, "Arsitektural Tegas", "poetic", "orn-horizon"],
  [33, "Cermin Stoik", "baskerville", "orn-horizon"],
  [34, "Akademi Athena", "stoic", "orn-dropcap"],
  [35, "Monolit Tenang", "sans", "orn-soft"],
  [36, "Kompas Moral", "baskerville", "orn-dots"],
  [37, "Jalan Sunyi", "cosmic", "orn-breath"],
  [38, "Aforisme Tajam", "clean", "orn-horizon"],
  [39, "Perpustakaan Kuno", "baskerville", "orn-brackets"],
  [40, "Timbangan Keadilan", "marcellus", "orn-letterbox"],
  [41, "Paradoks Halus", "poetic", "orn-soft"],
  [42, "Batu Pahat", "marcellus", "orn-wide"],
  [43, "Cahaya Rasional", "sans", "orn-soft"],
  [44, "Taman Kontemplasi", "stoic", "orn-breath"],
  [45, "Akar Pohon", "stoic", "orn-soft"],

  // Kategori 4: Keberanian, Api & Motivasi (46–60)
  [46, "Membakar Jiwa", "bold", "orn-glow"],
  [47, "Puncak Gunung", "cinzel", "orn-wide"],
  [48, "Langkah Pertama", "sans", "orn-rail-left"],
  [49, "Cahaya di Ujung Lorong", "bold", "orn-gradient"],
  [50, "Sumpah Pemuda", "fraunces", "orn-soft"],
  [51, "Petir Semangat", "clean", "orn-glow"],
  [52, "Garis Finish", "clean", "orn-wide"],
  [53, "Pelita Gelap", "baskerville", "orn-star"],
  [54, "Gema Revolusi", "bold", "orn-letterbox"],
  [55, "Sayap Terbentang", "cosmic", "orn-wide"],
  [56, "Baja & Embun", "poetic", "orn-soft"],
  [57, "Mercusuar", "marcellus", "orn-star"],
  [58, "Obor Harapan", "stoic", "orn-star"],
  [59, "Terbitnya Fajar", "poetic", "orn-gradient"],
  [60, "Peta Penakluk", "cinzel", "orn-crosshair"],

  // Kategori 5: Alam, Ketenangan & Hutan Indonesia (61–75)
  [61, "Embun Pagi Danau", "sans", "orn-soft"],
  [62, "Angin Pinus", "stoic", "orn-breath"],
  [63, "Rintik Hujan", "sans", "orn-wide"],
  [64, "Kabut Pegunungan", "cosmic", "orn-breath"],
  [65, "Batu Sungai", "stoic", "orn-soft"],
  [66, "Langit Khatulistiwa", "sans", "orn-wide"],
  [67, "Daun Gugur", "baskerville", "orn-warm"],
  [68, "Riak Air Tenang", "fraunces", "orn-breath"],
  [69, "Senja Pantai", "poetic", "orn-warm"],
  [70, "Lembah Hijau", "sans", "orn-soft"],
  [71, "Suara Jangkrik Malam", "stoic", "orn-soft"],
  [72, "Bambu Lentur", "cosmic", "orn-rail-right"],
  [73, "Cahaya Sela Pohon", "fraunces", "orn-glow"],
  [74, "Horizon Biru", "clean", "orn-horizon"],
  [75, "Jejak Kaki di Pasir", "baskerville", "orn-soft"],

  // Kategori 6: Sejarah, Tokoh Dunia & Warisan (76–90)
  [76, "Arsip Nusantara", "baskerville", "orn-horizon"],
  [77, "Prasasti Modern", "cinzel", "orn-wide"],
  [78, "Koran Tempo Dulu", "poetic", "orn-soft"],
  [79, "Surat Penjelajah", "baskerville", "orn-dots"],
  [80, "Monumen Waktu", "baskerville", "orn-letterbox"],
  [81, "Karya Besar", "bold", "orn-glow"],
  [82, "Jurnal Ilmuwan", "mono", "orn-brackets"],
  [83, "Pena Filsuf Timur", "stoic", "orn-enso"],
  [84, "Kronik Peradaban", "marcellus", "orn-horizon"],
  [85, "Manuskrip Emas", "cosmic", "orn-dropcap"],
  [86, "Orator Agung", "cinzel", "orn-letterbox"],
  [87, "Atlas Dunia", "poetic", "orn-crosshair"],
  [88, "Cetak Tua", "baskerville", "orn-soft"],
  [89, "Lentera Ilmu", "stoic", "orn-star"],
  [90, "Warisan Abadi", "marcellus", "orn-dots"],

  // Kategori 7: Minimalis, Modern & Kreatif (91–105)
  [91, "Editorial Majalah", "fraunces", "orn-soft"],
  [92, "Kaca Tanpa Bingkai", "clean", "orn-soft"],
  [93, "Garis Vertikal Fokus", "sans", "orn-rail-left"],
  [94, "Tipografi Bernapas", "cosmic", "orn-breath"],
  [95, "Sorotan Satu Kata", "clean", "orn-glow"],
  [96, "Keseimbangan Ganda", "poetic", "orn-dots"],
  [97, "Whisper (Bisikan)", "sans", "orn-wide"],
  [98, "Bintang Utara", "cosmic", "orn-star"],
  [99, "Cakrawala Ganda", "stoic", "orn-letterbox"],
  [100, "Klasik Modern", "stoic", "orn-wide"],
  [101, "Dual-Font Dinamis", "fraunces", "orn-soft"],
  [102, "Sederhana & Tajam", "clean", "orn-soft"],
  [103, "Catatan Pinggir", "sans", "orn-rail-left"],
  [104, "Pendar Senja Halus", "cosmic", "orn-warm"],
  [105, "Harmoni Nebulora", "cosmic", "orn-horizon"]
];

const styleMap = new Map(
  STYLE_CATALOG.map(([id, name, family, ornament]) => [
    id,
    { id, name, family, ornament }
  ])
);

export function getTypographyStyle(styleId) {
  return styleMap.get(Number(styleId)) || styleMap.get(105);
}

export function getStyleClasses(styleId) {
  const s = getTypographyStyle(styleId);
  return `quote-style-${s.family} ${s.ornament}`;
}

export default STYLE_CATALOG;
