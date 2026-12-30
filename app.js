import quotes, { QUOTE_CATEGORIES } from "./quotes.js";
import { getTodaySpecialEvent, getUpcomingSpecialEvents } from "./events.js";
import { getTypographyStyle, getStyleClasses } from "./typography.js";
import { createIcon, setIcon, getPhaseIconName, getPortalIconName } from "./icons.js";

/* =========================================================
   NEBULORA — RUANG UTAMA (FIDELITAS PENUH ASET DRIVE)
   - Tema 4 fase 100% otomatis mengikuti jam lokal
   - Galeri Alam sebagai pratinjau visual sementara (non-persisten)
   - 5 lanskap suara Web Audio prosedural (offline, 0 KB)
   - Zen Mode tetap menyisakan pemandangan + cuaca
   - Nyepi membisukan seluruh audio termasuk Azan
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

const VALID_SOUNDSCAPES = ["auto", "rain", "wind", "night", "cosmic"];
const VALID_WEATHER_FX = ["auto", "rain", "mist", "clear"];

const defaultState = {
  name: "Penjelajah",
  avatar: "",
  cityId: "jakarta",
  motion: true,
  weather: true,
  weatherFx: "auto",
  ambient: false,
  soundscape: "auto",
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

/* ---------- Utilitas Tanggal, Zona Waktu & State ---------- */
function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getCityClockParts(date, timeZone) {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: timeZone || "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).formatToParts(date);
    const map = {};
    parts.forEach((p) => { map[p.type] = p.value; });
    const hour = map.hour === "24" ? "00" : map.hour;
    return {
      dateKey: `${map.year}-${map.month}-${map.day}`,
      hhmm: `${hour}:${map.minute}`,
      minutes: Number(hour) * 60 + Number(map.minute)
    };
  } catch {
    return {
      dateKey: localDateKey(date),
      hhmm: `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`,
      minutes: date.getHours() * 60 + date.getMinutes()
    };
  }
}

function getMondayDayIndex(date = new Date()) {
  return (date.getDay() + 6) % 7;
}

function getWeekKey(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - getMondayDayIndex(d));
  return localDateKey(d);
}

