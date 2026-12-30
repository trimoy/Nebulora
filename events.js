/**
 * Nebulora — Kalender Tanggal Khusus (MM-DD & YYYY-MM-DD)
 * Menggunakan ikon line-art dari icons.js (tanpa emoji kartun).
 * Hari libur keagamaan tahun 2026 & 2027 merujuk SKB 3 Menteri resmi (setneg.go.id).
 */
const fixedEvents = [
  { key: "01-01", name: "Tahun Baru Masehi", category: "internasional", message: "Selamat Tahun Baru · Lembaran baru dimulai di bawah langit Nebulora.", icon: "sparkle", effect: "sparkle", silent: false },
  { key: "02-14", name: "Hari Kasih Sayang", category: "internasional", message: "Hari Kasih Sayang · 14 Februari — Semoga kehangatan selalu menyertai.", icon: "flower", effect: "petal", silent: false },
  { key: "03-08", name: "Hari Perempuan Internasional", category: "internasional", message: "Hari Perempuan Internasional · 8 Maret", icon: "sparkle", effect: "sparkle", silent: false },
  { key: "03-28", name: "Ulang Tahun (28 Maret 2007)", category: "personal", message: "Selamat Ulang Tahun · 28 Maret — Semoga langkahmu selalu bercahaya.", icon: "lantern", effect: "lantern", silent: false },
  { key: "04-21", name: "Hari Kartini", category: "nasional", message: "Selamat Hari Kartini · Habis gelap terbitlah terang.", icon: "flower", effect: "petal", silent: false },
  { key: "04-22", name: "Hari Bumi", category: "alam", message: "Selamat Hari Bumi · Mari menjaga alam dan semesta.", icon: "leaf", effect: "firefly", silent: false },
  { key: "05-02", name: "Hari Pendidikan Nasional", category: "nasional", message: "Selamat Hari Pendidikan Nasional · 2 Mei — Ing ngarsa sung tulada.", icon: "lantern", effect: "firefly", silent: false },
  { key: "06-01", name: "Hari Lahir Pancasila", category: "nasional", message: "Selamat Hari Lahir Pancasila · 1 Juni — Persatuan dalam keberagaman.", icon: "shield", effect: "sparkle", silent: false },
  { key: "06-21", name: "Solstis & Hari Musik Dunia", category: "internasional", message: "Hari Musik Dunia & Titik Balik Matahari · 21 Juni", icon: "sun", effect: "sparkle", silent: false },
  { key: "08-12", name: "Hari Remaja Internasional", category: "internasional", message: "Hari Remaja Internasional · 12 Agustus", icon: "star", effect: "sparkle", silent: false },
  { key: "08-17", name: "Hari Kemerdekaan RI", category: "nasional", message: "Dirgahayu Republik Indonesia · 17 Agustus — Merdeka!", icon: "flag", effect: "sparkle", silent: false },
  { key: "09-24", name: "Hari Tani Nasional", category: "nasional", message: "Selamat Hari Tani Nasional · 24 September", icon: "leaf", effect: "firefly", silent: false },
  { key: "10-02", name: "Hari Batik Nasional", category: "budaya", message: "Selamat Hari Batik Nasional · 2 Oktober — Warisan indah Nusantara.", icon: "flower", effect: "petal", silent: false },
  { key: "10-28", name: "Hari Sumpah Pemuda", category: "nasional", message: "Selamat Hari Sumpah Pemuda · 28 Oktober — Satu nusa, satu bangsa, satu bahasa.", icon: "flame", effect: "sparkle", silent: false },
  { key: "10-31", name: "Halloween", category: "internasional", message: "Malam Halloween · 31 Oktober", icon: "moonStars", effect: "lantern", silent: false },
  { key: "11-10", name: "Hari Pahlawan", category: "nasional", message: "Selamat Hari Pahlawan · 10 November — Mengenang jasa para pejuang.", icon: "star", effect: "petal", silent: false },
  { key: "11-19", name: "Hari Pria Internasional", category: "internasional", message: "Hari Pria Internasional · 19 November", icon: "compass", effect: "sparkle", silent: false },
  { key: "11-25", name: "Hari Guru Nasional", category: "nasional", message: "Selamat Hari Guru Nasional · Pelita ilmu bagi bangsa.", icon: "lantern", effect: "lantern", silent: false },
  { key: "12-10", name: "Hari Hak Asasi Manusia", category: "internasional", message: "Hari Hak Asasi Manusia · 10 Desember", icon: "dove", effect: "sparkle", silent: false },
  { key: "12-22", name: "Hari Ibu", category: "nasional", message: "Selamat Hari Ibu · Terima kasih atas segala kasih sayang.", icon: "flower", effect: "petal", silent: false },
  { key: "12-25", name: "Hari Raya Natal", category: "keagamaan", message: "Selamat Hari Raya Natal · Damai menyertai kita semua.", icon: "star", effect: "sparkle", silent: false },
  { key: "12-31", name: "Malam Tahun Baru", category: "internasional", message: "Selamat Menyambut Tahun Baru · 31 Desember", icon: "sparkle", effect: "sparkle", silent: false }
];

