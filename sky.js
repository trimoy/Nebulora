/**
 * Nebulora — Astronomi Langit Lokal (Offline, Tanpa API)
 * Menghitung posisi matahari/bulan, fase bulan akurat (Meeus Ch. 47/48 disederhanakan),
 * iluminasi cakram, serta hitung mundur Purnama & Bulan Baru.
 */

const RAD = Math.PI / 180;
const SYNODIC_MONTH = 29.530588853;

function norm360(deg) {
  return ((deg % 360) + 360) % 360;
}

function toJulianDay(date = new Date()) {
  return date.getTime() / 86400000 + 2440587.5;
}

/**
 * Mengembalikan data fase bulan astronomis (akurasi ~1–2% terhadap efemeris resmi).
 * Di belahan khatulistiwa/Indonesia, elongasi negatif/positif tetap memberi arah
 * sabit/kuartir yang konsisten (tumbuh -> kanan, susut -> kiri secara konvensional).
 */
export function getMoonInfo(date = new Date()) {
  const jd = toJulianDay(date);
  const T = (jd - 2451545.0) / 36525; // Abad Julian sejak J2000.0
  const d = jd - 2451545.0;

  // Bujur rata-rata & anomali Matahari (Meeus)
  const M_sun = norm360(357.5291092 + 35999.0502909 * T);
  const L_sun = norm360(280.4664567 + 36000.76982779 * T);
  const C_sun =
    (1.914602 - 0.004817 * T) * Math.sin(M_sun * RAD) +
    0.019993 * Math.sin(2 * M_sun * RAD) +
    0.000289 * Math.sin(3 * M_sun * RAD);
  const lambdaSun = norm360(L_sun + C_sun);

  // Bujur rata-rata, anomali & argumen lintang Bulan (Meeus)
  const L_moon = norm360(218.3164477 + 481267.88123421 * T);
  const D_moon = norm360(297.8501921 + 445267.1114034 * T);
  const M_moon = norm360(134.9633964 + 477198.8675055 * T);
  const F_moon = norm360(93.2720950 + 483202.0175233 * T);

  const lambdaMoon = norm360(
    L_moon +
      6.288774 * Math.sin(M_moon * RAD) +
      1.274027 * Math.sin((2 * D_moon - M_moon) * RAD) +
      0.658314 * Math.sin(2 * D_moon * RAD) +
      0.213618 * Math.sin(2 * M_moon * RAD) -
      0.185116 * Math.sin(M_sun * RAD) -
      0.114332 * Math.sin(2 * F_moon * RAD) +
      0.058793 * Math.sin((2 * D_moon - 2 * M_moon) * RAD) +
      0.057066 * Math.sin((2 * D_moon - M_sun - M_moon) * RAD) +
      0.053322 * Math.sin((2 * D_moon + M_moon) * RAD)
  );

  // Sudut elongasi geosentris (0 = Bulan Baru, 180 = Purnama, 270 = Kuartir Terakhir)
  const elongDeg = norm360(lambdaMoon - lambdaSun);
  const phase = elongDeg / 360; // 0..1
  const illumFloat = (1 - Math.cos(elongDeg * RAD)) / 2;
  const illumination = Math.round(illumFloat * 100);
  const ageDays = Number((phase * SYNODIC_MONTH).toFixed(1));
  const waxing = phase < 0.5;

  // Klasifikasi nama fase Indonesia (toleransi simetris ~1.5 hari untuk fase utama)
  let name = "Bulan Baru";
  let code = "new";
  if (phase < 0.03 || phase >= 0.97) {
    name = "Bulan Baru"; code = "new";
  } else if (phase < 0.22) {
    name = "Sabit Awal"; code = "waxing-crescent";
  } else if (phase < 0.28) {
    name = "Kuartir Pertama"; code = "first-quarter";
  } else if (phase < 0.47) {
    name = "Cembung Awal"; code = "waxing-gibbous";
  } else if (phase < 0.53) {
    name = "Bulan Purnama"; code = "full";
  } else if (phase < 0.72) {
    name = "Cembung Akhir"; code = "waning-gibbous";
  } else if (phase < 0.78) {
    name = "Kuartir Terakhir"; code = "last-quarter";
  } else {
    name = "Sabit Akhir"; code = "waning-crescent";
  }

  // Hitung hari menuju Purnama & Bulan Baru berikutnya (perkiraan halus)
  const fullDelta = ((0.5 - phase + 1) % 1) * SYNODIC_MONTH;
  const newDelta = ((1 - phase) % 1) * SYNODIC_MONTH;
  const daysToFull = Math.round(fullDelta);
  const daysToNew = Math.round(newDelta);

  let nextMajorLabel = "";
  if (code === "full") nextMajorLabel = "Purnama hari ini";
  else if (code === "new") nextMajorLabel = "Bulan Baru hari ini";
  else if (daysToFull <= daysToNew) {
    nextMajorLabel = `Purnama ±${daysToFull} hari`;
  } else {
    nextMajorLabel = `Bulan Baru ±${daysToNew} hari`;
  }

  return {
    phase,         // 0..1
    elongDeg,      // 0..360
    illumination,  // 0..100 (%)
    illumRatio: illumFloat,
    ageDays,       // hari sejak Bulan Baru terakhir
    waxing,        // true = tumbuh, false = menyusut
    name,
    code,
    daysToFull,
    daysToNew,
    nextMajorLabel,
    jd: d
  };
}

