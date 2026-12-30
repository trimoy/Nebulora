import quotes, { QUOTE_CATEGORIES } from "./quotes.js";
import { getTodaySpecialEvent, getUpcomingSpecialEvents } from "./events.js";
import { getTypographyStyle, getStyleClasses } from "./typography.js";
import { createIcon, setIcon, getPhaseIconName, getPortalIconName } from "./icons.js";

/* =========================================================
   NEBULORA — RUANG UTAMA (FIDELITAS PENUH ASET DRIVE)
   ========================================================= */

const STORAGE_KEY = "nebulora_state_v1";
const WEATHER_CACHE_KEY = "nebulora_weather_cache_v1";
const PRAYER_CACHE_KEY = "nebulora_prayer_cache_v1";
const RING_CIRCUMFERENCE = 2 * Math.PI * 78;

const CITIES = [
  { id: "jakarta", name: "Jakarta", country: "ID", lat: -6.2088, lon: 106.8456, tz: "Asia/Jakarta" },
  { id: "bandung", name: "Bandung", country: "ID", lat: -6.9175, lon: 107.6191, tz: "Asia/Jakarta" },
  { id: "yogyakarta", name: "Yogyakarta", country: "ID", lat: -7.7956, lon: 110.3695, tz: "Asia/Jakarta" },
  { id: "semarang", name: "Semarang", country: "ID", lat: -6.9667, lon: 110.4167, tz: "Asia/Jakarta" },
  { id: "surabaya", name: "Surabaya", country: "ID", lat: -7.2575, lon: 112.7521, tz: "Asia/Jakarta" },
  { id: "denpasar", name: "Denpasar", country: "ID", lat: -8.6705, lon: 115.2126, tz: "Asia/Makassar" },
  { id: "makassar", name: "Makassar", country: "ID", lat: -5.1477, lon: 119.4327, tz: "Asia/Makassar" },
  { id: "medan", name: "Medan", country: "ID", lat: 3.5952, lon: 98.6722, tz: "Asia/Jakarta" },
  { id: "auto", name: "Lokasi Otomatis (GPS)", country: "ID", lat: -6.2088, lon: 106.8456, tz: "Asia/Jakarta" }
];

const PHASE_META = {
  fajar: { label: "Fajar", greeting: "Selamat fajar", symbolIcon: "sunrise", weatherIcon: "partlyCloudy", temp: 24, themeColor: "#6C567C", range: "04:30 – 07:00", nextPhase: "siang", nextHour: 7, nextMin: 0 },
  siang: { label: "Siang", greeting: "Selamat siang", symbolIcon: "sun", weatherIcon: "sun", temp: 28, themeColor: "#DCEEEB", range: "07:00 – 16:30", nextPhase: "senja", nextHour: 16, nextMin: 30 },
  senja: { label: "Senja", greeting: "Selamat senja", symbolIcon: "sunset", weatherIcon: "sunset", temp: 26, themeColor: "#6C4256", range: "16:30 – 18:30", nextPhase: "malam", nextHour: 18, nextMin: 30 },
  malam: { label: "Malam", greeting: "Selamat malam", symbolIcon: "moonStars", weatherIcon: "moonStars", temp: 23, themeColor: "#0B1026", range: "18:30 – 04:30", nextPhase: "fajar", nextHour: 4, nextMin: 30 }
};

const defaultState = {
  name: "Penjelajah",
  avatar: "",
  phaseChoice: "auto",
  cityId: "jakarta",
  motion: true,
  weather: true,
  ambient: false,
  specialAudio: true,
  volume: 70,
  azan: false,
  streak: 1,
  lastVisit: "",
  lastSessionDate: "",
  weekKey: "",
  weeklyMinutes: [0, 0, 0, 0, 0, 0, 0],
  sessionsToday: 0,
  totalSessions: 0,
  totalMinutes: 0,
  visitedPhases: [],
  exploredRooms: [],
  favoriteQuotes: [],
  journal: [],
  lastAzanKey: ""
};

/* ---------- Utilitas Tanggal & State ---------- */
function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getMondayDayIndex(date = new Date()) {
  return (date.getDay() + 6) % 7;
}

function getWeekKey(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - getMondayDayIndex(d));
  return localDateKey(d);
}

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    const merged = { ...defaultState, ...(raw && typeof raw === "object" ? raw : {}) };
    if (!Array.isArray(merged.weeklyMinutes) || merged.weeklyMinutes.length !== 7) merged.weeklyMinutes = [0, 0, 0, 0, 0, 0, 0];
    if (!Array.isArray(merged.visitedPhases)) merged.visitedPhases = [];
    if (!Array.isArray(merged.exploredRooms)) merged.exploredRooms = [];
    if (!Array.isArray(merged.favoriteQuotes)) merged.favoriteQuotes = [];
    if (!Array.isArray(merged.journal)) merged.journal = [];
    const vol = Number(merged.volume);
    merged.volume = Number.isFinite(vol) ? Math.min(100, Math.max(0, Math.round(vol))) : 70;
    return merged;
  } catch {
    return { ...defaultState, weeklyMinutes: [0, 0, 0, 0, 0, 0, 0], visitedPhases: [], exploredRooms: [], favoriteQuotes: [], journal: [] };
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    showNotif("alert", "Penyimpanan lokal hampir penuh. Coba ganti avatar lebih kecil.");
  }
}

function syncDailyAndWeeklyState() {
  const today = localDateKey();
  const currentWeek = getWeekKey();

  if (state.lastVisit !== today) {
    if (state.lastVisit) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      state.streak = state.lastVisit === localDateKey(yesterday) ? state.streak + 1 : 1;
    } else {
      state.streak = Math.max(1, state.streak || 1);
    }
    state.lastVisit = today;
  }
  if (state.lastSessionDate !== today) {
    state.sessionsToday = 0;
    state.lastSessionDate = today;
  }
  if (state.weekKey !== currentWeek) {
    state.weekKey = currentWeek;
    state.weeklyMinutes = [0, 0, 0, 0, 0, 0, 0];
  }
  saveState();
}

let state = loadState();
syncDailyAndWeeklyState();

let activePhase = "malam";
let activeWeather = null;
let prayerTimesToday = null;
let notifTimeout = null;
let audioCtx = null;
let ambientNodes = null;
let currentParticleMode = "star";
let isRaining = false;
const todayEvent = getTodaySpecialEvent();

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else if (k.startsWith("data-")) node.setAttribute(k, v);
    else if (k === "ariaLabel") node.setAttribute("aria-label", v);
    else if (k === "title") node.title = v;
    else if (k === "type") node.type = v;
    else node.setAttribute(k, v);
  }
  for (const child of children) {
    if (child != null) node.append(child);
  }
  return node;
}

/* ---------- Inisialisasi Ikon Vektor Statis ---------- */
function initStaticIcons() {
  setIcon(document.getElementById("quoteShuffleBtn"), "shuffle", 13);
  setIcon(document.getElementById("quoteCopyBtn"), "copy", 13);
  setIcon(document.getElementById("wpRefreshBtn"), "refresh", 15);
  setIcon(document.getElementById("editNameBtn"), "edit", 14);
  setIcon(document.getElementById("timerReset"), "refresh", 16);
  setIcon(document.getElementById("timerMute"), timerMuted ? "bellOff" : "bell", 16);
  document.getElementById("avatarUploadIcon").append(createIcon("camera", 13));

  document.querySelectorAll(".mood-btn").forEach((btn) => {
    setIcon(btn, btn.dataset.icon || "moodCalm", 19);
  });
}

/* ---------- Notifikasi Mengambang ---------- */
function showNotif(iconName, text, duration = 5500) {
  const box = document.getElementById("floatingNotif");
  setIcon(document.getElementById("notifIcon"), iconName || "info", 17);
  document.getElementById("notifText").textContent = text;
  box.classList.add("is-visible");
  clearTimeout(notifTimeout);
  if (duration > 0) {
    notifTimeout = setTimeout(() => box.classList.remove("is-visible"), duration);
  }
}
document.getElementById("notifClose").addEventListener("click", () => {
  document.getElementById("floatingNotif").classList.remove("is-visible");
});

/* ---------- Transisi Portal Logo (05_Storyboard_Transisi_Logo_Nebulora.jpg) ---------- */
function playLogoPortalOverlay(callback) {
  const overlay = document.getElementById("portalOverlay");
  if (!state.motion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    if (callback) callback();
    return;
  }
  overlay.classList.remove("is-active");
  void overlay.offsetWidth;
  overlay.classList.add("is-active");
  setTimeout(() => {
    if (callback) callback();
  }, 460);
  setTimeout(() => {
    overlay.classList.remove("is-active");
  }, 880);
}

document.getElementById("brandHome").addEventListener("click", (e) => {
  e.preventDefault();
  playLogoPortalOverlay(() => {
    closeAllDialogs();
    renderQuote(Math.floor(Date.now() / 86400000) % quotes.length, true);
  });
});

/* ---------- Animasi Top-Layer <dialog> ---------- */
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) return false;
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  supportsDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay());
}

async function closeTopLayer(dialog) {
  if (!dialog || !dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute("data-closing", "");
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 420))
      ]);
    }
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
  }
  dialog.close();
}

function closeAllDialogs(exceptId = null) {
  document.querySelectorAll("dialog.glass-dialog[open]").forEach((d) => {
    if (d.id !== exceptId) closeTopLayer(d);
  });
}

