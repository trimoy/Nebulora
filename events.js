// Daftar Tanggal Khusus Nebulora (MM-DD)
const specialEvents = [
  {
    key: "03-28",
    name: "Ulang Tahun",
    message: "Selamat Ulang Tahun · 28 Maret — Semoga langkahmu selalu bercahaya.",
    icon: "🏮",
    effect: "lantern",
    silent: false
  },
  {
    key: "01-01",
    name: "Tahun Baru Masehi",
    message: "Selamat Tahun Baru · Lembaran baru dimulai di bawah langit Nebulora.",
    icon: "✨",
    effect: "sparkle",
    silent: false
  },
  {
    key: "02-14",
    name: "Hari Kasih Sayang",
    message: "Hari Kasih Sayang · 14 Februari",
    icon: "🌸",
    effect: "petal",
    silent: false
  },
  {
    key: "03-08",
    name: "Hari Perempuan Internasional",
    message: "Hari Perempuan Internasional · 8 Maret",
    icon: "💜",
    effect: "sparkle",
    silent: false
  },
  {
    key: "04-21",
    name: "Hari Kartini",
    message: "Selamat Hari Kartini · Habis gelap terbitlah terang.",
    icon: "🌼",
    effect: "petal",
    silent: false
  },
  {
    key: "04-22",
    name: "Hari Bumi",
    message: "Selamat Hari Bumi · Mari menjaga alam dan semesta.",
    icon: "🌿",
    effect: "firefly",
    silent: false
  },
  {
    key: "05-02",
    name: "Hari Pendidikan Nasional",
    message: "Selamat Hari Pendidikan Nasional · 2 Mei",
    icon: "🪔",
    effect: "firefly",
    silent: false
  },
  {
    key: "08-17",
    name: "Hari Kemerdekaan RI",
    message: "Dirgahayu Republik Indonesia · 17 Agustus",
    icon: "✨",
    effect: "sparkle",
    silent: false
  },
  {
    key: "09-24",
    name: "Hari Tani Nasional",
    message: "Selamat Hari Tani Nasional · 24 September",
    icon: "🌾",
    effect: "firefly",
    silent: false
  },
  {
    key: "10-28",
    name: "Hari Sumpah Pemuda",
    message: "Selamat Hari Sumpah Pemuda · 28 Oktober",
    icon: "🌅",
    effect: "sparkle",
    silent: false
  },
  {
    key: "10-31",
    name: "Halloween",
    message: "Malam Halloween · 31 Oktober",
    icon: "🌕",
    effect: "sparkle",
    silent: false
  },
  {
    key: "11-10",
    name: "Hari Pahlawan",
    message: "Selamat Hari Pahlawan · 10 November",
    icon: "⭐",
    effect: "petal",
    silent: false
  },
  {
    key: "11-25",
    name: "Hari Guru Nasional",
    message: "Selamat Hari Guru Nasional · Pelita ilmu bagi bangsa.",
    icon: "✨",
    effect: "lantern",
    silent: false
  },
  {
    key: "12-10",
    name: "Hari Hak Asasi Manusia",
    message: "Hari Hak Asasi Manusia · 10 Desember",
    icon: "🕊️",
    effect: "sparkle",
    silent: false
  },
  {
    key: "12-22",
    name: "Hari Ibu",
    message: "Selamat Hari Ibu · Terima kasih atas segala kasih sayang.",
    icon: "🌸",
    effect: "petal",
    silent: false
  },
  {
    key: "12-25",
    name: "Hari Raya Natal",
    message: "Selamat Hari Raya Natal · Damai menyertai kita semua.",
    icon: "🌟",
    effect: "sparkle",
    silent: false
  },
  {
    key: "12-31",
    name: "Malam Tahun Baru",
    message: "Selamat Menyambut Tahun Baru · 31 Desember",
    icon: "✨",
    effect: "sparkle",
    silent: false
  }
];

export function getTodaySpecialEvent(date = new Date()) {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return specialEvents.find((ev) => ev.key === `${mm}-${dd}`) || null;
}

export default specialEvents;