/**
 * Mengembalikan posisi matahari (artistik sesuai jam lokal) untuk pencahayaan langit & air.
 * t in [0..1] dari 05:00 -> 18:30 (t=0.5 tepat di puncak siang ~11:45).
 */
export function getSunArc(date = new Date(), phaseOverride = null) {
  let mins = date.getHours() * 60 + date.getMinutes();
  if (phaseOverride === "fajar") mins = Math.min(410, Math.max(280, mins < 270 || mins >= 420 ? 355 : mins));
  if (phaseOverride === "siang") mins = mins >= 420 && mins < 990 ? mins : 640;
  if (phaseOverride === "senja") mins = mins >= 990 && mins < 1110 ? mins : 1045;
  if (phaseOverride === "malam") return { visible: false, nx: 0.5, ny: 1.15, elevation: 0, warmth: 0 };

  const start = 270; // 04:30
  const end = 1110;  // 18:30
  const t = Math.max(0, Math.min(1, (mins - start) / (end - start)));
  const nx = 0.14 + t * 0.72; // kiri (timur) -> kanan (barat)
  const elevation = Math.sin(t * Math.PI); // 0 di ufuk, 1 di puncak tengah hari
  const ny = 0.50 - elevation * 0.37; // 0.50 dekat pegunungan, 0.13 di langit atas
  const warmth = 1 - Math.pow(elevation, 0.75); // hangat saat fajar/senja, jernih saat siang
  return { visible: true, nx, ny, elevation, warmth, t };
}

/**
 * Posisi bulan di langit malam (18:30 -> 04:30), diselaraskan lembut agar
 * pengguna selalu bisa menyaksikan fase bulan hari ini saat malam.
 */
export function getMoonArc(date = new Date(), phaseOverride = null) {
  let mins = date.getHours() * 60 + date.getMinutes();
  const isNight = phaseOverride ? phaseOverride === "malam" : (mins >= 1110 || mins < 270);
  const isTwilight = phaseOverride ? (phaseOverride === "fajar" || phaseOverride === "senja") : ((mins >= 270 && mins < 370) || (mins >= 1030 && mins < 1110));

  if (!isNight && !isTwilight) {
    return { visible: false, nx: 0.76, ny: 0.22, alpha: 0 };
  }

  let nightMins = mins >= 1110 ? mins - 1110 : mins + 330; // 0..600 (18:30 -> 04:30)
  if (phaseOverride === "malam" && !(mins >= 1110 || mins < 270)) nightMins = 240;
  if (phaseOverride === "fajar") return { visible: true, nx: 0.78, ny: 0.21, alpha: 0.42 };
  if (phaseOverride === "senja") return { visible: true, nx: 0.79, ny: 0.22, alpha: 0.36 };

  const t = Math.max(0, Math.min(1, nightMins / 600));
  // Lintas melengkung anggun di langit kiri-atas -> kanan-atas sambil menghindari area ikon tengah
  const nx = t < 0.5 ? 0.18 + t * 0.16 : 0.66 + (t - 0.5) * 0.30;
  const ny = 0.24 - Math.sin(t * Math.PI) * 0.06;
  return { visible: true, nx, ny, alpha: 1 };
}

/**
 * Membuat elemen SVG mini cakram fase bulan akurat untuk #weatherPopover (dan Observatorium).
 */
export function createMoonPhaseSvg(moonInfo, size = 28) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 32 32");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("aria-hidden", "true");

  const r = 13;
  const cx = 16;
  const cy = 16;

  // Sisi gelap bulan (earthshine halus)
  const bg = document.createElementNS(ns, "circle");
  bg.setAttribute("cx", String(cx));
  bg.setAttribute("cy", String(cy));
  bg.setAttribute("r", String(r));
  bg.setAttribute("fill", "rgba(18, 28, 52, 0.78)");
  bg.setAttribute("stroke", "rgba(218, 236, 255, 0.55)");
  bg.setAttribute("stroke-width", "1.1");
  svg.append(bg);

  const p = moonInfo.phase;
  if (p > 0.015 && p < 0.985) {
    // Bentuk terminator akurat: setengah lingkaran luar + kurva elips bagian dalam
    const waxing = p <= 0.5;
    const rx = Math.abs(Math.cos(p * Math.PI * 2)) * r;
    // sweep setengah lingkaran luar: waxing -> sisi kanan (1), waning -> sisi kiri (0)
    const outerSweep = waxing ? 1 : 0;
    // sweep kurva terminator: gibbous melengkung keluar, crescent melengkung masuk
    const isGibbous = p > 0.25 && p < 0.75;
    const innerSweep = waxing ? (isGibbous ? 1 : 0) : (isGibbous ? 0 : 1);

    const d = [
      `M ${cx} ${cy - r}`,
      `A ${r} ${r} 0 0 ${outerSweep} ${cx} ${cy + r}`,
      `A ${rx.toFixed(2)} ${r} 0 0 ${innerSweep} ${cx} ${cy - r}`,
      "Z"
    ].join(" ");

    const lit = document.createElementNS(ns, "path");
    lit.setAttribute("d", d);
    lit.setAttribute("fill", "#F5F2E6");
    svg.append(lit);
  }

  return svg;
}