function openPanel(id, atlasLevel = "home") {
  closeAllDialogs(id);
  const dialog = document.getElementById(id);
  if (!dialog) return;
  dialog.removeAttribute("data-closing");
  if (!dialog.open) dialog.showModal();

  if (id === "panelAtlas") renderAtlas(atlasLevel);
  if (id === "panelProfil") renderProfile();
  if (id === "panelPerpustakaan") renderLibrary();
  if (id === "panelGaleri") renderGallery();
  if (id === "panelObservatorium") renderObservatorium();
  if (id === "panelJurnal") renderJournal();
}

document.querySelectorAll("dialog.glass-dialog").forEach((dialog) => {
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeTopLayer(dialog);
  });
  dialog.addEventListener("click", (e) => {
    if (e.target.hasAttribute("data-close") || e.target.closest("[data-close]")) {
      closeTopLayer(dialog);
      return;
    }
    const rect = dialog.getBoundingClientRect();
    const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
    if (e.target === dialog && !inside) closeTopLayer(dialog);
  });
});

/* Top-right orb click ripple (03_Storyboard_Transisi_Panel_Profil_Nebulora.jpg) */
document.querySelectorAll("[data-panel]").forEach((btn) => {
  btn.addEventListener("click", () => {
    btn.classList.remove("is-rippling");
    void btn.offsetWidth;
    btn.classList.add("is-rippling");
    setTimeout(() => btn.classList.remove("is-rippling"), 620);
    openPanel(btn.dataset.panel);
  });
});

/* ---------- 1. Tema 4 Waktu & Background Crossfade ---------- */
let bgActiveSlot = "A";
let currentBgUrl = "";

function getAutoPhase(date = new Date()) {
  const mins = date.getHours() * 60 + date.getMinutes();
  if (mins >= 270 && mins < 420) return "fajar";
  if (mins >= 420 && mins < 990) return "siang";
  if (mins >= 990 && mins < 1110) return "senja";
  return "malam";
}

function preloadPhaseImages() {
  const device = window.matchMedia("(max-width: 640px)").matches ? "mobile" : "desktop";
  ["fajar", "siang", "senja", "malam"].forEach((phase, idx) => {
    setTimeout(() => {
      const img = new Image();
      img.src = `./assets/bg/bg-${phase}-${device}.jpg`;
    }, idx * 250);
  });
}

function setBackgroundCrossfade(url) {
  if (url === currentBgUrl) return;
  currentBgUrl = url;
  const layerA = document.getElementById("bgLayerA");
  const layerB = document.getElementById("bgLayerB");
  const incoming = bgActiveSlot === "A" ? layerB : layerA;
  const outgoing = bgActiveSlot === "A" ? layerA : layerB;
  incoming.style.backgroundImage = `url('${url}')`;
  incoming.classList.add("is-active");
  outgoing.classList.remove("is-active");
  bgActiveSlot = bgActiveSlot === "A" ? "B" : "A";
}

function applyPhaseAndClock() {
  const now = new Date();
  const phase = state.phaseChoice === "auto" ? getAutoPhase(now) : state.phaseChoice;
  const phaseChanged = phase !== activePhase;
  activePhase = phase;

  if (!state.visitedPhases.includes(phase)) {
    state.visitedPhases.push(phase);
    saveState();
  }

  const meta = PHASE_META[phase] || PHASE_META.malam;
  document.documentElement.setAttribute("data-phase", phase);
  const themeMeta = document.getElementById("metaThemeColor");
  if (themeMeta) themeMeta.setAttribute("content", meta.themeColor);

  const device = window.matchMedia("(max-width: 640px)").matches ? "mobile" : "desktop";
  setBackgroundCrossfade(`./assets/bg/bg-${phase}-${device}.jpg`);

  setIcon(document.getElementById("phaseSymbol"), meta.symbolIcon, 24);
  const dateText = now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const timeText = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  document.getElementById("greetingLine").textContent = `${meta.greeting}, ${state.name} · ${dateText}`;
  document.getElementById("journalDateLabel").textContent = dateText;

  updateWeatherUI(timeText);
  renderPortalCarousel();
  if (phaseChanged && state.ambient) {
    toggleAmbientSound(false);
    toggleAmbientSound(true);
  }
  checkAzanSchedule(now);
}

/* ---------- 2. Cuaca Live (Open-Meteo + Fallback) ---------- */
function wmoToInfo(code, phase) {
  if (code === 0) return { label: "Cerah", icon: phase === "malam" ? "moonStars" : phase === "senja" ? "sunset" : "sun", rain: false };
  if ([1, 2].includes(code)) return { label: "Cerah Berawan", icon: phase === "malam" ? "moonStars" : "partlyCloudy", rain: false };
  if (code === 3) return { label: "Berawan", icon: "cloud", rain: false };
  if ([45, 48].includes(code)) return { label: "Berkabut", icon: "fog", rain: false };
  if ([51, 53, 55, 56, 57, 61, 63, 65, 80, 81, 82].includes(code)) return { label: "Hujan", icon: "rain", rain: true };
  if ([95, 96, 99].includes(code)) return { label: "Badai Petir", icon: "storm", rain: true };
  return { label: "Berawan", icon: getPhaseIconName(phase), rain: false };
}

function getSelectedCity() {
  return CITIES.find((c) => c.id === state.cityId) || CITIES[0];
}

function populateCitySelects() {
  ["citySelect", "wpCitySelect"].forEach((id) => {
    const select = document.getElementById(id);
    if (!select) return;
    select.replaceChildren();
    CITIES.forEach((city) => {
      const opt = el("option", { value: city.id, text: city.id === "auto" ? city.name : `${city.name}, ${city.country}` });
      if (city.id === state.cityId) opt.selected = true;
      select.append(opt);
    });
  });
}

async function resolveCoordinates(city) {
  if (city.id !== "auto" || !("geolocation" in navigator)) {
    return { lat: city.lat, lon: city.lon, name: city.name };
  }
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude, name: "Lokasimu" }),
      () => resolve({ lat: CITIES[0].lat, lon: CITIES[0].lon, name: CITIES[0].name }),
      { timeout: 6000 }
    );
  });
}

async function fetchWeather(force = false) {
  const pill = document.getElementById("weatherPill");
  if (!state.weather) {
    isRaining = false;
    updateWeatherUI();
    return;
  }
  const city = getSelectedCity();
  if (!force) {
    try {
      const cached = JSON.parse(localStorage.getItem(WEATHER_CACHE_KEY) || "null");
      if (cached && cached.cityId === city.id && Date.now() - cached.ts < 30 * 60 * 1000) {
        activeWeather = cached.data;
        isRaining = Boolean(activeWeather.rain);
        updateWeatherUI();
        return;
      }
    } catch {}
  }

  try {
    pill.setAttribute("aria-busy", "true");
    const coords = await resolveCoordinates(city);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("weather fetch failed");
    const json = await res.json();
    const cur = json.current || {};
    const daily = json.daily || {};
    const info = wmoToInfo(Number(cur.weather_code ?? 1), activePhase);
    activeWeather = {
      city: `${coords.name}, ${city.country}`,
      temp: Math.round(cur.temperature_2m ?? PHASE_META[activePhase].temp),
      feelsLike: Math.round(cur.apparent_temperature ?? cur.temperature_2m ?? 26),
      humidity: Math.round(cur.relative_humidity_2m ?? 72),
      wind: Math.round(cur.wind_speed_10m ?? 10),
      min: Math.round(daily.temperature_2m_min?.[0] ?? 24),
      max: Math.round(daily.temperature_2m_max?.[0] ?? 31),
      code: Number(cur.weather_code ?? 1),
      label: info.label,
      rain: info.rain
    };
    isRaining = info.rain;
    localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify({ cityId: city.id, ts: Date.now(), data: activeWeather }));
    updateWeatherUI();
  } catch {
    activeWeather = null;
    isRaining = false;
    updateWeatherUI();
  } finally {
    pill.removeAttribute("aria-busy");
  }
}

function updateWeatherUI(timeText) {
  const now = new Date();
  const clock = timeText || now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  const isMobile = window.matchMedia("(max-width: 640px)").matches;
  const meta = PHASE_META[activePhase] || PHASE_META.malam;
  const city = getSelectedCity();

  if (state.weather && activeWeather) {
    const info = wmoToInfo(activeWeather.code, activePhase);
    setIcon(document.getElementById("weatherIcon"), info.icon, 18);
    // Format desktop & HP sesuai 01_Pill_Cuaca_Jam_Laptop_HP_4_Waktu_Nebulora.jpg
    document.getElementById("weatherSummary").textContent = isMobile
      ? `${activeWeather.temp}°C · ${clock} · ${meta.label}`
      : `${info.label} · ${activeWeather.temp}°C · ${meta.label} · ${clock}`;
    document.getElementById("wpCity").textContent = activeWeather.city;
    document.getElementById("wpCond").textContent = `${info.label} · Terasa ${activeWeather.feelsLike}°C`;
    document.getElementById("wpTempRange").textContent = `${activeWeather.min}° – ${activeWeather.max}°C`;
    document.getElementById("wpHumidity").textContent = `${activeWeather.humidity}%`;
    document.getElementById("wpWind").textContent = `${activeWeather.wind} km/j`;
  } else {
    setIcon(document.getElementById("weatherIcon"), meta.weatherIcon, 18);
    document.getElementById("weatherSummary").textContent = !state.weather
      ? `${meta.label} · ${clock}`
      : isMobile
        ? `${meta.temp}°C · ${clock} · ${meta.label}`
        : `Cerah · ${meta.temp}°C · ${meta.label} · ${clock}`;
    document.getElementById("wpCity").textContent = `${city.name === "Lokasi Otomatis (GPS)" ? "Jakarta" : city.name}, ID`;
    document.getElementById("wpCond").textContent = state.weather ? `Mode offline · Estimasi fase ${meta.label}` : "Cuaca dinonaktifkan di Pengaturan";
    document.getElementById("wpTempRange").textContent = `${meta.temp - 2}° – ${meta.temp + 4}°C`;
    document.getElementById("wpHumidity").textContent = "72%";
    document.getElementById("wpWind").textContent = "10 km/j";
  }

  const nextMeta = PHASE_META[meta.nextPhase];
  document.getElementById("wpNextPhase").textContent = `${nextMeta.label} mulai ${String(meta.nextHour).padStart(2, "0")}:${String(meta.nextMin || 0).padStart(2, "0")}`;
}