function sanitizeState(raw) {
  const merged = { ...defaultState, ...(raw && typeof raw === "object" ? raw : {}) };
  delete merged.phaseChoice; // Tema 4 waktu kini 100% otomatis mengikuti jam
  if (!Array.isArray(merged.weeklyMinutes) || merged.weeklyMinutes.length !== 7) merged.weeklyMinutes = [0, 0, 0, 0, 0, 0, 0];
  if (!Array.isArray(merged.visitedPhases)) merged.visitedPhases = [];
  if (!Array.isArray(merged.exploredRooms)) merged.exploredRooms = [];
  if (!Array.isArray(merged.favoriteQuotes)) merged.favoriteQuotes = [];
  if (!Array.isArray(merged.journal)) merged.journal = [];
  if (!VALID_WEATHER_FX.includes(merged.weatherFx)) merged.weatherFx = "auto";
  if (!VALID_SOUNDSCAPES.includes(merged.soundscape)) merged.soundscape = "auto";
  const vol = Number(merged.volume);
  merged.volume = Number.isFinite(vol) ? Math.min(100, Math.max(0, Math.round(vol))) : 70;
  return merged;
}

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return sanitizeState(raw);
  } catch {
    return sanitizeState({});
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
let previewPhase = null; // Pratinjau sementara dari Galeri Alam (tidak disimpan)
let activeDateKey = localDateKey();
let activeWeather = null;
let prayerTimesToday = null;
let notifTimeout = null;
let notifHovered = false;
let notifPendingDuration = 0;
let audioCtx = null;
let ambientState = null;
let currentParticleMode = "star";
let isRaining = false;
let todayEvent = getTodaySpecialEvent();
let wakeParticlesFn = () => {};
let phaseTransitionFn = () => {};
let appInitialized = false;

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

function getDeviceKey() {
  return window.matchMedia("(max-width: 640px)").matches ? "mobile" : "desktop";
}

/* ---------- Service Worker (PWA & Offline App Shell) ---------- */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

/* ---------- Inisialisasi Ikon Vektor Statis ---------- */
function initStaticIcons() {
  setIcon(document.getElementById("quoteShuffleBtn"), "shuffle", 14);
  setIcon(document.getElementById("quoteCopyBtn"), "copy", 14);
  setIcon(document.getElementById("wpRefreshBtn"), "refresh", 15);
  setIcon(document.getElementById("editNameBtn"), "edit", 14);
  setIcon(document.getElementById("timerReset"), "refresh", 16);
  setIcon(document.getElementById("timerMute"), timerMuted ? "bellOff" : "bell", 16);
  const uploadIcon = document.getElementById("avatarUploadIcon");
  if (uploadIcon && !uploadIcon.querySelector("svg")) {
    uploadIcon.append(createIcon("camera", 14));
  }

  document.querySelectorAll(".mood-btn").forEach((btn) => {
    const ic = btn.querySelector(".mood-ic");
    if (ic) setIcon(ic, btn.dataset.icon || "moodCalm", 20);
  });
}

/* ---------- Notifikasi Mengambang (popover="manual" di atas top-layer <dialog>) ---------- */
const notifBox = document.getElementById("floatingNotif");

function hideNotif() {
  clearTimeout(notifTimeout);
  notifPendingDuration = 0;
  if (!notifBox) return;
  if (typeof notifBox.hidePopover === "function") {
    try {
      if (notifBox.matches(":popover-open")) notifBox.hidePopover();
    } catch {}
  }
  notifBox.classList.remove("is-visible");
}

function scheduleNotifAutoHide(duration) {
  clearTimeout(notifTimeout);
  notifPendingDuration = duration;
  if (duration > 0 && !notifHovered) {
    notifTimeout = setTimeout(() => hideNotif(), duration);
  }
}

function showNotif(iconName, text, duration = 5500) {
  if (!notifBox) return;
  setIcon(document.getElementById("notifIcon"), iconName || "info", 17);
  document.getElementById("notifText").textContent = text;
  if (typeof notifBox.showPopover === "function") {
    try {
      // hide -> show agar toast selalu dipromosikan ke lapisan paling atas (di atas <dialog> yang sedang terbuka)
      if (notifBox.matches(":popover-open")) notifBox.hidePopover();
      notifBox.showPopover();
    } catch {
      notifBox.classList.add("is-visible");
    }
  } else {
    notifBox.classList.add("is-visible");
  }
  scheduleNotifAutoHide(duration);
}

notifBox.addEventListener("pointerenter", () => {
  notifHovered = true;
  clearTimeout(notifTimeout);
});
notifBox.addEventListener("pointerleave", () => {
  notifHovered = false;
  if (notifPendingDuration > 0) scheduleNotifAutoHide(Math.min(notifPendingDuration, 2600));
});
notifBox.addEventListener("focusin", () => {
  notifHovered = true;
  clearTimeout(notifTimeout);
});
notifBox.addEventListener("focusout", () => {
  notifHovered = false;
  if (notifPendingDuration > 0) scheduleNotifAutoHide(Math.min(notifPendingDuration, 2600));
});
document.getElementById("notifClose").addEventListener("click", hideNotif);

/* ---------- Transisi Portal Logo ---------- */
function playLogoPortalOverlay(callback) {
  const overlay = document.getElementById("portalOverlay");
  if (!state.motion) {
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

document.querySelectorAll("[data-panel]").forEach((btn) => {
  btn.addEventListener("click", () => {
    btn.classList.remove("is-rippling");
    void btn.offsetWidth;
    btn.classList.add("is-rippling");
    setTimeout(() => btn.classList.remove("is-rippling"), 620);
    openPanel(btn.dataset.panel);
  });
});

/* ---------- 1. Tema 4 Waktu Otomatis & Background Crossfade WebP ---------- */
let bgActiveSlot = "A";
let currentBgUrl = "";
let currentBgDevice = getDeviceKey();

function getAutoPhase(date = new Date()) {
  const mins = date.getHours() * 60 + date.getMinutes();
  if (mins >= 270 && mins < 420) return "fajar";
  if (mins >= 420 && mins < 990) return "siang";
  if (mins >= 990 && mins < 1110) return "senja";
  return "malam";
}

function preloadPhaseImages() {
  const device = getDeviceKey();
  const curPhase = previewPhase || getAutoPhase();
  const nextPhase = (PHASE_META[curPhase] || PHASE_META.malam).nextPhase;
  [curPhase, nextPhase].forEach((phase, idx) => {
    setTimeout(() => {
      const img = new Image();
      img.src = `./assets/bg/bg-${phase}-${device}.webp`;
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

function handleDateRolloverIfNeeded(now) {
  const newKey = localDateKey(now);
  if (newKey === activeDateKey) return;
  activeDateKey = newKey;
  todayEvent = getTodaySpecialEvent(now);
  currentParticleMode = todayEvent?.silent ? "star" : todayEvent ? todayEvent.effect : "star";
  document.body.classList.toggle("nyepi-silent", Boolean(todayEvent?.silent));
  syncDailyAndWeeklyState();
  if (todayEvent?.silent) {
    stopAmbientSound();
    stopAzan();
  }
  fetchPrayerTimes(true);
  if (todayEvent) {
    showNotif(todayEvent.icon, todayEvent.message, 8500);
  }
  syncWeatherFxClasses();
}

function applyPhaseAndClock() {
  const now = new Date();
  handleDateRolloverIfNeeded(now);

  const phase = previewPhase || getAutoPhase(now);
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

  const device = getDeviceKey();
  currentBgDevice = device;
  setBackgroundCrossfade(`./assets/bg/bg-${phase}-${device}.webp`);

  setIcon(document.getElementById("phaseSymbol"), meta.symbolIcon, 24);
  const dateText = now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const timeText = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  const greetingMain = document.getElementById("greetingMain");
  const greetingDate = document.getElementById("greetingDate");
  if (greetingMain) greetingMain.textContent = `${meta.greeting}, ${state.name}`;
  if (greetingDate) greetingDate.textContent = dateText;
  document.getElementById("journalDateLabel").textContent = dateText;

  updateWeatherUI(timeText);
  if (phaseChanged) {
    renderPortalCarousel();
    if (state.ambient && state.soundscape === "auto") {
      startAmbientSound();
    }
    if (appInitialized) {
      phaseTransitionFn(phase);
    }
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
      const label = city.id === "auto"
        ? (id === "wpCitySelect" ? "Otomatis (GPS)" : city.name)
        : `${city.name}, ${city.country}`;
      const opt = el("option", { value: city.id, text: label });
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
  const isMobile = getDeviceKey() === "mobile";
  const meta = PHASE_META[activePhase] || PHASE_META.malam;
  const city = getSelectedCity();

  if (state.weather && activeWeather) {
    const info = wmoToInfo(activeWeather.code, activePhase);
    setIcon(document.getElementById("weatherIcon"), info.icon, 18);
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
  syncWeatherFxClasses();
}

document.getElementById("wpRefreshBtn").addEventListener("click", () => {
  fetchWeather(true);
  showNotif("refresh", "Memperbarui informasi cuaca...");
});

function alignWeatherCaret() {
  const pill = document.getElementById("weatherPill");
  const pop = document.getElementById("weatherPopover");
  const caret = pop?.querySelector(".wp-caret");
  if (!pill || !pop || !caret) return;
  const pillRect = pill.getBoundingClientRect();
  const popRect = pop.getBoundingClientRect();
  if (!popRect.width) return;
  const targetLeft = pillRect.left + pillRect.width / 2 - popRect.left - 7;
  caret.style.left = `${Math.round(Math.max(22, Math.min(popRect.width - 36, targetLeft)))}px`;
}

const weatherPopoverEl = document.getElementById("weatherPopover");
if (weatherPopoverEl) {
  weatherPopoverEl.addEventListener("toggle", (e) => {
    if (e.newState === "open") requestAnimationFrame(alignWeatherCaret);
  });
}

document.getElementById("wpOpenObsBtn").addEventListener("click", () => {
  const pop = document.getElementById("weatherPopover");
  if (pop && typeof pop.hidePopover === "function") {
    try { pop.hidePopover(); } catch {}
  }
  openPanel("panelObservatorium");
});

/* ---------- 3. Jadwal Salat & Azan (Akurat per Zona Waktu Kota + Volume + Stop + Nyepi) ---------- */
function getFallbackPrayerTimes() {
  return { Fajr: "04:35", Dhuhr: "11:55", Asr: "15:18", Maghrib: "17:58", Isha: "19:12" };
}

async function fetchPrayerTimes(force = false) {
  const city = getSelectedCity();
  const cityToday = getCityClockParts(new Date(), city.tz).dateKey;
  if (!force) {
    try {
      const cached = JSON.parse(localStorage.getItem(PRAYER_CACHE_KEY) || "null");
      if (cached && cached.date === cityToday && cached.cityId === city.id) {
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
    localStorage.setItem(PRAYER_CACHE_KEY, JSON.stringify({ date: cityToday, cityId: city.id, timings: prayerTimesToday }));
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

const azanAudioEl = document.getElementById("azanAudio");

function syncAzanButtons() {
  const playing = Boolean(azanAudioEl && !azanAudioEl.paused && !azanAudioEl.ended);
  ["stopAzanBtn", "obsStopAzanBtn"].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.classList.toggle("hidden", !playing);
  });
}

if (azanAudioEl) {
  ["play", "pause", "ended", "error"].forEach((ev) => azanAudioEl.addEventListener(ev, syncAzanButtons));
}

function stopAzan(notify = false) {
  if (!azanAudioEl) return;
  try {
    azanAudioEl.pause();
    azanAudioEl.currentTime = 0;
  } catch {}
  syncAzanButtons();
  if (notify) showNotif("bellOff", "Pemutaran Azan dihentikan.", 2400);
}

function checkAzanSchedule(now = new Date()) {
  if (!state.azan || todayEvent?.silent) return;
  const city = getSelectedCity();
  const { dateKey, hhmm } = getCityClockParts(now, city.tz);
  const times = prayerTimesToday || getFallbackPrayerTimes();
  for (const [key, label] of PRAYER_LABELS) {
    if (times[key] === hhmm) {
      const eventKey = `${dateKey}-${city.id}-${key}`;
      if (state.lastAzanKey !== eventKey) {
        state.lastAzanKey = eventKey;
        saveState();
        triggerAzan(`Waktu salat ${label} di ${city.name} telah tiba (${hhmm}).`);
      }
      break;
    }
  }
}

function triggerAzan(message = "Tes Suara Azan · Nebulora") {
  if (todayEvent?.silent) {
    showNotif("moonStars", "Mode Hening Hari Suci Nyepi aktif — seluruh audio termasuk Azan dibisukan.", 5000);
    return;
  }
  if (!azanAudioEl) return;
  azanAudioEl.volume = Math.max(0, Math.min(1, state.volume / 100));
  if (state.volume <= 0) {
    showNotif("bellOff", "Volume audio saat ini 0%. Naikkan slider volume untuk mendengar Azan.", 4000);
    return;
  }
  showNotif("mosque", message, 9000);
  azanAudioEl.currentTime = 0;
  azanAudioEl.play().then(() => {
    syncAzanButtons();
  }).catch(() => {
    syncAzanButtons();
    showNotif("info", "Klik layar sekali untuk mengizinkan pemutaran audio Azan.");
  });
}

const stopAzanBtn = document.getElementById("stopAzanBtn");
const obsStopAzanBtn = document.getElementById("obsStopAzanBtn");
if (stopAzanBtn) stopAzanBtn.addEventListener("click", () => stopAzan(true));
if (obsStopAzanBtn) obsStopAzanBtn.addEventListener("click", () => stopAzan(true));

/* ---------- 4. Kutipan (100 Entri) & 105 Gaya Tipografi ---------- */
let currentQuoteIndex = Math.floor(Date.now() / 86400000) % quotes.length;
let libraryCategory = "Semua";

function buildQuoteFragment(text, accentKeyword) {
  const frag = document.createDocumentFragment();
  frag.append(document.createTextNode("“"));
  if (accentKeyword && text.includes(accentKeyword)) {
    const idx = text.indexOf(accentKeyword);
    frag.append(document.createTextNode(text.slice(0, idx)));
    frag.append(el("span", { class: `accent-word${accentKeyword.length <= 18 ? " is-short" : ""}`, text: accentKeyword }));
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
    else if (style.ornament === "orn-dots") orn.textContent = "· · ·";
    else if (style.ornament === "orn-enso") orn.textContent = "○";
    else orn.textContent = "";

    document.getElementById("quoteText").replaceChildren(buildQuoteFragment(q.text, q.accentKeyword));
    document.getElementById("quoteAuthor").textContent =
      style.ornament === "orn-brackets" ? `[[ ${q.author} ]]` : `— ${q.author} —`;

    const isFav = state.favoriteQuotes.includes(q.id);
    const favBtn = document.getElementById("quoteFavBtn");
    setIcon(favBtn, isFav ? "heartFill" : "heart", 14);
    favBtn.classList.toggle("is-fav", isFav);
    favBtn.setAttribute("aria-label", isFav ? "Hapus dari favorit" : "Simpan ke favorit");

    document.getElementById("quoteStyleBadge").textContent = `#${style.id} · ${style.name}`;
  };

  if (animate) {
    stage.classList.remove("is-entering");
    stage.classList.add("is-switching");
    setTimeout(() => {
      apply();
      stage.classList.remove("is-switching");
      void stage.offsetWidth;
      stage.classList.add("is-entering");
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

/* ---------- 6. Portal Carousel ---------- */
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
    const dot = el("button", {
      type: "button",
      class: `carousel-dot ${i === portalIndex ? "is-active" : ""}`,
      ariaLabel: `Pilih ${item.title}`,
      "aria-pressed": String(i === portalIndex)
    });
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
      makeNode("Galeri Alam", "Pratinjau 4 waktu", "", () => openPanel("panelGaleri")),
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

/* ---------- 8. Galeri Alam (Pratinjau Sementara, Tidak Disimpan) ---------- */
function renderGallery() {
  const grid = document.getElementById("galleryGrid");
  grid.replaceChildren();
  const bar = document.getElementById("galleryPreviewBar");
  const label = document.getElementById("galleryPreviewLabel");
  if (bar && label) {
    if (previewPhase) {
      bar.classList.remove("hidden");
      label.textContent = `Pratinjau sementara: ${PHASE_META[previewPhase]?.label || previewPhase} (tema asli otomatis)`;
    } else {
      bar.classList.add("hidden");
    }
  }

  ["fajar", "siang", "senja", "malam"].forEach((phase) => {
    const meta = PHASE_META[phase];
    const isActive = activePhase === phase;
    const isAutoNow = getAutoPhase() === phase;
    const badge = isActive ? (previewPhase ? "Pratinjau" : "Aktif") : isAutoNow ? "Otomatis" : meta.range;
    const card = el(
      "button",
      { type: "button", class: `gallery-card ${isActive ? "is-active" : ""}`, ariaLabel: `Pratinjau suasana ${meta.label}` },
      [
        el("img", { src: `./assets/bg/bg-${phase}-desktop.webp`, alt: `Lanskap ${meta.label} Nebulora`, loading: "lazy" }),
        el("div", { class: "gallery-card-label" }, [
          el("strong", { class: "gl-left" }, [createIcon(meta.symbolIcon, 16), document.createTextNode(meta.label)]),
          el("span", { text: badge })
        ])
      ]
    );
    card.addEventListener("click", () => {
      previewPhase = phase === getAutoPhase() ? null : phase;
      applyPhaseAndClock();
      renderGallery();
      showNotif(
        meta.symbolIcon,
        previewPhase ? `Pratinjau sementara: ${meta.label}. Muat ulang akan kembali otomatis.` : `Kembali ke suasana otomatis (${meta.label}).`,
        3200
      );
    });
    grid.append(card);
  });
}

const galleryResetBtn = document.getElementById("galleryResetBtn");
if (galleryResetBtn) {
  galleryResetBtn.addEventListener("click", () => {
    previewPhase = null;
    applyPhaseAndClock();
    renderGallery();
    showNotif(PHASE_META[activePhase].symbolIcon, `Kembali ke tema otomatis (${PHASE_META[activePhase].label}).`, 2600);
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
    ? `Tersinkronisasi otomatis untuk hari ini (${city.tz.replace("Asia/", "")}, metode Kemenag/Aladhan).`
    : "Menampilkan estimasi jadwal lokal (mode offline).";

  const nowMin = getCityClockParts(now, city.tz).minutes;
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
  syncAzanButtons();
}
document.getElementById("obsTestAzanBtn").addEventListener("click", () => triggerAzan());

/* ---------- 10. Mode Pemandangan (Zen Mode: tetap menampilkan cuaca) ---------- */
document.getElementById("btnZenMode").addEventListener("click", () => {
  const pop = document.getElementById("weatherPopover");
  if (pop && typeof pop.hidePopover === "function") {
    try { pop.hidePopover(); } catch {}
  }
  document.body.classList.add("zen-mode");
});
document.getElementById("btnExitZen").addEventListener("click", () => document.body.classList.remove("zen-mode"));

/* ---------- 11. Profil, Grafik Glow 7 Hari & 50 Lencana Asli ---------- */
function formatDuration(totalMin) {
  if (totalMin < 60) return `${totalMin} m`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m ? `${h}j ${m}m` : `${h} JAM`;
}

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

  // Gunakan filterUnits="userSpaceOnUse" agar garis datar 0 m tidak pernah menghilang
  const glow = document.createElementNS(svgNS, "filter");
  glow.setAttribute("id", "nebGlow");
  glow.setAttribute("filterUnits", "userSpaceOnUse");
  glow.setAttribute("x", "0"); glow.setAttribute("y", "0");
  glow.setAttribute("width", String(w)); glow.setAttribute("height", String(h));
  const blur = document.createElementNS(svgNS, "feGaussianBlur");
  blur.setAttribute("stdDeviation", "2.4");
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
    dot.setAttribute("r", p.v > 0 ? "3.8" : "2.6");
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

  // Hitung panjang path aktual agar animasi draw presisi & tidak terpotong
  let totalLen = 320;
  try {
    totalLen = Math.max(10, Math.ceil(line.getTotalLength()));
  } catch {}
  line.style.strokeDasharray = String(totalLen);
  line.style.strokeDashoffset = state.motion ? String(totalLen) : "0";
}

function makeBadgeTile(num, name, hint, unlocked) {
  const numStr = String(num).padStart(2, "0");
  const img = el("img", { src: `./assets/badges/badge-${numStr}.png`, alt: name, class: "badge-img", loading: "lazy" });
  const imgWrap = el("div", { class: "badge-img-wrap" }, [img]);
  const lockOverlay = !unlocked ? el("span", { class: "badge-lock-overlay" }, [createIcon("lock", 14)]) : null;
  if (lockOverlay) imgWrap.append(lockOverlay);

  img.addEventListener("error", () => {
    const fallback = el("div", { class: "badge-placeholder", text: `#${numStr}`, ariaLabel: name });
    imgWrap.replaceChildren(fallback);
  }, { once: true });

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
  const allGrid = document.getElementById("badgesAllGrid");
  grid.replaceChildren();
  allGrid.replaceChildren();

  const badges = getBadges();
  const unlockedNums = new Set(badges.filter((b) => b.unlocked).map((b) => b.num));
  document.getElementById("badgeCountLabel").textContent = `${unlockedNums.size} / ${badges.length}`;
  badges.forEach((b) => grid.append(makeBadgeTile(b.num, b.name, b.hint, b.unlocked)));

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

document.getElementById("toggleAllBadgesBtn").addEventListener("click", (e) => {
  const grid = document.getElementById("badgesGrid");
  const allGrid = document.getElementById("badgesAllGrid");
  const expanding = allGrid.classList.contains("hidden");
  allGrid.classList.toggle("hidden", !expanding);
  grid.classList.toggle("hidden", expanding);
  e.currentTarget.textContent = expanding ? "Tutup 50" : "Lihat 50";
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

function syncPresetChips(mins) {
  document.querySelectorAll("#presetChips [data-preset]").forEach((btn) => {
    btn.classList.toggle("is-active", Number(btn.dataset.preset) === Number(mins));
  });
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
  if (mode === "custom") syncPresetChips(Math.round(timerDuration / 60));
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
document.getElementById("customMinutes").addEventListener("input", (e) => {
  syncPresetChips(Number(e.target.value));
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

/* ---------- 13. Jurnal / Logbook (XSS-Safe + Accessible Radio Moods) ---------- */
let selectedMood = "Tenang";
document.querySelectorAll(".mood-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mood-btn").forEach((b) => {
      b.classList.remove("is-active");
      b.setAttribute("aria-checked", "false");
    });
    btn.classList.add("is-active");
    btn.setAttribute("aria-checked", "true");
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

/* ---------- 14. Pengaturan, Cadangan, Info & 5 Lanskap Audio Web Audio ---------- */
const INFO_COPY = {
  tentang: {
    title: "Tentang Nebulora",
    body: "Nebulora v1.1 · 2026 — Ruang beranda dan belajar tenang bernuansa alam serta kosmik Indonesia yang menyesuaikan 4 fase waktu (Fajar 04:30, Siang 07:00, Senja 16:30, Malam 18:30) secara 100% otomatis. Dilengkapi 100 kutipan terverifikasi, 105 gaya tipografi, 50 aset lencana segienam asli, 5 lanskap audio prosedural offline, cuaca langsung, jadwal salat akurat per zona waktu, timer fokus, kalender hari besar 2026–2027, dan jurnal pribadi.",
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
  document.getElementById("citySelect").value = state.cityId;
  document.getElementById("wpCitySelect").value = state.cityId;
  document.getElementById("toggleMotion").checked = state.motion;
  document.getElementById("toggleWeather").checked = state.weather;
  document.getElementById("toggleAmbient").checked = state.ambient;
  document.getElementById("toggleSpecialAudio").checked = state.specialAudio;
  document.getElementById("toggleAzanProfil").checked = state.azan;
  document.getElementById("toggleAzanSettings").checked = state.azan;

  document.querySelectorAll("#soundscapeSelector [data-soundscape]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.soundscape === state.soundscape);
  });

  const volSlider = document.getElementById("volumeSlider");
  const volValue = document.getElementById("volumeValue");
  if (volSlider) volSlider.value = String(state.volume);
  if (volValue) volValue.textContent = `${state.volume}%`;

  document.body.classList.toggle("reduce-motion", !state.motion);
  const osHint = document.getElementById("osMotionHint");
  if (osHint) {
    osHint.classList.toggle("hidden", !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  syncWeatherFxClasses();
  if (state.motion) wakeParticlesFn();
}

function getEffectiveWeatherFx() {
  if (todayEvent?.silent) return "clear";
  if (["rain", "mist", "clear"].includes(state.weatherFx)) return state.weatherFx;
  return isRaining && state.weather ? "rain" : "auto";
}

function isRainFxActive() {
  return getEffectiveWeatherFx() === "rain";
}

function syncWeatherFxClasses() {
  const prevRain = document.body.classList.contains("weather-rain");
  const eff = getEffectiveWeatherFx();
  document.body.classList.toggle("weather-rain", eff === "rain");
  document.body.classList.toggle("weather-mist", eff === "mist");
  document.body.classList.toggle("weather-clear", eff === "clear");
  document.querySelectorAll("[data-weather-fx]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.weatherFx === (state.weatherFx || "auto"));
  });
  const nowRain = eff === "rain";
  if (state.ambient && state.soundscape === "auto" && prevRain !== nowRain) {
    startAmbientSound();
  }
}

document.querySelectorAll("[data-weather-fx]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.weatherFx = VALID_WEATHER_FX.includes(btn.dataset.weatherFx) ? btn.dataset.weatherFx : "auto";
    saveState();
    syncWeatherFxClasses();
    const labelMap = { auto: "Otomatis (Live)", rain: "Hujan & Riak Air", mist: "Kabut Lembah", clear: "Cerah Tenang" };
    showNotif(state.weatherFx === "rain" ? "rain" : state.weatherFx === "mist" ? "fog" : "sparkle", `Efek cuaca: ${labelMap[state.weatherFx]}`, 2400);
  });
});

document.querySelectorAll("#soundscapeSelector [data-soundscape]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const pick = btn.dataset.soundscape;
    state.soundscape = VALID_SOUNDSCAPES.includes(pick) ? pick : "auto";
    saveState();
    syncSettingsUI();
    if (state.ambient && !todayEvent?.silent) startAmbientSound();
    const labels = { auto: "Otomatis mengikuti suasana", rain: "Hujan & Riak Air", wind: "Angin Pinus", night: "Jangkrik Malam", cosmic: "Drone Kosmik" };
    showNotif("sparkle", `Suara alam: ${labels[state.soundscape]}`, 2400);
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

/* ---------- 5 Lanskap Audio Prosedural (Web Audio API, bebas cipta & offline) ---------- */
function resolveSoundscapeKey() {
  if (state.soundscape && state.soundscape !== "auto") return state.soundscape;
  if (isRainFxActive()) return "rain";
  if (activePhase === "malam") return "night";
  return "wind";
}

function getAmbientTargetGain(kind) {
  const base = kind === "rain" ? 0.34 : kind === "wind" ? 0.28 : kind === "cosmic" ? 0.16 : 0.18;
  return Math.max(0.0001, base * (state.volume / 100));
}

function createNoiseBuffer(ctx, type = "pink", seconds = 3) {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  if (type === "brown") {
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 2.8;
    }
  } else {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }
  }
  return buf;
}

function stopAmbientSound() {
  if (!ambientState) return;
  const old = ambientState;
  ambientState = null;
  old.intervals.forEach((id) => clearInterval(id));
  try {
    if (audioCtx && old.master) {
      old.master.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.16);
    }
  } catch {}
  setTimeout(() => {
    old.stops.forEach((fn) => { try { fn(); } catch {} });
    old.nodes.forEach((n) => { try { n.disconnect(); } catch {} });
  }, 420);
}

function startAmbientSound() {
  stopAmbientSound();
  if (!state.ambient || todayEvent?.silent || state.volume <= 0) return;

  try {
    const ctx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    audioCtx = ctx;
    if (ctx.state === "suspended") ctx.resume();

    const kind = resolveSoundscapeKey();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.setTargetAtTime(getAmbientTargetGain(kind), ctx.currentTime, 0.45);
    master.connect(ctx.destination);

    const nodes = [master];
    const stops = [];
    const intervals = [];

    if (kind === "rain") {
      // Tirai hujan pink noise lembut + filter hangat + tetesan air acak
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, "pink", 4);
      src.loop = true;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 180;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 1350;
      src.connect(hp); hp.connect(lp); lp.connect(master);
      src.start();
      nodes.push(src, hp, lp);
      stops.push(() => src.stop());

      // Tetesan air / droplet halus acak
      const dropIv = setInterval(() => {
        if (!ambientState || audioCtx?.state !== "running") return;
        const t = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const f = 1100 + Math.random() * 1100;
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 0.58, t + 0.08);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.06, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
        osc.connect(g); g.connect(master);
        osc.start(t); osc.stop(t + 0.1);
      }, 680);
      intervals.push(dropIv);
    } else if (kind === "wind") {
      // Angin pinus lembut dengan LFO pada frekuensi bandpass & gain
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, "brown", 4);
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 340;
      bp.Q.value = 0.85;
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.085;
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = 155;
      lfo.connect(lfoDepth);
      lfoDepth.connect(bp.frequency);
      src.connect(bp); bp.connect(master);
      src.start();
      lfo.start();
      nodes.push(src, bp, lfo, lfoDepth);
      stops.push(() => src.stop(), () => lfo.stop());
    } else if (kind === "night") {
      // Udara malam tenang + derik jangkrik halus jauh
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, "brown", 3);
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 240;
      const bedGain = ctx.createGain();
      bedGain.gain.value = 0.35;
      src.connect(lp); lp.connect(bedGain); bedGain.connect(master);
      src.start();
      nodes.push(src, lp, bedGain);
      stops.push(() => src.stop());

      const cricketIv = setInterval(() => {
        if (!ambientState || audioCtx?.state !== "running") return;
        const base = ctx.currentTime + Math.random() * 0.4;
        const freq = 3950 + Math.random() * 350;
        for (let k = 0; k < 3; k++) {
          const t = base + k * 0.075;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.045, t + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
          osc.connect(g); g.connect(master);
          osc.start(t); osc.stop(t + 0.065);
        }
      }, 2800);
      intervals.push(cricketIv);
    } else {
      // Drone kosmik lembut (harmoni C3 + G3 + E4)
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 540;
      lp.connect(master);
      nodes.push(lp);

      [
        { freq: 130.81, type: "sine", gain: 0.42 },
        { freq: 196.00, type: "triangle", gain: 0.22 },
        { freq: 329.63, type: "sine", gain: 0.14 }
      ].forEach((v, idx) => {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = v.type;
        osc.frequency.value = v.freq;
        osc.detune.value = (idx - 1) * 4;
        og.gain.value = v.gain;
        osc.connect(og); og.connect(lp);
        osc.start();
        nodes.push(osc, og);
        stops.push(() => osc.stop());
      });
    }

    ambientState = { kind, master, nodes, stops, intervals };
  } catch {}
}

document.getElementById("toggleAmbient").addEventListener("change", (e) => {
  state.ambient = e.target.checked;
  saveState();
  if (state.ambient && todayEvent?.silent) {
    showNotif("moonStars", "Mode Hening Hari Suci Nyepi aktif — audio suasana dibisukan.", 4200);
    stopAmbientSound();
    return;
  }
  if (state.ambient) startAmbientSound();
  else stopAmbientSound();
});

const volumeSliderEl = document.getElementById("volumeSlider");
if (volumeSliderEl) {
  volumeSliderEl.addEventListener("input", (e) => {
    const val = Math.min(100, Math.max(0, Math.round(Number(e.target.value) || 0)));
    state.volume = val;
    const volValue = document.getElementById("volumeValue");
    if (volValue) volValue.textContent = `${val}%`;
    if (azanAudioEl) {
      azanAudioEl.volume = val / 100;
      if (val <= 0 && !azanAudioEl.paused) stopAzan(false);
    }
    if (ambientState && audioCtx) {
      if (val <= 0 || todayEvent?.silent) {
        stopAmbientSound();
      } else {
        ambientState.master.gain.setTargetAtTime(getAmbientTargetGain(ambientState.kind), audioCtx.currentTime, 0.08);
      }
    } else if (state.ambient && val > 0 && !todayEvent?.silent) {
      startAmbientSound();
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
      state = sanitizeState(parsed);
      previewPhase = null;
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
  state = sanitizeState({});
  previewPhase = null;
  stopAmbientSound();
  stopAzan(false);
  syncDailyAndWeeklyState();
  document.getElementById("resetConfirmBar").classList.add("hidden");
  syncSettingsUI(); renderProfile(); renderJournal(); applyPhaseAndClock();
  showNotif("check", "Seluruh data lokal Nebulora telah direset.", 3000);
});

/* ---------- 15. Mesin Pemandangan Hidup (Idle-Stop rAF, Burung Tinggi & Hujan) ---------- */
function startParticles(mode = "star") {
  currentParticleMode = todayEvent?.silent ? "star" : mode;

  const canvas = document.getElementById("particleCanvas");
  const ctx = canvas.getContext("2d");
  let W = window.innerWidth;
  let H = window.innerHeight;
  let rafId = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 160);
  });

  const makeItems = (specialMode, silent) => {
    const count = silent ? 12 : specialMode === "lantern" ? 20 : specialMode === "firefly" ? 28 : 42;
    return Array.from({ length: count }, (_, i) => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: specialMode === "lantern"
        ? 5 + Math.random() * 4.5
        : specialMode === "petal"
          ? 3.2 + Math.random() * 3.0
          : 0.9 + Math.random() * 1.9,
      vy: specialMode === "petal"
        ? 0.48 + Math.random() * 0.62
        : specialMode === "lantern"
          ? -(0.32 + Math.random() * 0.42)
          : 0.14 + Math.random() * 0.28,
      vx: specialMode === "petal"
        ? 0.30 + Math.random() * 0.45
        : (Math.random() - 0.5) * (silent ? 0.04 : 0.32),
      a: silent ? 0.12 + Math.random() * 0.16 : 0.36 + Math.random() * 0.52,
      phase: Math.random() * Math.PI * 2,
      speed: silent ? 0.008 + Math.random() * 0.01 : 0.016 + Math.random() * 0.026,
      kind: i % 3
    }));
  };

  let lastModeKey = `${currentParticleMode}:${Boolean(todayEvent?.silent)}`;
  let items = makeItems(currentParticleMode, Boolean(todayEvent?.silent));

  const fireflies = Array.from({ length: 12 }, () => ({
    x: Math.random() * W,
    y: H * (0.58 + Math.random() * 0.36),
    r: 1.5 + Math.random() * 1.8,
    phase: Math.random() * Math.PI * 2,
    speed: 0.018 + Math.random() * 0.022,
    vx: (Math.random() - 0.5) * 0.36,
    vy: (Math.random() - 0.5) * 0.18
  }));

  const rainCount = getDeviceKey() === "mobile" ? 64 : 110;
  const drops = Array.from({ length: rainCount }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    len: 14 + Math.random() * 20,
    vy: 8.2 + Math.random() * 5.8,
    targetY: H * (0.70 + Math.random() * 0.27)
  }));
  const ripples = [];
  const splashes = [];
  const shootingStars = [];
  const birds = [];
  const cursorSparks = [];
  let lastShootAt = performance.now() - 2500;
  let lastBirdAt = performance.now() - 4000;

  const spawnShootingStar = (bright = false) => {
    const startX = W * (0.18 + Math.random() * 0.62);
    const startY = H * (0.03 + Math.random() * 0.14); // Langit tinggi, tidak melintasi kutipan
    const speed = 10 + Math.random() * 6;
    const angle = (22 + Math.random() * 12) * (Math.PI / 180);
    shootingStars.push({
      x: startX, y: startY,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      len: bright ? 130 : 88 + Math.random() * 44,
      life: 1, decay: 0.016 + Math.random() * 0.008
    });
  };

  const spawnBirdFlock = (countBirds = 2 + Math.floor(Math.random() * 2)) => {
    if (birds.length >= 4) return;
    const add = Math.min(countBirds, 4 - birds.length);
    const fromLeft = Math.random() > 0.3;
    // Langit tinggi (7%–19% tinggi layar) agar tidak melintasi sapaan atau kutipan tengah
    const baseY = H * (0.07 + Math.random() * 0.12);
    const baseSpeed = 0.95 + Math.random() * 0.5;
    for (let i = 0; i < add; i++) {
      birds.push({
        x: fromLeft ? -28 - i * 30 : W + 28 + i * 30,
        y: baseY + (Math.random() - 0.5) * 18,
        vx: (fromLeft ? 1 : -1) * (baseSpeed + Math.random() * 0.22),
        size: 5.0 + Math.random() * 2.8,
        wingPhase: Math.random() * Math.PI * 2,
        wingSpeed: 0.11 + Math.random() * 0.04
      });
    }
  };

  phaseTransitionFn = (phase) => {
    if (!state.motion || todayEvent?.silent) return;
    if (phase === "malam") spawnShootingStar(true);
    else spawnBirdFlock(3);
    wake();
  };

  if (window.matchMedia("(pointer: fine)").matches) {
    let lastSpark = 0;
    window.addEventListener("pointermove", (e) => {
      if (!state.motion || todayEvent?.silent) return;
      const nowTs = performance.now();
      if (nowTs - lastSpark < 40) return;
      lastSpark = nowTs;
      if (cursorSparks.length < 24) {
        cursorSparks.push({
          x: e.clientX + (Math.random() - 0.5) * 10,
          y: e.clientY + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 0.65,
          vy: -0.35 - Math.random() * 0.5,
          r: 1.4 + Math.random() * 1.8,
          life: 1
        });
      }
    }, { passive: true });
  }

  setTimeout(() => {
    if (!state.motion || todayEvent?.silent || isRainFxActive()) return;
    if (activePhase === "malam") spawnShootingStar(false);
    else spawnBirdFlock(2);
    wake();
  }, 1800);

  function drawBird(b) {
    const flap = Math.sin(b.wingPhase) * b.size * 0.58;
    const isLight = activePhase === "siang";
    ctx.strokeStyle = isLight ? "rgba(26, 62, 70, 0.36)" : "rgba(255, 245, 232, 0.36)";
    ctx.lineWidth = 1.15;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(b.x - b.size, b.y - flap);
    ctx.quadraticCurveTo(b.x - b.size * 0.35, b.y - b.size * 0.3 - flap * 0.3, b.x, b.y);
    ctx.quadraticCurveTo(b.x + b.size * 0.35, b.y - b.size * 0.3 - flap * 0.3, b.x + b.size, b.y - flap);
    ctx.stroke();
  }

  function tick(nowTs = performance.now()) {
    rafId = 0;
    if (document.hidden || !state.motion) {
      ctx.clearRect(0, 0, W, H);
      return;
    }

    const isSilent = Boolean(todayEvent?.silent);
    const specialMode = isSilent ? "star" : currentParticleMode;
    const modeKey = `${specialMode}:${isSilent}`;
    if (modeKey !== lastModeKey) {
      lastModeKey = modeKey;
      items = makeItems(specialMode, isSilent);
    }

    ctx.clearRect(0, 0, W, H);
    const raining = isRainFxActive();

    items.forEach((p) => {
      p.phase += p.speed;
      if (specialMode !== "star") {
        p.x += p.vx; p.y += p.vy;
      } else if (activePhase === "siang") {
        p.x += Math.sin(p.phase * 0.7) * 0.36 + 0.22;
        p.y += p.vy * 0.9;
      } else if (activePhase === "fajar" || activePhase === "senja") {
        p.x += Math.sin(p.phase * 0.6) * 0.22 + 0.12;
        p.y -= p.vy * 0.55;
      } else {
        p.x += p.vx * 0.15;
        p.y += p.vy * 0.08;
      }

      if (p.y < -20) p.y = H + 20;
      if (p.y > H + 20) p.y = -20;
      if (p.x < -20) p.x = W + 20;
      if (p.x > W + 20) p.x = -20;

      const alpha = p.a * (0.55 + 0.45 * Math.sin(p.phase));
      ctx.save();
      if (specialMode === "lantern") {
        ctx.fillStyle = `rgba(246,185,126,${alpha})`;
        ctx.shadowColor = "rgba(246,185,126,0.8)";
        ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.78, p.r, 0, 0, Math.PI * 2); ctx.fill();
      } else if (specialMode === "petal") {
        ctx.translate(p.x, p.y); ctx.rotate(p.phase);
        ctx.fillStyle = `rgba(255,212,220,${alpha})`;
        ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      } else if (specialMode === "firefly") {
        ctx.fillStyle = `rgba(170,248,186,${alpha})`;
        ctx.shadowColor = "rgba(110,231,183,0.9)";
        ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      } else if (specialMode === "sparkle") {
        ctx.fillStyle = `rgba(255,250,224,${alpha})`;
        ctx.translate(p.x, p.y);
        const s = p.r * 1.5;
        ctx.beginPath();
        ctx.moveTo(0, -s); ctx.quadraticCurveTo(0, 0, s, 0); ctx.quadraticCurveTo(0, 0, 0, s);
        ctx.quadraticCurveTo(0, 0, -s, 0); ctx.quadraticCurveTo(0, 0, 0, -s);
        ctx.fill();
      } else if (activePhase === "siang") {
        if (p.kind === 0) {
          ctx.fillStyle = `rgba(255,255,255,${alpha * 0.92})`;
          ctx.shadowColor = "rgba(255,252,232,0.85)";
          ctx.shadowBlur = 7;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.05, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.translate(p.x, p.y); ctx.rotate(p.phase * 0.8);
          ctx.fillStyle = p.kind === 1 ? `rgba(44,110,99,${alpha * 0.56})` : `rgba(255,244,210,${alpha * 0.82})`;
          ctx.beginPath(); ctx.ellipse(0, 0, p.r * 2.1, p.r * 0.65, 0, 0, Math.PI * 2); ctx.fill();
        }
      } else if (activePhase === "fajar") {
        ctx.fillStyle = p.kind === 0 ? `rgba(255,244,214,${alpha * 0.85})` : `rgba(246,185,126,${alpha * 0.72})`;
        ctx.shadowColor = "rgba(246,185,126,0.55)"; ctx.shadowBlur = 7;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.95, 0, Math.PI * 2); ctx.fill();
      } else if (activePhase === "senja") {
        if (p.kind === 0) {
          ctx.translate(p.x, p.y); ctx.rotate(p.phase);
          ctx.fillStyle = `rgba(253,186,164,${alpha * 0.72})`;
          ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.6, p.r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = `rgba(252,211,161,${alpha * 0.85})`;
          ctx.shadowColor = "rgba(252,211,161,0.6)"; ctx.shadowBlur = 7;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        ctx.fillStyle = `rgba(236,250,255,${alpha})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        if (p.r > 2.0 && p.y < H * 0.62) {
          ctx.strokeStyle = `rgba(186,248,228,${alpha * 0.7})`;
          ctx.lineWidth = 0.8;
          const fl = p.r * 2.8;
          ctx.beginPath();
          ctx.moveTo(p.x - fl, p.y); ctx.lineTo(p.x + fl, p.y);
          ctx.moveTo(p.x, p.y - fl); ctx.lineTo(p.x, p.y + fl);
          ctx.stroke();
        }
      }
      ctx.restore();
    });

    if (!isSilent && (activePhase === "malam" || activePhase === "senja")) {
      fireflies.forEach((f) => {
        f.phase += f.speed;
        f.x += f.vx + Math.sin(f.phase * 0.8) * 0.25;
        f.y += f.vy + Math.cos(f.phase * 1.1) * 0.16;
        if (f.x < -10) f.x = W + 10;
        if (f.x > W + 10) f.x = -10;
        if (f.y < H * 0.56) f.y = H * 0.92;
        if (f.y > H * 0.97) f.y = H * 0.60;
        const fa = 0.22 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(f.phase), 2);
        ctx.save();
        ctx.fillStyle = activePhase === "malam" ? `rgba(140,252,202,${fa})` : `rgba(255,222,164,${fa})`;
        ctx.shadowColor = activePhase === "malam" ? "rgba(110,231,183,0.9)" : "rgba(246,185,126,0.9)";
        ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    }

    if (!isSilent && activePhase === "malam" && nowTs - lastShootAt > 5600 + Math.random() * 3800) {
      lastShootAt = nowTs;
      spawnShootingStar(false);
    }
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      s.x += s.vx; s.y += s.vy; s.life -= s.decay;
      if (s.life <= 0) { shootingStars.splice(i, 1); continue; }
      const mag = Math.hypot(s.vx, s.vy) || 1;
      const tx = s.x - (s.vx / mag) * s.len;
      const ty = s.y - (s.vy / mag) * s.len;
      const g = ctx.createLinearGradient(tx, ty, s.x, s.y);
      g.addColorStop(0, "rgba(110,231,183,0)");
      g.addColorStop(0.7, `rgba(220,248,255,${s.life * 0.55})`);
      g.addColorStop(1, `rgba(255,255,255,${s.life * 0.95})`);
      ctx.save(); ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(s.x, s.y); ctx.stroke(); ctx.restore();
    }

    if (!isSilent && !raining && activePhase !== "malam" && birds.length === 0 && nowTs - lastBirdAt > 12000 + Math.random() * 6000) {
      lastBirdAt = nowTs;
      spawnBirdFlock(2 + Math.floor(Math.random() * 2));
    }
    for (let i = birds.length - 1; i >= 0; i--) {
      const b = birds[i];
      b.x += b.vx;
      b.y += Math.sin(b.wingPhase * 0.45) * 0.14;
      b.wingPhase += b.wingSpeed;
      if (b.x < -120 || b.x > W + 120) { birds.splice(i, 1); continue; }
      drawBird(b);
    }

    if (!isSilent && raining) {
      const isLight = activePhase === "siang";
      ctx.save();
      ctx.strokeStyle = isLight ? "rgba(44, 108, 122, 0.30)" : "rgba(214, 238, 255, 0.42)";
      ctx.lineWidth = 1.05; ctx.lineCap = "round";
      ctx.beginPath();
      drops.forEach((d) => {
        const slant = d.len * 0.22;
        d.y += d.vy; d.x -= d.vy * 0.22;
        if (d.y >= d.targetY || d.y > H + 10) {
          if (ripples.length < 24) ripples.push({ x: d.x, y: Math.min(H - 6, d.targetY), rx: 2, maxRx: 14 + Math.random() * 14, life: 0.72 });
          if (splashes.length < 32) splashes.push({ x: d.x, y: Math.min(H - 6, d.targetY), vx: (Math.random() - 0.5) * 1.4, vy: -(1.0 + Math.random() * 1.2), life: 0.65 });
          d.y = -24 - Math.random() * 40;
          d.x = Math.random() * (W + 160);
          d.targetY = H * (0.70 + Math.random() * 0.27);
        }
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - slant, d.y + d.len);
      });
      ctx.stroke();

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.rx += 0.42; rp.life -= 0.018;
        if (rp.life <= 0 || rp.rx >= rp.maxRx) { ripples.splice(i, 1); continue; }
        ctx.strokeStyle = isLight ? `rgba(255, 255, 255, ${rp.life * 0.72})` : `rgba(186, 240, 255, ${rp.life * 0.58})`;
        ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.rx, rp.rx * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
      }
      for (let i = splashes.length - 1; i >= 0; i--) {
        const sp = splashes[i];
        sp.x += sp.vx; sp.y += sp.vy; sp.vy += 0.14; sp.life -= 0.045;
        if (sp.life <= 0) { splashes.splice(i, 1); continue; }
        ctx.fillStyle = isLight ? `rgba(255, 255, 255, ${sp.life * 0.72})` : `rgba(218, 244, 255, ${sp.life * 0.72})`;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, 1.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    for (let i = cursorSparks.length - 1; i >= 0; i--) {
      const cs = cursorSparks[i];
      cs.x += cs.vx; cs.y += cs.vy; cs.life -= 0.028;
      if (cs.life <= 0) { cursorSparks.splice(i, 1); continue; }
      ctx.save();
      ctx.fillStyle = activePhase === "siang"
        ? `rgba(44, 110, 99, ${cs.life * 0.52})`
        : activePhase === "malam"
          ? `rgba(110, 231, 183, ${cs.life * 0.78})`
          : `rgba(253, 214, 164, ${cs.life * 0.78})`;
      ctx.beginPath(); ctx.arc(cs.x, cs.y, cs.r * cs.life, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    rafId = requestAnimationFrame(tick);
  }

  function wake() {
    if (!rafId && !document.hidden && state.motion) {
      rafId = requestAnimationFrame(tick);
    }
  }
  wakeParticlesFn = wake;
  document.addEventListener("visibilitychange", wake);
  wake();
}

/* ---------- 16. Splash Screen, Paralaks Latar & Cahaya Kursor (Idle-Stop rAF) ---------- */
function initSplashScreen() {
  const splash = document.getElementById("splashScreen");
  const markReady = () => document.body.classList.add("is-ready");
  if (!splash) { markReady(); return; }

  const finish = () => {
    if (splash.classList.contains("is-done")) return;
    splash.classList.add("is-done");
    markReady();
    setTimeout(() => { splash.style.display = "none"; }, 660);
  };
  if (!state.motion || todayEvent?.silent) {
    splash.classList.add("is-done");
    splash.style.display = "none";
    markReady();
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

  const apply = () => {
    rafId = 0;
    const x = !state.motion || todayEvent?.silent ? 0 : nextX;
    const y = !state.motion || todayEvent?.silent ? 0 : nextY;
    layers.forEach((layer) => {
      layer.style.setProperty("--px", `${x.toFixed(2)}px`);
      layer.style.setProperty("--py", `${y.toFixed(2)}px`);
    });
  };

  window.addEventListener("pointermove", (e) => {
    if (!state.motion || todayEvent?.silent) return;
    const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
    const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
    nextX = Math.max(-10, Math.min(10, -nx * 20));
    nextY = Math.max(-10, Math.min(10, -ny * 20));
    if (!rafId) rafId = requestAnimationFrame(apply);
  }, { passive: true });
}

function initCursorGlow() {
  const glow = document.getElementById("cursorGlow");
  if (!glow || !window.matchMedia("(pointer: fine)").matches) return;
  let tx = -500, ty = -500, cx = -500, cy = -500, rafId = 0;

  const step = () => {
    rafId = 0;
    if (!state.motion || todayEvent?.silent) return;
    cx += (tx - cx) * 0.14;
    cy += (ty - cy) * 0.14;
    glow.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    if (Math.abs(tx - cx) > 0.3 || Math.abs(ty - cy) > 0.3) {
      rafId = requestAnimationFrame(step);
    }
  };

  window.addEventListener("pointermove", (e) => {
    tx = e.clientX - 120;
    ty = e.clientY - 120;
    if (state.motion && !todayEvent?.silent) {
      glow.classList.add("is-visible");
      if (!rafId) rafId = requestAnimationFrame(step);
    }
  }, { passive: true });

  document.addEventListener("pointerleave", () => {
    glow.classList.remove("is-visible");
  });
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

let bgResizeTimer = 0;
window.addEventListener("resize", () => {
  clearTimeout(bgResizeTimer);
  bgResizeTimer = setTimeout(() => {
    const nextDevice = getDeviceKey();
    if (nextDevice !== currentBgDevice) {
      currentBgDevice = nextDevice;
      currentBgUrl = "";
      applyPhaseAndClock();
    } else {
      updateWeatherUI();
    }
    if (weatherPopoverEl?.matches?.(":popover-open")) alignWeatherCaret();
  }, 180);
});

renderQuote(currentQuoteIndex, false);
renderPortalCarousel();
renderProfile();
renderJournal();
updateTimerUI();
syncSettingsUI();
initSplashScreen();
initParallax();
initCursorGlow();
startParticles(todayEvent ? todayEvent.effect : "star");
fetchWeather(false);
fetchPrayerTimes(false);
appInitialized = true;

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