// Tanggal hari besar lunar/keagamaan resmi SKB 3 Menteri (2026 & 2027)
const yearEvents = [
  // 2026
  { date: "2026-01-16", name: "Isra Mikraj 1447 H", category: "keagamaan", message: "Peringatan Isra Mikraj Nabi Muhammad SAW · 1447 H", icon: "moonStars", effect: "sparkle", silent: false },
  { date: "2026-02-17", name: "Tahun Baru Imlek 2577", category: "budaya", message: "Selamat Tahun Baru Imlek 2577 Kongzili.", icon: "lantern", effect: "lantern", silent: false },
  { date: "2026-03-19", name: "Hari Suci Nyepi (Saka 1948)", category: "keagamaan", message: "Selamat Hari Suci Nyepi · Mode hening aktif.", icon: "moonStars", effect: "star", silent: true },
  { date: "2026-03-21", name: "Idulfitri 1447 H", category: "keagamaan", message: "Selamat Hari Raya Idulfitri 1447 H · Mohon maaf lahir dan batin.", icon: "moonStars", effect: "lantern", silent: false },
  { date: "2026-03-22", name: "Idulfitri 1447 H (Hari 2)", category: "keagamaan", message: "Selamat Hari Raya Idulfitri 1447 H.", icon: "moonStars", effect: "lantern", silent: false },
  { date: "2026-04-03", name: "Wafat Yesus Kristus", category: "keagamaan", message: "Peringatan Wafat Yesus Kristus · Semoga damai selalu menyertai.", icon: "star", effect: "star", silent: false },
  { date: "2026-04-05", name: "Hari Raya Paskah", category: "keagamaan", message: "Selamat Hari Raya Paskah.", icon: "sunrise", effect: "sparkle", silent: false },
  { date: "2026-05-14", name: "Kenaikan Yesus Kristus", category: "keagamaan", message: "Peringatan Kenaikan Yesus Kristus.", icon: "sun", effect: "sparkle", silent: false },
  { date: "2026-05-27", name: "Iduladha 1447 H", category: "keagamaan", message: "Selamat Hari Raya Iduladha 1447 H.", icon: "moonStars", effect: "lantern", silent: false },
  { date: "2026-05-31", name: "Hari Raya Waisak 2570 BE", category: "keagamaan", message: "Selamat Hari Raya Waisak 2570 BE.", icon: "lantern", effect: "lantern", silent: false },
  { date: "2026-06-16", name: "1 Muharam 1448 H", category: "keagamaan", message: "Selamat Tahun Baru Islam 1448 H.", icon: "moonStars", effect: "sparkle", silent: false },
  { date: "2026-08-25", name: "Maulid Nabi 1448 H", category: "keagamaan", message: "Peringatan Maulid Nabi Muhammad SAW.", icon: "moonStars", effect: "lantern", silent: false },

  // 2027
  { date: "2027-01-05", name: "Isra Mikraj 1448 H", category: "keagamaan", message: "Peringatan Isra Mikraj Nabi Muhammad SAW · 1448 H", icon: "moonStars", effect: "sparkle", silent: false },
  { date: "2027-02-06", name: "Tahun Baru Imlek 2578", category: "budaya", message: "Selamat Tahun Baru Imlek 2578 Kongzili.", icon: "lantern", effect: "lantern", silent: false },
  { date: "2027-03-08", name: "Hari Suci Nyepi (Saka 1949)", category: "keagamaan", message: "Selamat Hari Suci Nyepi · Mode hening aktif.", icon: "moonStars", effect: "star", silent: true },
  { date: "2027-03-10", name: "Idulfitri 1448 H", category: "keagamaan", message: "Selamat Hari Raya Idulfitri 1448 H · Mohon maaf lahir dan batin.", icon: "moonStars", effect: "lantern", silent: false },
  { date: "2027-03-11", name: "Idulfitri 1448 H (Hari 2)", category: "keagamaan", message: "Selamat Hari Raya Idulfitri 1448 H.", icon: "moonStars", effect: "lantern", silent: false },
  { date: "2027-03-26", name: "Wafat Yesus Kristus", category: "keagamaan", message: "Peringatan Wafat Yesus Kristus · Semoga damai selalu menyertai.", icon: "star", effect: "star", silent: false },
  { date: "2027-03-28", name: "Hari Raya Paskah", category: "keagamaan", message: "Selamat Hari Raya Paskah.", icon: "sunrise", effect: "sparkle", silent: false },
  { date: "2027-05-06", name: "Kenaikan Yesus Kristus", category: "keagamaan", message: "Peringatan Kenaikan Yesus Kristus.", icon: "sun", effect: "sparkle", silent: false },
  { date: "2027-05-17", name: "Iduladha 1448 H", category: "keagamaan", message: "Selamat Hari Raya Iduladha 1448 H.", icon: "moonStars", effect: "lantern", silent: false },
  { date: "2027-05-20", name: "Hari Raya Waisak 2571 BE", category: "keagamaan", message: "Selamat Hari Raya Waisak 2571 BE.", icon: "lantern", effect: "lantern", silent: false },
  { date: "2027-06-06", name: "1 Muharam 1449 H", category: "keagamaan", message: "Selamat Tahun Baru Islam 1449 H.", icon: "moonStars", effect: "sparkle", silent: false },
  { date: "2027-08-15", name: "Maulid Nabi 1449 H", category: "keagamaan", message: "Peringatan Maulid Nabi Muhammad SAW.", icon: "moonStars", effect: "lantern", silent: false },
  { date: "2027-12-26", name: "Isra Mikraj 1449 H", category: "keagamaan", message: "Peringatan Isra Mikraj Nabi Muhammad SAW · 1449 H", icon: "moonStars", effect: "sparkle", silent: false }
];