document.getElementById("wpRefreshBtn").addEventListener("click", () => {
  fetchWeather(true);
  showNotif("refresh", "Memperbarui informasi cuaca...");
});

document.getElementById("wpOpenObsBtn").addEventListener("click", () => {
  const pop = document.getElementById("weatherPopover");
  if (pop && typeof pop.hidePopover === "function") pop.hidePopover();
  openPanel("panelObservatorium");
});

/* ---------- 3. Jadwal Salat & Azan ---------- */
function getFallbackPrayerTimes() {
  return { Fajr: "04:35", Dhuhr: "11:55", Asr: "15:18", Maghrib: "17:58", Isha: "19:12" };
}

async function fetchPrayerTimes(force = false) {
  const today = localDateKey();
  const city = getSelectedCity();
  if (!force) {
    try {
      const cached = JSON.parse(localStorage.getItem(PRAYER_CACHE_KEY) || "null");
      if (cached && cached.date === today && cached.cityId === city.id) {
        prayerTimesToday = cached.timings;
        return;
      }
    } catch {}
  }
  try {
    const coords = await resolveCoordinates(city);
    const url = `https://api.aladhan.com/v1/timings?latitude=${coords.lat}&longitude=${coords.lon}&method=20`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("prayer fetch failed");
    const json = await res.json();
    const t = json?.data?.timings;
    if (!t) throw new Error("empty timings");
    prayerTimesToday = {
      Fajr: t.Fajr.slice(0, 5),
      Dhuhr: t.Dhuhr.slice(0, 5),
      Asr: t.Asr.slice(0, 5),
      Maghrib: t.Maghrib.slice(0, 5),
      Isha: t.Isha.slice(0, 5)
    };
    localStorage.setItem(PRAYER_CACHE_KEY, JSON.stringify({ date: today, cityId: city.id, timings: prayerTimesToday }));
  } catch {
    prayerTimesToday = null;
  }
}

const PRAYER_LABELS = [
  ["Fajr", "Subuh"],
  ["Dhuhr", "Dzuhur"],
  ["Asr", "Ashar"],
  ["Maghrib", "Maghrib"],
  ["Isha", "Isya"]
];

function checkAzanSchedule(now = new Date()) {
  if (!state.azan) return;
  const times = prayerTimesToday || getFallbackPrayerTimes();
  const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const today = localDateKey(now);
  for (const [key, label] of PRAYER_LABELS) {
    if (times[key] === hhmm) {
      const eventKey = `${today}-${key}`;
      if (state.lastAzanKey !== eventKey) {
        state.lastAzanKey = eventKey;
        saveState();
        triggerAzan(`Waktu salat ${label} telah tiba (${hhmm}).`);
      }
      break;
    }
  }
}

function triggerAzan(message = "Tes Suara Azan · Nebulora") {
  const audio = document.getElementById("azanAudio");
  showNotif("mosque", message, 9000);
  audio.currentTime = 0;
  audio.play().catch(() => {
    showNotif("info", "Klik layar sekali untuk mengizinkan pemutaran ./assets/audio/azan.mp3");
  });
}

/* ---------- 4. Kutipan (100 Entri) & 105 Gaya Tipografi ---------- */
let currentQuoteIndex = Math.floor(Date.now() / 86400000) % quotes.length;
let libraryCategory = "Semua";

function buildQuoteFragment(text, accentKeyword) {
  const frag = document.createDocumentFragment();
  frag.append(document.createTextNode("“"));
  if (accentKeyword && text.includes(accentKeyword)) {
    const idx = text.indexOf(accentKeyword);
    frag.append(document.createTextNode(text.slice(0, idx)));
    frag.append(el("span", { class: "accent-word", text: accentKeyword }));
    frag.append(document.createTextNode(text.slice(idx + accentKeyword.length)));
  } else {
    frag.append(document.createTextNode(text));
  }
  frag.append(document.createTextNode("”"));
  return frag;
}

function renderQuote(index = currentQuoteIndex, animate = false) {
  currentQuoteIndex = ((index % quotes.length) + quotes.length) % quotes.length;
  const q = quotes[currentQuoteIndex];
  const stage = document.getElementById("quoteStage");
  const style = getTypographyStyle(q.styleId);

  const apply = () => {
    stage.className = `quote-stage ${getStyleClasses(q.styleId)}`;
    const orn = document.getElementById("quoteOrnament");
    if (style.ornament === "orn-star") orn.textContent = "✦";
    else if (style.ornament === "orn-dots") orn.textContent = "·  ·  ·";
    else if (style.ornament === "orn-enso") orn.textContent = "○";
    else orn.textContent = "";

    document.getElementById("quoteText").replaceChildren(buildQuoteFragment(q.text, q.accentKeyword));
    document.getElementById("quoteAuthor").textContent =
      style.ornament === "orn-brackets" ? `[[ ${q.author} ]]` : `— ${q.author} —`;

    const isFav = state.favoriteQuotes.includes(q.id);
    const favBtn = document.getElementById("quoteFavBtn");
    setIcon(favBtn, isFav ? "heartFill" : "heart", 13);
    favBtn.classList.toggle("is-fav", isFav);
    favBtn.setAttribute("aria-label", isFav ? "Hapus dari favorit" : "Simpan ke favorit");

    document.getElementById("quoteStyleBadge").textContent = `#${style.id} · ${style.name}`;
  };

  if (animate) {
    stage.classList.add("is-switching");
    setTimeout(() => {
      apply();
      stage.classList.remove("is-switching");
    }, 180);
  } else {
    apply();
  }
}

document.getElementById("quotePrevBtn").addEventListener("click", () => renderQuote(currentQuoteIndex - 1, true));
document.getElementById("quoteNextBtn").addEventListener("click", () => renderQuote(currentQuoteIndex + 1, true));
document.getElementById("quoteShuffleBtn").addEventListener("click", () => {
  let next = currentQuoteIndex;
  while (quotes.length > 1 && next === currentQuoteIndex) next = Math.floor(Math.random() * quotes.length);
  renderQuote(next, true);
});
document.getElementById("quoteFavBtn").addEventListener("click", () => {
  const q = quotes[currentQuoteIndex];
  const idx = state.favoriteQuotes.indexOf(q.id);
  if (idx >= 0) {
    state.favoriteQuotes.splice(idx, 1);
    showNotif("heart", "Kutipan dihapus dari favorit.", 2400);
  } else {
    state.favoriteQuotes.push(q.id);
    showNotif("heartFill", "Kutipan disimpan ke favorit.", 2400);
  }
  saveState();
  renderQuote(currentQuoteIndex, false);
});
document.getElementById("quoteCopyBtn").addEventListener("click", async () => {
  const q = quotes[currentQuoteIndex];
  try {
    await navigator.clipboard.writeText(`“${q.text}” — ${q.author}`);
    showNotif("copy", "Kutipan disalin ke papan klip.", 2400);
  } catch {
    showNotif("info", "Gagal menyalin otomatis. Pilih teks secara manual.");
  }
});

/* ---------- 5. Perpustakaan Kutipan ---------- */
function renderLibraryFilters() {
  const bar = document.getElementById("libraryFilterBar");
  bar.replaceChildren();
  [...QUOTE_CATEGORIES, "Favorit"].forEach((cat) => {
    const btn = el("button", {
      type: "button",
      class: `seg-pill ${libraryCategory === cat ? "is-active" : ""}`,
      text: cat === "Favorit" ? `Favorit (${state.favoriteQuotes.length})` : cat
    });
    btn.addEventListener("click", () => {
      libraryCategory = cat;
      renderLibrary();
    });
    bar.append(btn);
  });
}

