/**
 * Nebulora — Ikon Vektor Garis Tipis (Line-Art SVG)
 * Mengikuti gaya Lucide Icons (ISC) dan lembar referensi resmi Drive:
 * - 01_Ikon_Profil_4_Waktu_Nebulora.jpg
 * - 01_Pill_Cuaca_Jam_Laptop_HP_4_Waktu_Nebulora.jpg
 * - 01_Tombol_Ruang_Belajar_4_Waktu_Nebulora.jpg
 */

const SVG_NS = "http://www.w3.org/2000/svg";

const ICON_PATHS = {
  // Siluet profil bulat persis referensi 01_Ikon_Profil_4_Waktu_Nebulora.jpg
  user: `<circle cx="12" cy="8.2" r="3.8"/><path d="M5.2 19.2c0-3.3 3-5.6 6.8-5.6s6.8 2.3 6.8 5.6a.9.9 0 0 1-.9.9H6.1a.9.9 0 0 1-.9-.9Z"/>`,
  atlas: `<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z"/><path d="M9 4v14M15 6v14"/>`,
  timer: `<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.6 2.2M9.5 2h5M12 2v3"/>`,
  journal: `<path d="M5 4.5A2 2 0 0 1 7 2.5h10a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-15Z"/><path d="M9 7.5h6M9 11.5h6M9 15.5h3.5"/>`,
  eye: `<path d="M2 12s3.6-6.8 10-6.8S22 12 22 12s-3.6 6.8-10 6.8S2 12 2 12Z"/><circle cx="12" cy="12" r="2.9"/>`,
  eyeOff: `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><path d="M2 2l20 20"/>`,
  settings: `<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09c-.66 0-1.25.4-1.51 1Z"/>`,

  // Cuaca (sesuai 01_Pill_Cuaca_Jam_Laptop_HP_4_Waktu_Nebulora.jpg)
  sun: `<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>`,
  sunrise: `<path d="M12 3v5M9.5 5.5 12 3l2.5 2.5M4.5 14l1.4 1.4M19.5 14l-1.4 1.4M3 18h18M7.5 18a4.5 4.5 0 0 1 9 0M7 21h10"/>`,
  sunset: `<path d="M12 3v5M9.5 6.2 12 8.7l2.5-2.5M4.5 13.5l1.4 1.4M19.5 13.5l-1.4 1.4M3 17.5h18M7.5 17.5a4.5 4.5 0 0 1 9 0M6 20.5c1.5-.8 3-.8 4.5 0s3 .8 4.5 0 3-.8 3 0"/>`,
  partlyCloudy: `<path d="M12 3.2v1.6M5.8 5.8l1.2 1.2M18.2 5.8 17 7M3.5 11.5h1.5"/><path d="M9.5 11.6a3.5 3.5 0 0 1 6.7-1.1"/><path d="M7.8 18.8h8.9a3.2 3.2 0 0 0 .3-6.4 4.5 4.5 0 0 0-8.6-1.2 3.8 3.8 0 0 0-.6 7.6Z"/>`,
  moonStars: `<path d="M19.5 14.2A7.6 7.6 0 0 1 9.8 4.5a7.8 7.8 0 1 0 9.7 9.7Z"/><path d="M16.5 4.8v2.4M15.3 6h2.4M19.5 8.8v1.4M18.8 9.5h1.4"/>`,
  cloud: `<path d="M7.2 18.5h9.6a3.7 3.7 0 0 0 .4-7.4 5 5 0 0 0-9.6-1.4 4.2 4.2 0 0 0-.4 8.8Z"/>`,
  fog: `<path d="M7.2 14h9.6a3.4 3.4 0 0 0 .3-6.8 4.6 4.6 0 0 0-8.8-1.1A3.9 3.9 0 0 0 7.2 14Z"/><path d="M4.5 17.5h15M6.5 20.5h11"/>`,
  rain: `<path d="M7.2 14.2h9.6a3.4 3.4 0 0 0 .3-6.8 4.6 4.6 0 0 0-8.8-1.1 3.9 3.9 0 0 0-.1 7.9Z"/><path d="M8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3"/>`,
  storm: `<path d="M7.2 13.8h9.6a3.3 3.3 0 0 0 .3-6.6 4.5 4.5 0 0 0-8.6-1.1 3.8 3.8 0 0 0-1.3 7.7Z"/><path d="M12.8 14.8l-2.3 3.7h3l-1.8 3.3"/>`,

  // Portal & Aksi UI
  sparkle: `<path d="M12 3.2c.6 4.2 4.6 8.2 8.8 8.8-4.2.6-8.2 4.6-8.8 8.8-.6-4.2-4.6-8.2-8.8-8.8 4.2-.6 8.2-4.6 8.8-8.8Z"/>`,
  nebula: `<path d="M12 4.5a7.5 7.5 0 1 0 7.5 7.5"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(-24 12 12)"/><circle cx="12" cy="12" r="2.2"/>`,
  book: `<path d="M3.5 5.5a2.5 2.5 0 0 1 2.5-2.5H12v17H6a2.5 2.5 0 0 0-2.5 2V5.5Z"/><path d="M20.5 5.5A2.5 2.5 0 0 0 18 3h-6v17h6a2.5 2.5 0 0 1 2.5 2V5.5Z"/>`,
  mountain: `<path d="m3 18 6-9 4 5.5 3-4.5 5 8H3Z"/><circle cx="17" cy="6.5" r="1.8"/>`,
  compass: `<circle cx="12" cy="12" r="8.5"/><path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4 5.4-2.2Z"/>`,
  feather: `<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><path d="M16 8 2 22M17.5 15H9"/>`,
  heart: `<path d="M12 20.2s-7.5-4.6-7.5-10.1a4.3 4.3 0 0 1 7.5-2.8 4.3 4.3 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1Z"/>`,
  heartFill: `<path fill="currentColor" d="M12 20.2s-7.5-4.6-7.5-10.1a4.3 4.3 0 0 1 7.5-2.8 4.3 4.3 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1Z"/>`,
  shuffle: `<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>`,
  copy: `<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>`,
  bell: `<path d="M6 8.5a6 6 0 0 1 12 0c0 6.2 2.5 7.5 2.5 7.5h-17S6 14.7 6 8.5Z"/><path d="M10.3 19.5a2 2 0 0 0 3.4 0"/>`,
  bellOff: `<path d="M13.73 21a2 2 0 0 1-3.46 0M18.63 13A17.89 17.89 0 0 1 18 8M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14M18 8a6 6 0 0 0-9.33-5M2 2l20 20"/>`,
  stop: `<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>`,
  lock: `<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>`,
  mosque: `<path d="M4 20h16M6 20v-7a6 6 0 0 1 12 0v7M12 7V4M11 4.5h2M9.5 20v-3.5a2.5 2.5 0 0 1 5 0V20"/>`,
  refresh: `<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v5.5h-5.5"/>`,
  check: `<path d="M20 6 9 17l-5-5"/>`,
  info: `<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>`,
  alert: `<path d="M12 3.5 2.8 19.5h18.4L12 3.5Z"/><path d="M12 9.5v4.5M12 17h.01"/>`,
  lantern: `<path d="M9 5h6M10 2.5h4M8 8.5h8l1 8.5H7l1-8.5Z"/><path d="M9 21h6M12 11.5v3"/>`,
  flower: `<circle cx="12" cy="12" r="2.3"/><path d="M12 4.5a3 3 0 0 1 2.2 5M19.5 12a3 3 0 0 1-5 2.2M12 19.5a3 3 0 0 1-2.2-5M4.5 12a3 3 0 0 1 5-2.2"/>`,
  leaf: `<path d="M19 5c-7 0-12.5 3.5-13.5 11.5C13.5 15.5 18 11 19 5Z"/><path d="M4.5 19.5c2.2-3 5.2-5.8 9-8"/>`,
  flame: `<path d="M12 3.5c2.5 3.2 5.5 5.4 5.5 9.2a5.5 5.5 0 0 1-11 0c0-2.5 1.3-4.2 2.4-5.4.3 1.4 1.1 2.2 1.8 2.2-.3-2.3.3-4.2 1.3-6Z"/>`,
  star: `<path d="m12 3.5 2.5 5.2 5.8.8-4.2 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.2-4 5.8-.8L12 3.5Z"/>`,
  flag: `<path d="M5 21V4M5 4h11l-1.8 4L16 12H5"/>`,
  shield: `<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Z"/>`,
  dove: `<path d="M20 8c-2 0-3.5 1-4.8 2.6L12 14l-5.5-2.5L4 14l4.5 2.5L7 20l4.5-2 2.5 1.5c2.6-2.4 5-6.2 6-11.5Z"/>`,
  camera: `<path d="M21 18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3.2l1.6-2.2h4.4L15.8 7H19a2 2 0 0 1 2 2Z"/><circle cx="12" cy="13.2" r="3.4"/>`,
  edit: `<path d="M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z"/>`,
  save: `<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8M7 3v5h8"/>`,
  // 4 ikon mood yang berbeda tegas (bukan wajah serupa)
  moodCalm: `<path d="M19 5c-7 0-12.5 3.5-13.5 11.5C13.5 15.5 18 11 19 5Z"/><path d="M4.5 19.5c2.2-3 5.2-5.8 9-8"/>`,
  moodHappy: `<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>`,
  moodFocus: `<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>`,
  moodTired: `<path d="M19.5 14.5A7.4 7.4 0 0 1 9.5 4.5a7.7 7.7 0 1 0 10 10Z"/>`,
  grid: `<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>`
};

export function createIcon(name, size = 18, className = "") {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.7");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  if (className) svg.setAttribute("class", className);
  svg.innerHTML = ICON_PATHS[name] || ICON_PATHS.sparkle;
  return svg;
}

export function setIcon(container, name, size = 18, className = "") {
  if (!container) return;
  container.replaceChildren(createIcon(name, size, className));
}

export function getPhaseIconName(phase) {
  if (phase === "fajar") return "partlyCloudy";
  if (phase === "siang") return "sun";
  if (phase === "senja") return "sunset";
  return "moonStars";
}

// Ikon portal terikat ke identitas ruang (konsisten di semua 4 fase waktu)
export function getPortalIconName(_phase, idx) {
  if (idx === 0) return "sparkle";
  if (idx === 1) return "book";
  if (idx === 2) return "mountain";
  if (idx === 3) return "compass";
  return "feather";
}

export default createIcon;