function formatKey(date) {
  return `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatFullDate(date) {
  return `${date.getFullYear()}-${formatKey(date)}`;
}

export function getTodaySpecialEvents(date = new Date()) {
  const full = formatFullDate(date);
  const mmdd = formatKey(date);
  return [
    ...yearEvents.filter((ev) => ev.date === full),
    ...fixedEvents.filter((ev) => ev.key === mmdd)
  ];
}

export function getTodaySpecialEvent(date = new Date()) {
  const matches = getTodaySpecialEvents(date);
  if (!matches.length) return null;
  if (matches.length === 1) return matches[0];
  return {
    ...matches[0],
    name: matches.map((m) => m.name).join(" & "),
    message: matches.map((m) => m.message).join(" · "),
    silent: matches.some((m) => m.silent),
    effect: matches.some((m) => m.silent) ? "star" : matches[0].effect
  };
}

export function getEventByKey(key) {
  return fixedEvents.find((ev) => ev.key === key) || null;
}

export function getUpcomingSpecialEvents(count = 6, fromDate = new Date()) {
  const base = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  const msPerDay = 86400000;

  const fixedCandidates = fixedEvents.map((ev) => {
    const [mm, dd] = ev.key.split("-").map(Number);
    let target = new Date(base.getFullYear(), mm - 1, dd);
    if (target < base) target = new Date(base.getFullYear() + 1, mm - 1, dd);
    return { ...ev, targetDate: target };
  });

  const yearCandidates = yearEvents
    .map((ev) => {
      const [yy, mm, dd] = ev.date.split("-").map(Number);
      return { ...ev, targetDate: new Date(yy, mm - 1, dd) };
    })
    .filter((ev) => ev.targetDate >= base);

  return [...fixedCandidates, ...yearCandidates]
    .map((ev) => {
      const daysAway = Math.round((ev.targetDate - base) / msPerDay);
      const labelDate = ev.targetDate.toLocaleDateString("id-ID", { day: "numeric", month: "long" });
      return { ...ev, daysAway, labelDate };
    })
    .sort((a, b) => a.daysAway - b.daysAway)
    .slice(0, count);
}

export default fixedEvents;