function renderLibrary() {
  renderLibraryFilters();
  const query = (document.getElementById("librarySearch").value || "").trim().toLowerCase();
  const list = document.getElementById("libraryList");
  list.replaceChildren();

  const filtered = quotes.filter((q) => {
    if (libraryCategory === "Favorit" && !state.favoriteQuotes.includes(q.id)) return false;
    if (libraryCategory !== "Semua" && libraryCategory !== "Favorit" && q.category !== libraryCategory) return false;
    if (!query) return true;
    const style = getTypographyStyle(q.styleId);
    return (
      q.text.toLowerCase().includes(query) ||
      q.author.toLowerCase().includes(query) ||
      q.category.toLowerCase().includes(query) ||
      style.name.toLowerCase().includes(query)
    );
  });

  document.getElementById("libraryCountLabel").textContent = `${filtered.length} dari ${quotes.length} kutipan · Batch 1`;
  if (!filtered.length) {
    list.append(el("p", { class: "muted-small text-center", text: "Tidak ada kutipan yang cocok." }));
    return;
  }

  filtered.forEach((q) => {
    const style = getTypographyStyle(q.styleId);
    const isFav = state.favoriteQuotes.includes(q.id);
    const showBtn = el("button", { type: "button", class: "outline-btn mini", text: "Tampilkan" });
    showBtn.addEventListener("click", () => {
      const idx = quotes.findIndex((item) => item.id === q.id);
      renderQuote(idx, true);
      closeTopLayer(document.getElementById("panelPerpustakaan"));
      showNotif("sparkle", `Menampilkan kutipan ${q.author}`, 2600);
    });
    const favBtn = el("button", { type: "button", class: "outline-btn mini", ariaLabel: isFav ? "Hapus favorit" : "Tambah favorit" }, [
      createIcon(isFav ? "heartFill" : "heart", 13)
    ]);
    favBtn.addEventListener("click", () => {
      const pos = state.favoriteQuotes.indexOf(q.id);
      if (pos >= 0) state.favoriteQuotes.splice(pos, 1);
      else state.favoriteQuotes.push(q.id);
      saveState();
      renderLibrary();
      renderQuote(currentQuoteIndex, false);
    });

    list.append(
      el("article", { class: "lib-card" }, [
        el("p", { class: "lib-card-text", text: `“${q.text}”` }),
        el("div", { class: "lib-card-meta" }, [
          el("span", { text: `${q.author} · ${q.category} · #${style.id} ${style.name}` }),
          el("div", { class: "lib-card-actions" }, [favBtn, showBtn])
        ])
      ])
    );
  });
}
document.getElementById("librarySearch").addEventListener("input", renderLibrary);

/* ---------- 6. Portal Carousel (Double-Rim + 3-Wave Ripple) ---------- */
const portals = [
  { title: "RUANG BELAJAR", sub: "Klik untuk masuk", action: () => openPanel("panelAtlas", "belajar") },
  { title: "PERPUSTAKAAN", sub: "100 kutipan terkurasi", action: () => openPanel("panelPerpustakaan") },
  { title: "GALERI ALAM", sub: "Lanskap 4 fase waktu", action: () => openPanel("panelGaleri") },
  { title: "OBSERVATORIUM", sub: "Jadwal salat & kalender", action: () => openPanel("panelObservatorium") },
  { title: "RUANG REFLEKSI", sub: "Jurnal & ketenangan", action: () => openPanel("panelJurnal") }
];
let portalIndex = 0;

function renderPortalCarousel() {
  const p = portals[portalIndex];
  setIcon(document.getElementById("portalIcon"), getPortalIconName(activePhase, portalIndex), 19);
  document.getElementById("portalTitle").textContent = p.title;
  document.getElementById("portalSub").textContent = p.sub;

  const dots = document.getElementById("carouselDots");
  dots.replaceChildren();
  portals.forEach((item, i) => {
    const dot = el("button", { type: "button", class: `carousel-dot ${i === portalIndex ? "is-active" : ""}`, ariaLabel: `Pilih ${item.title}` });
    dot.addEventListener("click", () => {
      portalIndex = i;
      renderPortalCarousel();
    });
    dots.append(dot);
  });
}

function stepPortal(delta) {
  portalIndex = (portalIndex + delta + portals.length) % portals.length;
  renderPortalCarousel();
}

document.getElementById("portalPrev").addEventListener("click", () => stepPortal(-1));
document.getElementById("portalNext").addEventListener("click", () => stepPortal(1));
document.getElementById("portalBtn").addEventListener("click", () => {
  const wrap = document.getElementById("portalBtnWrap");
  const sub = document.getElementById("portalSub");
  const origSub = portals[portalIndex].sub;
  wrap.classList.remove("is-entering");
  void wrap.offsetWidth;
  wrap.classList.add("is-entering");
  sub.textContent = "Transisi masuk...";
  setTimeout(() => {
    portals[portalIndex].action();
    setTimeout(() => {
      wrap.classList.remove("is-entering");
      sub.textContent = origSub;
    }, 300);
  }, 420);
});

let swipeStartX = 0;
const carouselEl = document.getElementById("portalCarousel");
carouselEl.addEventListener("touchstart", (e) => { swipeStartX = e.changedTouches[0].clientX; }, { passive: true });
carouselEl.addEventListener("touchend", (e) => {
  const dx = e.changedTouches[0].clientX - swipeStartX;
  if (Math.abs(dx) > 42) stepPortal(dx < 0 ? 1 : -1);
}, { passive: true });

document.addEventListener("keydown", (e) => {
  const activeTag = document.activeElement?.tagName;
  if (document.querySelector("dialog[open]") || ["INPUT", "TEXTAREA", "SELECT"].includes(activeTag)) return;
  if (e.key === "ArrowLeft") stepPortal(-1);
  if (e.key === "ArrowRight") stepPortal(1);
});

/* ---------- 7. Atlas 2 Tingkat ---------- */
const STUDY_TOPICS = {
  "ilmu-alam": { title: "Ilmu Alam", category: "Alam & Ketenangan", desc: "Memahami harmoni ekosistem, iklim tropis, dan ketenangan belantara Indonesia." },
  kosmos: { title: "Kosmos", category: "Kosmik & Sains", desc: "Menyelami astrofisika, bintang, ruang-waktu, dan rasa ingin tahu ilmiah." },
  sejarah: { title: "Sejarah", category: "Sejarah & Tokoh Dunia", desc: "Menelusuri gagasan tokoh Nusantara dan pemikir dunia lintas generasi." },
  filsafat: { title: "Filsafat", category: "Filsafat & Stoikisme", desc: "Latihan nalar, kendali diri, etika, dan ketenangan batin ala stoikisme." }
};

function updateAtlasProgress() {
  const keys = Object.keys(STUDY_TOPICS);
  const visited = keys.filter((k) => state.exploredRooms.includes(k)).length;
  const pct = Math.round((visited / keys.length) * 100);
  const label = document.getElementById("atlasProgressLabel");
  const fill = document.getElementById("atlasProgressFill");
  if (label) label.textContent = `${visited} / ${keys.length} ruang`;
  if (fill) fill.style.width = `${pct}%`;
}

function renderAtlas(level) {
  const map = document.getElementById("atlasMap");
  const backBtn = document.getElementById("atlasBackBtn");
  const caption = document.getElementById("atlasCaption");
  const preview = document.getElementById("atlasPreview");
  const progressWrap = document.getElementById("atlasProgressWrap");
  map.replaceChildren();
  preview.replaceChildren();
  preview.classList.add("hidden");

  const makeNode = (title, sub, extraClass, onClick) => {
    const btn = el("button", { type: "button", class: `atlas-node ${extraClass || ""}` }, [
      el("strong", { text: title }),
      el("span", { class: "muted-small", text: sub })
    ]);
    btn.addEventListener("click", onClick);
    return btn;
  };

  if (level === "home") {
    backBtn.classList.add("hidden");
    if (progressWrap) progressWrap.classList.add("hidden");
    caption.textContent = "Peta Ruang Utama · Pilih destinasi";
    map.append(
      makeNode("Nebulora", "Beranda Utama", "is-hub", () => closeTopLayer(document.getElementById("panelAtlas"))),
      makeNode("Ruang Belajar", "4 cabang ilmu", "", () => renderAtlas("belajar")),
      makeNode("Perpustakaan", "100 kutipan terverifikasi", "", () => openPanel("panelPerpustakaan")),
      makeNode("Galeri Alam", "Lanskap 4 waktu", "", () => openPanel("panelGaleri")),
      makeNode("Observatorium", "Jadwal salat & kalender", "", () => openPanel("panelObservatorium")),
      makeNode("Ruang Refleksi", "Jurnal & fokus harian", "", () => openPanel("panelJurnal")),
      makeNode("Timer Fokus", "Sesi belajar terukur", "", () => openPanel("panelTimer"))
    );
  } else {
    backBtn.classList.remove("hidden");
    if (progressWrap) {
      progressWrap.classList.remove("hidden");
      updateAtlasProgress();
    }
    caption.textContent = "Peta Ruang Belajar · Pilih cabang ilmu";
    map.append(makeNode("Ruang Belajar", "Pusat Bidang Ilmu", "is-hub", () => renderAtlas("home")));
    Object.entries(STUDY_TOPICS).forEach(([key, topic]) => {
      const done = state.exploredRooms.includes(key);
      map.append(
        makeNode(topic.title, done ? `${topic.category} · Dijelajahi` : topic.category, done ? "is-visited" : "", (e) => {
          if (!state.exploredRooms.includes(key)) {
            state.exploredRooms.push(key);
            saveState();
            updateAtlasProgress();
            const subEl = e.currentTarget.querySelector(".muted-small");
            if (subEl) subEl.textContent = `${topic.category} · Dijelajahi`;
            e.currentTarget.classList.add("is-visited");
          }
          preview.replaceChildren(el("strong", { text: topic.title }), el("p", { text: topic.desc }));
          const actions = el("div", { class: "inline-actions" });
          const libBtn = el("button", { type: "button", class: "outline-btn mini", text: `Baca kutipan ${topic.category}` });
          libBtn.addEventListener("click", () => {
            libraryCategory = topic.category;
            openPanel("panelPerpustakaan");
          });
          const focusBtn = el("button", { type: "button", class: "outline-btn mini", text: "Mulai Timer 25m" });
          focusBtn.addEventListener("click", () => {
            setTimerMode("focus");
            openPanel("panelTimer");
          });
          actions.append(libBtn, focusBtn);
          preview.append(actions);
          preview.classList.remove("hidden");
        })
      );
    });
  }
}
document.getElementById("atlasBackBtn").addEventListener("click", () => renderAtlas("home"));

