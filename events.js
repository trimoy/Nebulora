/**
 * Nebulora — Kalender Tanggal Khusus (MM-DD)
 * Mencakup peringatan personal, hari besar nasional, dan momen global pilihan.
 */
const specialEvents = [
  {
    key: "01-01",
    name: "Tahun Baru Masehi",
    category: "internasional",
    message: "Selamat Tahun Baru · Lembaran baru dimulai di bawah langit Nebulora.",
    icon: "✨",
    effect: "sparkle",
    silent: false
  },
  {
    key: "02-14",
    name: "Hari Kasih Sayang",
    category: "internasional",
    message: "Hari Kasih Sayang · 14 Februari — Semoga kehangatan selalu menyertai.",
    icon: "🌸",
    effect: "petal",
    silent: false
  },
  {
    key: "03-08",
    name: "Hari Perempuan Internasional",
    category: "internasional",
    message: "Hari Perempuan Internasional · 8 Maret",
    icon: "💜",
    effect: "sparkle",
    silent: false
  },
  {
    key: "03-28",
    name: "Ulang Tahun",
    category: "personal",
    message: "Selamat Ulang Tahun · 28 Maret — Semoga langkahmu selalu bercahaya.",
    icon: "🏮",
    effect: "lantern",
    silent: false
  },
  {
    key: "04-21",
    name: "Hari Kartini",
    category: "nasional",
    message: "Selamat Hari Kartini · Habis gelap terbitlah terang.",
    icon: "🌼",
    effect: "petal",
    silent: false
  },
  {
    key: "04-22",
    name: "Hari Bumi",
    category: "alam",
    message: "Selamat Hari Bumi · Mari menjaga alam dan semesta.",
    icon: "🌿",
    effect: "firefly",
    silent: false
  },
  {
    key: "05-02",
    name: "Hari Pendidikan Nasional",
    category: "nasional",
    message: "Selamat Hari Pendidikan Nasional · 2 Mei — Ing ngarsa sung tulada.",
    icon: "🪔",
    effect: "firefly",
    silent: false
  },
  {
    key: "06-01",
    name: "Hari Lahir Pancasila",
    category: "nasional",
    message: "Selamat Hari Lahir Pancasila · 1 Juni — Persatuan dalam keberagaman.",
    icon: "⭐",
    effect: "sparkle",
    silent: false
  },
  {
    key: "08-17",
    name: "Hari Kemerdekaan RI",
    category: "nasional",
    message: "Dirgahayu Republik Indonesia · 17 Agustus — Merdeka!",
    icon: "✨",
    effect: "sparkle",
    silent: false
  },
  {
    key: "09-24",
    name: "Hari Tani Nasional",
    category: "nasional",
    message: "Selamat Hari Tani Nasional · 24 September",
    icon: "🌾",
    effect: "firefly",
    silent: false
  },
  {
    key: "10-02",
    name: "Hari Batik Nasional",
    category: "budaya",
    message: "Selamat Hari Batik Nasional · 2 Oktober — Warisan indah Nusantara.",
    icon: "🦋",
    effect: "petal",
    silent: false
  },
  {
    key: "10-28",
    name: "Hari Sumpah Pemuda",
    category: "nasional",
    message: "Selamat Hari Sumpah Pemuda · 28 Oktober — Satu nusa, satu bangsa, satu bahasa.",
    icon: "🌅",
    effect: "sparkle",
    silent: false
  },
  {
    key: "10-31",
    name: "Halloween",
    category: "internasional",
    message: "Malam Halloween · 31 Oktober",
    icon: "🌕",
    effect: "lantern",
    silent: false
  },
  {
    key: "11-10",
    name: "Hari Pahlawan",
    category: "nasional",
    message: "Selamat Hari Pahlawan · 10 November — Mengenang jasa para pejuang.",
    icon: "⭐",
    effect: "petal",
    silent: false
  },
  {
    key: "11-25",
    name: "Hari Guru Nasional",
    category: "nasional",
    message: "Selamat Hari Guru Nasional · Pelita ilmu bagi bangsa.",
    icon: "✨",
    effect: "lantern",
    silent: false
  },
  {
    key: "12-10",
    name: "Hari Hak Asasi Manusia",
    category: "internasional",
    message: "Hari Hak Asasi Manusia · 10 Desember",
    icon: "🕊️",
    effect: "sparkle",
    silent: false
  },
  {
    key: "12-22",
    name: "Hari Ibu",
    category: "nasional",
    message: "Selamat Hari Ibu · Terima kasih atas segala kasih sayang.",
    icon: "🌸",
    effect: "petal",
    silent: false
  },
  {
    key: "12-25",
    name: "Hari Raya Natal",
    category: "internasional",
    message: "Selamat Hari Raya Natal · Damai menyertai kita semua.",
    icon: "🌟",
    effect: "sparkle",
    silent: false
  },
  {
    key: "12-31",
    name: "Malam Tahun Baru",
    category: "internasional",
    message: "Selamat Menyambut Tahun Baru · 31 Desember",
    icon: "✨",
    effect: "sparkle",
    silent: false
  }
];

function formatKey(date) {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${mm}-${dd}`;
}

export function getTodaySpecialEvent(date = new Date()) {
  const key = formatKey(date);
  return specialEvents.find((ev) => ev.key === key) || null;
}

export function getEventByKey(key) {
  return specialEvents.find((ev) => ev.key === key) || null;
}

/**
 * Mengembalikan daftar tanggal khusus terdekat terhitung dari `fromDate`.
 */
export function getUpcomingSpecialEvents(count = 5, fromDate = new Date()) {
  const base = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  const msPerDay = 86400000;

  return specialEvents
    .map((ev) => {
      const [mm, dd] = ev.key.split("-").map(Number);
      let target = new Date(base.getFullYear(), mm - 1, dd);
      if (target < base) {
        target = new Date(base.getFullYear() + 1, mm - 1, dd);
      }
      const daysAway = Math.round((target - base) / msPerDay);
      const labelDate = target.toLocaleDateString("id-ID", { day: "numeric", month: "long" });
      return { ...ev, targetDate: target, daysAway, labelDate };
    })
    .sort((a, b) => a.daysAway - b.daysAway)
    .slice(0, count);
}

export default specialEvents;