/* ---------- 8. Galeri Alam ---------- */
function renderGallery() {
  const grid = document.getElementById("galleryGrid");
  grid.replaceChildren();
  ["fajar", "siang", "senja", "malam"].forEach((phase) => {
    const meta = PHASE_META[phase];
    const isActive = activePhase === phase;
    const card = el(
      "button",
      { type: "button", class: `gallery-card ${isActive ? "is-active" : ""}`, ariaLabel: `Aktifkan suasana ${meta.label}` },
      [
        el("img", { src: `./assets/bg/bg-${phase}-desktop.jpg`, alt: `Lanskap ${meta.label} Nebulora`, loading: "lazy" }),
        el("div", { class: "gallery-card-label" }, [
          el("strong", { class: "gl-left" }, [createIcon(meta.symbolIcon, 16), document.createTextNode(meta.label)]),
          el("span", { text: isActive ? "Aktif" : meta.range })
        ])
      ]
    );
    card.addEventListener("click", () => {
      state.phaseChoice = phase;
      saveState();
      syncSettingsUI();
      applyPhaseAndClock();
      renderGallery();
      showNotif(meta.symbolIcon, `Suasana beralih ke ${meta.label}.`, 2600);
    });
    grid.append(card);
  });
}

/* ---------- 9. Observatorium ---------- */
function renderObservatorium() {
  const now = new Date();
  document.getElementById("obsDateLine").textContent = now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const meta = PHASE_META[activePhase];
  const nextMeta = PHASE_META[meta.nextPhase];
  const target = new Date(now);
  target.setHours(meta.nextHour, meta.nextMin || 0, 0, 0);
  if (target <= now) target.setDate(target.getDate() + 1);
  const diffMin = Math.max(1, Math.round((target - now) / 60000));
  document.getElementById("obsPhaseCountdown").textContent = `${nextMeta.label} dalam ${Math.floor(diffMin / 60)}j ${diffMin % 60}m`;

  const tl = document.getElementById("phaseTimeline");
  tl.replaceChildren();
  ["fajar", "siang", "senja", "malam"].forEach((phase) => {
    const pm = PHASE_META[phase];
    tl.append(
      el("div", { class: `phase-chip ${phase === activePhase ? "is-now" : ""}` }, [
        createIcon(pm.symbolIcon, 16),
        el("strong", { text: pm.label }),
        el("span", { text: pm.range })
      ])
    );
  });

  const city = getSelectedCity();
  document.getElementById("prayerCityLabel").textContent = city.id === "auto" ? "Lokasimu" : city.name;
  const times = prayerTimesToday || getFallbackPrayerTimes();
  document.getElementById("prayerSourceNote").textContent = prayerTimesToday
    ? "Tersinkronisasi otomatis untuk hari ini (metode Kemenag/Aladhan)."
    : "Menampilkan estimasi jadwal lokal (mode offline).";

  const nowMin = now.getHours() * 60 + now.getMinutes();
  let nextKey = "Fajr";
  for (const [k] of PRAYER_LABELS) {
    const [h, m] = times[k].split(":").map(Number);
    if (h * 60 + m > nowMin) { nextKey = k; break; }
  }
  const grid = document.getElementById("prayerGrid");
  grid.replaceChildren();
  PRAYER_LABELS.forEach(([key, label]) => {
    grid.append(
      el("div", { class: `prayer-cell ${key === nextKey ? "is-next" : ""}` }, [
        el("span", { text: label }),
        el("strong", { text: times[key] })
      ])
    );
  });

  const evList = document.getElementById("upcomingEventsList");
  evList.replaceChildren();
  getUpcomingSpecialEvents(6, now).forEach((ev) => {
    const badge = ev.daysAway === 0 ? "Hari ini!" : ev.daysAway === 1 ? "Besok" : `${ev.daysAway} hari lagi`;
    evList.append(
      el("div", { class: "event-row" }, [
        el("div", { class: "event-row-left" }, [
          el("span", { class: "ev-ic" }, [createIcon(ev.icon, 16)]),
          el("strong", { text: ev.name })
        ]),
        el("span", { class: "event-row-right", text: `${ev.labelDate} · ${badge}` })
      ])
    );
  });
}
document.getElementById("obsTestAzanBtn").addEventListener("click", () => triggerAzan());

/* ---------- 10. Mode Pemandangan (Zen Mode) ---------- */
document.getElementById("btnZenMode").addEventListener("click", () => document.body.classList.add("zen-mode"));
document.getElementById("btnExitZen").addEventListener("click", () => document.body.classList.remove("zen-mode"));

/* ---------- 11. Profil, Grafik Glow 7 Hari & 50 Lencana Asli ---------- */
function formatDuration(totalMin) {
  if (totalMin < 60) return `${totalMin} m`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m ? `${h}j ${m}m` : `${h} JAM`;
}

// Lencana utama menggunakan potongan asli dari 01_Koleksi_50_Logo_Lencana_Nebulora.jpg
function getBadges() {
  return [
    { id: "first", num: 2, name: "Langkah Awal", hint: "Membuka ruang Nebulora pertama kali.", unlocked: true },
    { id: "focus1", num: 34, name: "Fokus Perdana", hint: "Menyelesaikan 1 sesi Timer Fokus.", unlocked: state.totalSessions >= 1 },
    { id: "journal1", num: 36, name: "Penulis Sunyi", hint: "Menyimpan minimal 1 catatan jurnal.", unlocked: state.journal.length >= 1 },
    { id: "fav1", num: 37, name: "Pencari Makna", hint: "Menyimpan minimal 1 kutipan favorit.", unlocked: state.favoriteQuotes.length >= 1 },
    { id: "phases", num: 9, name: "Penjelajah", hint: "Menjelajahi minimal 3 fase waktu.", unlocked: state.visitedPhases.length >= 3 },
    { id: "streak3", num: 39, name: "Rutin 3 Hari", hint: "Mencapai streak kunjungan 3 hari.", unlocked: state.streak >= 3 },
    { id: "hour1", num: 40, name: "1 Jam Tenang", hint: "Mengumpulkan 60 menit waktu fokus.", unlocked: state.totalMinutes >= 60 },
    { id: "streak7", num: 47, name: "Sepekan Utuh", hint: "Mencapai streak kunjungan 7 hari.", unlocked: state.streak >= 7 }
  ];
}

function renderWeeklyChart() {
  const wrap = document.getElementById("weeklyChartWrap");
  wrap.replaceChildren();
  const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
  const vals = state.weeklyMinutes.map((v) => Number(v) || 0);
  const total = vals.reduce((a, b) => a + b, 0);
  document.getElementById("weeklyTotalLabel").textContent = `${formatDuration(total)} pekan ini`;

  const w = 320, h = 98, padX = 20, padTop = 18, padBot = 24;
  const maxVal = Math.max(30, ...vals);
  const stepX = (w - padX * 2) / 6;

  const pts = vals.map((v, i) => ({
    x: padX + i * stepX,
    y: padTop + (1 - v / maxVal) * (h - padTop - padBot),
    v
  }));

  let lineD = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const cx = (pts[i - 1].x + pts[i].x) / 2;
    lineD += ` C ${cx} ${pts[i - 1].y}, ${cx} ${pts[i].y}, ${pts[i].x} ${pts[i].y}`;
  }
  const areaD = `${lineD} L ${pts[pts.length - 1].x} ${h - padBot} L ${pts[0].x} ${h - padBot} Z`;

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);

  const defs = document.createElementNS(svgNS, "defs");
  const grad = document.createElementNS(svgNS, "linearGradient");
  grad.setAttribute("id", "nebChartGrad");
  grad.setAttribute("x1", "0"); grad.setAttribute("y1", "0");
  grad.setAttribute("x2", "0"); grad.setAttribute("y2", "1");
  const s1 = document.createElementNS(svgNS, "stop");
  s1.setAttribute("offset", "0%"); s1.setAttribute("stop-color", "var(--glass-border)"); s1.setAttribute("stop-opacity", "0.42");
  const s2 = document.createElementNS(svgNS, "stop");
  s2.setAttribute("offset", "100%"); s2.setAttribute("stop-color", "var(--glass-border)"); s2.setAttribute("stop-opacity", "0");
  grad.append(s1, s2);

  const glow = document.createElementNS(svgNS, "filter");
  glow.setAttribute("id", "nebGlow");
  glow.setAttribute("x", "-20%"); glow.setAttribute("y", "-40%");
  glow.setAttribute("width", "140%"); glow.setAttribute("height", "180%");
  const blur = document.createElementNS(svgNS, "feGaussianBlur");
  blur.setAttribute("stdDeviation", "2.6");
  blur.setAttribute("result", "blur");
  const merge = document.createElementNS(svgNS, "feMerge");
  const m1 = document.createElementNS(svgNS, "feMergeNode"); m1.setAttribute("in", "blur");
  const m2 = document.createElementNS(svgNS, "feMergeNode"); m2.setAttribute("in", "SourceGraphic");
  merge.append(m1, m2);
  glow.append(blur, merge);
  defs.append(grad, glow);
  svg.append(defs);

  const area = document.createElementNS(svgNS, "path");
  area.setAttribute("d", areaD);
  area.setAttribute("fill", "url(#nebChartGrad)");
  svg.append(area);

  const line = document.createElementNS(svgNS, "path");
  line.setAttribute("d", lineD);
  line.setAttribute("fill", "none");
  line.setAttribute("stroke", "var(--glass-border)");
  line.setAttribute("stroke-width", "2.6");
  line.setAttribute("stroke-linecap", "round");
  line.setAttribute("filter", "url(#nebGlow)");
  line.setAttribute("class", "chart-line-draw");
  svg.append(line);

  pts.forEach((p, i) => {
    const dot = document.createElementNS(svgNS, "circle");
    dot.setAttribute("cx", String(p.x));
    dot.setAttribute("cy", String(p.y));
    dot.setAttribute("r", p.v > 0 ? "3.8" : "2.5");
    dot.setAttribute("fill", "var(--glass-border)");
    if (p.v > 0) dot.setAttribute("filter", "url(#nebGlow)");
    svg.append(dot);

    if (p.v > 0) {
      const vt = document.createElementNS(svgNS, "text");
      vt.setAttribute("x", String(p.x)); vt.setAttribute("y", String(p.y - 7));
      vt.setAttribute("text-anchor", "middle"); vt.setAttribute("class", "chart-val-label");
      vt.textContent = `${p.v}m`;
      svg.append(vt);
    }

    const lb = document.createElementNS(svgNS, "text");
    lb.setAttribute("x", String(p.x)); lb.setAttribute("y", String(h - 6));
    lb.setAttribute("text-anchor", "middle"); lb.setAttribute("class", "chart-axis-label");
    lb.textContent = days[i];
    svg.append(lb);
  });

  wrap.append(svg);
}

function makeBadgeTile(num, name, hint, unlocked) {
  const numStr = String(num).padStart(2, "0");
  const imgWrap = el("div", { class: "badge-img-wrap" }, [
    el("img", { src: `./assets/badges/badge-${numStr}.png`, alt: name, class: "badge-img", loading: "lazy" })
  ]);
  if (!unlocked) {
    imgWrap.append(el("span", { class: "badge-lock-overlay" }, [createIcon("lock", 14)]));
  }
  const tile = el("button", { type: "button", class: `badge-tile ${unlocked ? "is-unlocked" : "is-locked"}`, title: `${name}: ${hint}` }, [
    imgWrap,
    el("span", { class: "badge-label", text: name })
  ]);
  tile.addEventListener("click", () => {
    document.getElementById("badgeHint").textContent = `${unlocked ? "Diraih" : "Terkunci"} · ${name}: ${hint}`;
  });
  return tile;
}

function renderBadges() {
  const grid = document.getElementById("badgesGrid");
  grid.replaceChildren();
  const badges = getBadges();
  const unlockedNums = new Set(badges.filter((b) => b.unlocked).map((b) => b.num));
  document.getElementById("badgeCountLabel").textContent = `${unlockedNums.size} / ${badges.length}`;
  badges.forEach((b) => grid.append(makeBadgeTile(b.num, b.name, b.hint, b.unlocked)));

  const allGrid = document.getElementById("badgesAllGrid");
  if (!allGrid.children.length) {
    for (let i = 1; i <= 50; i++) {
      const known = badges.find((b) => b.num === i);
      allGrid.append(
        makeBadgeTile(
          i,
          known ? known.name : `#${String(i).padStart(2, "0")}`,
          known ? known.hint : "Segera dibuka pada pembaruan pencapaian Nebulora.",
          known ? known.unlocked : false
        )
      );
    }
  }
}

document.getElementById("toggleAllBadgesBtn").addEventListener("click", (e) => {
  const allGrid = document.getElementById("badgesAllGrid");
  const isHidden = allGrid.classList.toggle("hidden");
  e.currentTarget.textContent = isHidden ? "Lihat 50" : "Tutup 50";
});

function renderProfile() {
  document.getElementById("profileName").textContent = state.name;
  document.getElementById("statStreak").textContent = `${state.streak} HR`;
  document.getElementById("statSessions").textContent = String(state.totalSessions);
  document.getElementById("statMinutes").textContent = formatDuration(state.totalMinutes);
  document.getElementById("timerDailyStat").textContent = `Sesi hari ini · ${state.sessionsToday} selesai`;

  const img = document.getElementById("avatarImg");
  const placeholder = document.getElementById("avatarPlaceholder");
  if (state.avatar) {
    img.src = state.avatar;
    img.classList.remove("hidden");
    placeholder.classList.add("hidden");
  } else {
    img.classList.add("hidden");
    placeholder.classList.remove("hidden");
  }

  renderWeeklyChart();
  renderBadges();
}

document.getElementById("editNameBtn").addEventListener("click", () => {
  document.getElementById("profileNameView").classList.add("hidden");
  const form = document.getElementById("profileNameForm");
  const input = document.getElementById("profileNameInput");
  input.value = state.name;
  form.classList.remove("hidden");
  input.focus();
  input.select();
});
document.getElementById("profileNameForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const next = document.getElementById("profileNameInput").value.trim();
  if (next) {
    state.name = next.slice(0, 28);
    saveState();
    renderProfile();
    applyPhaseAndClock();
  }
  document.getElementById("profileNameForm").classList.add("hidden");
  document.getElementById("profileNameView").classList.remove("hidden");
});

document.getElementById("avatarInput").addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      const scale = Math.max(size / img.width, size / img.height);
      const sw = size / scale, sh = size / scale;
      ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, size, size);
      state.avatar = canvas.toDataURL("image/jpeg", 0.82);
      saveState();
      renderProfile();
      showNotif("camera", "Foto avatar diperbarui.", 2400);
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});

/* ---------- 12. Timer Fokus ---------- */
let timerMode = "focus";
let timerDuration = 25 * 60;
let timerRemaining = timerDuration;
let timerEndAt = null;
let timerInterval = null;
let timerMuted = false;

function playChime(freqs = [528, 660], force = false) {
  if ((timerMuted && !force) || todayEvent?.silent || state.volume <= 0) return;
  try {
    const ctx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    audioCtx = ctx;
    if (ctx.state === "suspended") ctx.resume();
    const peakGain = Math.max(0.001, 0.2 * (state.volume / 100));
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.14);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(peakGain, ctx.currentTime + i * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 1.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 1.4);
    });
  } catch {}
}

function updateTimerUI() {
  const safeRem = Math.max(0, timerRemaining);
  const text = `${String(Math.floor(safeRem / 60)).padStart(2, "0")}:${String(safeRem % 60).padStart(2, "0")}`;
  document.getElementById("timerDisplay").textContent = text;
  document.getElementById("timerModeLabel").textContent = timerMode === "break" ? "Istirahat" : timerMode === "custom" ? "Fokus Kustom" : "Fokus";
  const pct = 1 - safeRem / Math.max(1, timerDuration);
  document.getElementById("timerProgress").style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - pct));
  document.title = timerInterval ? `${text} · Fokus — Nebulora` : "Nebulora — Ruang Utama";
}

function stopTimerInterval() {
  clearInterval(timerInterval);
  timerInterval = null;
  timerEndAt = null;
  document.getElementById("timerStartPause").textContent = "Mulai";
  document.title = "Nebulora — Ruang Utama";
}

function setTimerMode(mode, customMin = 45) {
  stopTimerInterval();
  timerMode = mode;
  timerDuration = mode === "focus" ? 25 * 60 : mode === "break" ? 5 * 60 : Math.min(180, Math.max(1, Number(customMin) || 45)) * 60;
  timerRemaining = timerDuration;
  updateTimerUI();
}

document.querySelectorAll("#timerModes .seg-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#timerModes .seg-pill").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    const m = btn.dataset.mode;
    document.getElementById("customTimerRow").classList.toggle("hidden", m !== "custom");
    setTimerMode(m, Number(document.getElementById("customMinutes").value || 45));
  });
});
document.querySelectorAll("[data-preset]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const mins = Number(btn.dataset.preset);
    document.getElementById("customMinutes").value = String(mins);
    setTimerMode("custom", mins);
  });
});
document.getElementById("applyCustomTimer").addEventListener("click", () => {
  setTimerMode("custom", Number(document.getElementById("customMinutes").value || 45));
});
document.getElementById("timerStartPause").addEventListener("click", (e) => {
  if (timerInterval) { stopTimerInterval(); return; }
  timerEndAt = Date.now() + timerRemaining * 1000;
  e.currentTarget.textContent = "Jeda";
  timerInterval = setInterval(() => {
    timerRemaining = Math.ceil((timerEndAt - Date.now()) / 1000);
    if (timerRemaining <= 0) {
      stopTimerInterval();
      playChime();
      if (timerMode !== "break") {
        syncDailyAndWeeklyState();
        const mins = Math.max(1, Math.round(timerDuration / 60));
        state.sessionsToday += 1;
        state.totalSessions += 1;
        state.totalMinutes += mins;
        state.weeklyMinutes[getMondayDayIndex()] += mins;
        saveState();
        renderProfile();
      }
      showNotif("timer", timerMode === "break" ? "Waktu istirahat selesai." : "Sesi fokus selesai! Istirahat sejenak.", 8000);
      timerRemaining = timerDuration;
    }
    updateTimerUI();
  }, 250);
  updateTimerUI();
});
document.getElementById("timerReset").addEventListener("click", () => setTimerMode(timerMode, Number(document.getElementById("customMinutes").value || 45)));
document.getElementById("timerMute").addEventListener("click", (e) => {
  timerMuted = !timerMuted;
  setIcon(e.currentTarget, timerMuted ? "bellOff" : "bell", 16);
});

/* ---------- 13. Jurnal / Logbook (XSS-Safe) ---------- */
let selectedMood = "Tenang";
document.querySelectorAll(".mood-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mood-btn").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    selectedMood = btn.dataset.mood;
  });
});

function renderJournal() {
  const list = document.getElementById("journalList");
  list.replaceChildren();
  document.getElementById("journalCountLabel").textContent = `${state.journal.length} catatan`;
  if (!state.journal.length) {
    list.append(el("p", { class: "muted-small", text: "Belum ada catatan tersimpan." }));
    return;
  }
  state.journal.forEach((item, idx) => {
    const delBtn = el("button", { type: "button", class: "icon-mini", title: "Hapus catatan", ariaLabel: "Hapus catatan", text: "×" });
    delBtn.addEventListener("click", () => {
      state.journal.splice(idx, 1);
      saveState();
      renderJournal();
    });
    list.append(
      el("article", { class: "journal-item" }, [
        el("div", { class: "journal-item-meta" }, [el("span", { text: `${item.mood} · ${item.date}` }), delBtn]),
        el("div", { class: "journal-item-text", text: item.text })
      ])
    );
  });
}

document.getElementById("saveJournalBtn").addEventListener("click", () => {
  const input = document.getElementById("journalInput");
  const text = input.value.trim();
  if (!text) return;
  const date = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  state.journal.unshift({ text, mood: selectedMood, date });
  input.value = "";
  saveState();
  renderJournal();
  showNotif("journal", "Catatan jurnal tersimpan.", 2800);
});

document.getElementById("exportJournalBtn").addEventListener("click", () => {
  if (!state.journal.length) { showNotif("info", "Belum ada catatan untuk diekspor.", 2600); return; }
  const content = state.journal.map((j) => `[${j.date}] (${j.mood})\n${j.text}\n`).join("\n---\n\n");
  downloadBlob(`jurnal-nebulora-${localDateKey()}.txt`, content, "text/plain;charset=utf-8");
});

function downloadBlob(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- 14. Pengaturan, Cadangan, Info & Audio Suasana ---------- */
const INFO_COPY = {
  tentang: {
    title: "Tentang Nebulora",
    body: "Nebulora v1.0 · 2026 — Ruang beranda dan belajar tenang bernuansa alam serta kosmik Indonesia yang menyesuaikan 4 fase waktu (Fajar 04:30, Siang 07:00, Senja 16:30, Malam 18:30) secara otomatis. Dilengkapi 100 kutipan terverifikasi, 105 gaya tipografi, 50 aset lencana segienam asli, cuaca langsung, jadwal salat, timer fokus, kalender hari besar 2026–2027, dan jurnal pribadi.",
    links: [{ label: "Repositori GitHub", href: "https://github.com/trimoy/Nebulora" }]
  },
  privasi: {
    title: "Kebijakan Privasi",
    body: "Seluruh data pribadi Anda tersimpan lokal di perangkat Anda melalui localStorage. Koordinat kota hanya dipakai untuk memuat cuaca publik (Open-Meteo) dan jadwal salat (Aladhan) tanpa akun atau pelacak.",
    links: []
  },
  kontak: {
    title: "Kontak & Kontribusi",
    body: "Ada saran, laporan kendala, atau usulan kutipan Batch 2? Sampaikan melalui halaman Issues pada repositori GitHub proyek Nebulora.",
    links: [{ label: "Buka GitHub Issues", href: "https://github.com/trimoy/Nebulora/issues" }]
  }
};

function renderInfoTab(tabKey = "tentang") {
  const item = INFO_COPY[tabKey] || INFO_COPY.tentang;
  document.getElementById("infoTitle").textContent = item.title;
  document.getElementById("infoBody").textContent = item.body;
  const extra = document.getElementById("infoExtra");
  extra.replaceChildren();
  item.links.forEach((lk) => {
    extra.append(el("a", { href: lk.href, target: "_blank", rel: "noopener noreferrer", class: "info-link-pill", text: `${lk.label} ↗` }));
  });
  document.querySelectorAll("#infoTabs [data-info-tab]").forEach((tab) => {
    const active = tab.dataset.infoTab === tabKey;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });
}

document.querySelectorAll("[data-info]").forEach((btn) => {
  btn.addEventListener("click", () => {
    renderInfoTab(btn.dataset.info || "tentang");
    openPanel("panelInfo");
  });
});

document.querySelectorAll("#infoTabs [data-info-tab]").forEach((tab) => {
  tab.addEventListener("click", () => renderInfoTab(tab.dataset.infoTab));
});

function syncSettingsUI() {
  document.querySelectorAll("#phaseSelector .seg-pill").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.phaseChoice === state.phaseChoice);
  });
  document.getElementById("citySelect").value = state.cityId;
  document.getElementById("wpCitySelect").value = state.cityId;
  document.getElementById("toggleMotion").checked = state.motion;
  document.getElementById("toggleWeather").checked = state.weather;
  document.getElementById("toggleAmbient").checked = state.ambient;
  document.getElementById("toggleSpecialAudio").checked = state.specialAudio;
  document.getElementById("toggleAzanProfil").checked = state.azan;
  document.getElementById("toggleAzanSettings").checked = state.azan;
  const volSlider = document.getElementById("volumeSlider");
  const volValue = document.getElementById("volumeValue");
  if (volSlider) volSlider.value = String(state.volume);
  if (volValue) volValue.textContent = `${state.volume}%`;
  document.body.classList.toggle("reduce-motion", !state.motion);
}

document.querySelectorAll("#phaseSelector .seg-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.phaseChoice = btn.dataset.phaseChoice;
    saveState();
    syncSettingsUI();
    applyPhaseAndClock();
  });
});

function handleCityChange(newCityId) {
  state.cityId = newCityId;
  saveState();
  syncSettingsUI();
  fetchWeather(true);
  fetchPrayerTimes(true).then(() => {
    if (document.getElementById("panelObservatorium").open) renderObservatorium();
  });
}
document.getElementById("citySelect").addEventListener("change", (e) => handleCityChange(e.target.value));
document.getElementById("wpCitySelect").addEventListener("change", (e) => handleCityChange(e.target.value));
document.getElementById("toggleMotion").addEventListener("change", (e) => { state.motion = e.target.checked; saveState(); syncSettingsUI(); });
document.getElementById("toggleWeather").addEventListener("change", (e) => { state.weather = e.target.checked; saveState(); fetchWeather(false); });
document.getElementById("toggleSpecialAudio").addEventListener("change", (e) => { state.specialAudio = e.target.checked; saveState(); });

function setAzanEnabled(enabled) {
  state.azan = enabled; saveState(); syncSettingsUI();
  if (enabled) fetchPrayerTimes(false);
}
document.getElementById("toggleAzanProfil").addEventListener("change", (e) => setAzanEnabled(e.target.checked));
document.getElementById("toggleAzanSettings").addEventListener("change", (e) => setAzanEnabled(e.target.checked));
document.getElementById("testAzanBtn").addEventListener("click", () => triggerAzan());

function getAmbientTargetGain() {
  return Math.max(0.0001, 0.38 * (state.volume / 100));
}

function toggleAmbientSound(on) {
  if (!on || todayEvent?.silent || state.volume <= 0) {
    if (ambientNodes) {
      try {
        ambientNodes.gain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.2);
        const src = ambientNodes.source;
        setTimeout(() => { try { src.stop(); } catch {} }, 450);
      } catch {}
      ambientNodes = null;
    }
    return;
  }
  try {
    const ctx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    audioCtx = ctx;
    if (ctx.state === "suspended") ctx.resume();
    const len = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 0.22;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer; source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = isRaining ? 920 : activePhase === "siang" ? 540 : activePhase === "fajar" ? 420 : 320;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.setTargetAtTime(getAmbientTargetGain(), ctx.currentTime, 0.6);
    source.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    source.start();
    ambientNodes = { source, filter, gain };
  } catch {}
}
document.getElementById("toggleAmbient").addEventListener("change", (e) => { state.ambient = e.target.checked; saveState(); toggleAmbientSound(state.ambient); });
const volumeSliderEl = document.getElementById("volumeSlider");
if (volumeSliderEl) {
  volumeSliderEl.addEventListener("input", (e) => {
    const val = Math.min(100, Math.max(0, Math.round(Number(e.target.value) || 0)));
    state.volume = val;
    const volValue = document.getElementById("volumeValue");
    if (volValue) volValue.textContent = `${val}%`;
    if (ambientNodes && audioCtx) {
      if (val <= 0 || todayEvent?.silent) {
        toggleAmbientSound(false);
      } else {
        ambientNodes.gain.gain.setTargetAtTime(getAmbientTargetGain(), audioCtx.currentTime, 0.08);
      }
    } else if (state.ambient && val > 0 && !todayEvent?.silent) {
      toggleAmbientSound(true);
    }
  });
  volumeSliderEl.addEventListener("change", () => saveState());
}

document.getElementById("exportBackupBtn").addEventListener("click", () => {
  downloadBlob(`nebulora-backup-${localDateKey()}.json`, JSON.stringify(state, null, 2), "application/json");
  showNotif("save", "Cadangan lokal berhasil diunduh.", 2800);
});
document.getElementById("importBackupInput").addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (typeof parsed !== "object" || !parsed) throw new Error("invalid");
      state = { ...defaultState, ...parsed };
      if (!Array.isArray(state.weeklyMinutes) || state.weeklyMinutes.length !== 7) state.weeklyMinutes = [0, 0, 0, 0, 0, 0, 0];
      if (!Array.isArray(state.visitedPhases)) state.visitedPhases = [];
      if (!Array.isArray(state.exploredRooms)) state.exploredRooms = [];
      if (!Array.isArray(state.favoriteQuotes)) state.favoriteQuotes = [];
      if (!Array.isArray(state.journal)) state.journal = [];
      const vol = Number(state.volume);
      state.volume = Number.isFinite(vol) ? Math.min(100, Math.max(0, Math.round(vol))) : 70;
      syncDailyAndWeeklyState(); syncSettingsUI(); renderProfile(); renderJournal(); applyPhaseAndClock();
      showNotif("check", "Cadangan berhasil dipulihkan.", 3000);
    } catch { showNotif("alert", "File cadangan JSON tidak valid."); }
  };
  reader.readAsText(file);
  e.target.value = "";
});

document.getElementById("resetDataBtn").addEventListener("click", () => document.getElementById("resetConfirmBar").classList.remove("hidden"));
document.getElementById("cancelResetBtn").addEventListener("click", () => document.getElementById("resetConfirmBar").classList.add("hidden"));
document.getElementById("confirmResetBtn").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(WEATHER_CACHE_KEY);
  localStorage.removeItem(PRAYER_CACHE_KEY);
  state = { ...defaultState, weeklyMinutes: [0, 0, 0, 0, 0, 0, 0], visitedPhases: [], exploredRooms: [], favoriteQuotes: [], journal: [], volume: 70 };
  syncDailyAndWeeklyState();
  document.getElementById("resetConfirmBar").classList.add("hidden");
  syncSettingsUI(); renderProfile(); renderJournal(); applyPhaseAndClock();
  showNotif("check", "Seluruh data lokal Nebulora telah direset.", 3000);
});

/* ---------- 15. Partikel Alam, Tanggal Khusus & Hujan ---------- */
function startParticles(mode = "star") {
  const isSilent = Boolean(todayEvent?.silent);
  currentParticleMode = isSilent ? "star" : mode;
  const canvas = document.getElementById("particleCanvas");
  const ctx = canvas.getContext("2d");
  const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
  resize();
  window.addEventListener("resize", resize);

  const count = isSilent ? 10 : currentParticleMode === "lantern" ? 18 : currentParticleMode === "firefly" ? 26 : 32;
  const items = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: currentParticleMode === "lantern" ? 4.5 + Math.random() * 4.5 : currentParticleMode === "petal" ? 2.8 + Math.random() * 2.8 : currentParticleMode === "firefly" ? 1.4 + Math.random() * 1.5 : 0.7 + Math.random() * 1.1,
    vy: currentParticleMode === "petal" ? 0.45 + Math.random() * 0.65 : currentParticleMode === "lantern" ? -(0.28 + Math.random() * 0.45) : (Math.random() - 0.5) * (isSilent ? 0.04 : 0.14),
    vx: currentParticleMode === "petal" ? 0.25 + Math.random() * 0.4 : (Math.random() - 0.5) * (isSilent ? 0.05 : 0.2),
    a: isSilent ? 0.09 + Math.random() * 0.16 : currentParticleMode === "star" ? 0.18 + Math.random() * 0.4 : 0.28 + Math.random() * 0.55,
    phase: Math.random() * Math.PI * 2,
    speed: isSilent ? 0.008 + Math.random() * 0.01 : 0.014 + Math.random() * 0.022
  }));

  const drops = Array.from({ length: 58 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    len: 12 + Math.random() * 16,
    vy: 6.5 + Math.random() * 4.5
  }));

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!document.hidden && state.motion && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((p) => {
        p.phase += p.speed;
        p.x += p.vx + (currentParticleMode === "firefly" ? Math.sin(p.phase) * 0.28 : 0);
        p.y += p.vy + (currentParticleMode === "firefly" ? Math.cos(p.phase * 0.9) * 0.22 : 0);
        if (p.y < -20) p.y = canvas.height + 20;
        if (p.y > canvas.height + 20) p.y = -20;
        if (p.x < -20) p.x = canvas.width + 20;
        if (p.x > canvas.width + 20) p.x = -20;
        const alpha = p.a * (0.65 + 0.35 * Math.sin(p.phase));
        ctx.save();
        if (currentParticleMode === "lantern") {
          ctx.fillStyle = `rgba(246,185,126,${alpha})`; ctx.shadowColor = "rgba(246,185,126,0.75)"; ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.78, p.r, 0, 0, Math.PI * 2); ctx.fill();
        } else if (currentParticleMode === "petal") {
          ctx.translate(p.x, p.y); ctx.rotate(p.phase); ctx.fillStyle = `rgba(255,212,220,${alpha})`;
          ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        } else if (currentParticleMode === "firefly") {
          ctx.fillStyle = `rgba(170,248,186,${alpha})`; ctx.shadowColor = "rgba(110,231,183,0.85)"; ctx.shadowBlur = 10;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        } else if (currentParticleMode === "sparkle") {
          ctx.fillStyle = `rgba(255,250,224,${alpha})`; ctx.translate(p.x, p.y);
          ctx.beginPath(); const s = p.r * 1.45;
          ctx.moveTo(0, -s); ctx.quadraticCurveTo(0, 0, s, 0); ctx.quadraticCurveTo(0, 0, 0, s);
          ctx.quadraticCurveTo(0, 0, -s, 0); ctx.quadraticCurveTo(0, 0, 0, -s); ctx.fill();
        } else {
          ctx.fillStyle = activePhase === "siang" ? `rgba(44,110,99,${alpha * 0.25})` : `rgba(255,255,255,${alpha})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });

      if (!isSilent && isRaining && state.weather) {
        ctx.strokeStyle = activePhase === "siang" ? "rgba(44,110,99,0.28)" : "rgba(210,232,255,0.26)";
        ctx.lineWidth = 1.1; ctx.beginPath();
        drops.forEach((d) => {
          d.y += d.vy; d.x -= 0.7;
          if (d.y > canvas.height + 20) { d.y = -20; d.x = Math.random() * canvas.width; }
          ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 1.5, d.y + d.len);
        });
        ctx.stroke();
      }
    }
    requestAnimationFrame(tick);
  }
  tick();
}

/* ---------- 16. Splash Screen & Paralaks Halus Desktop ---------- */
function initSplashScreen() {
  const splash = document.getElementById("splashScreen");
  if (!splash) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finish = () => {
    if (splash.classList.contains("is-done")) return;
    splash.classList.add("is-done");
    setTimeout(() => { splash.style.display = "none"; }, 660);
  };
  if (!state.motion || reduced || todayEvent?.silent) {
    splash.classList.add("is-done");
    splash.style.display = "none";
    return;
  }
  splash.addEventListener("click", finish, { once: true });
  setTimeout(finish, 1450);
}

function initParallax() {
  if (!window.matchMedia("(pointer: fine)").matches) return;
  const layers = [document.getElementById("bgLayerA"), document.getElementById("bgLayerB")].filter(Boolean);
  if (!layers.length) return;
  let rafId = 0;
  let nextX = 0;
  let nextY = 0;
  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const apply = () => {
    rafId = 0;
    const x = !state.motion || reducedQuery.matches || todayEvent?.silent ? 0 : nextX;
    const y = !state.motion || reducedQuery.matches || todayEvent?.silent ? 0 : nextY;
    layers.forEach((layer) => {
      layer.style.setProperty("--px", `${x.toFixed(2)}px`);
      layer.style.setProperty("--py", `${y.toFixed(2)}px`);
    });
  };

  window.addEventListener("pointermove", (e) => {
    const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
    const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
    nextX = Math.max(-10, Math.min(10, -nx * 20));
    nextY = Math.max(-10, Math.min(10, -ny * 20));
    if (!rafId) rafId = requestAnimationFrame(apply);
  }, { passive: true });
}

/* ---------- Inisialisasi ---------- */
if (todayEvent?.silent) {
  document.body.classList.add("nyepi-silent");
}
initStaticIcons();
populateCitySelects();
preloadPhaseImages();
applyPhaseAndClock();
setInterval(applyPhaseAndClock, 15000);
window.addEventListener("resize", () => {
  currentBgUrl = "";
  applyPhaseAndClock();
});
renderQuote(currentQuoteIndex, false);
renderPortalCarousel();
renderProfile();
renderJournal();
updateTimerUI();
syncSettingsUI();
initSplashScreen();
initParallax();
startParticles(todayEvent ? todayEvent.effect : "star");
fetchWeather(false);
fetchPrayerTimes(false);

if (todayEvent) {
  showNotif(todayEvent.icon, todayEvent.message, 8500);
  if (state.specialAudio && !todayEvent.silent) {
    const playOnce = () => {
      playChime([523.25, 659.25, 783.99], true);
      document.removeEventListener("pointerdown", playOnce);
    };
    document.addEventListener("pointerdown", playOnce, { once: true });
  }
}
