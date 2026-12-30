import quotes from "./quotes.js";
import { getTodaySpecialEvent } from "./events.js";

const STORAGE_KEY = "nebulora_state_v1";
const defaultState = {
  name: "Penjelajah",
  avatar: "",
  phaseChoice: "auto",
  motion: true,
  weather: true,
  ambient: false,
  specialAudio: true,
  azan: false,
  streak: 1,
  lastVisit: "",
  sessionsToday: 0,
  totalSessions: 0,
  totalMinutes: 0,
  journal: []
};

let state = loadState();
let notifTimeout = null;
let audioCtx = null;
let ambientNode = null;

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return { ...defaultState, ...saved };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function showNotif(icon, text, duration = 6000) {
  const el = document.getElementById("floatingNotif");
  document.getElementById("notifIcon").textContent = icon;
  document.getElementById("notifText").textContent = text;
  el.classList.add("is-visible");
  clearTimeout(notifTimeout);
  if (duration > 0) {
    notifTimeout = setTimeout(() => el.classList.remove("is-visible"), duration);
  }
}
document.getElementById("notifClose").addEventListener("click", () => {
  document.getElementById("floatingNotif").classList.remove("is-visible");
});

/* ---------- 1. Tema 4 Waktu & Background ---------- */
function getAutoPhase(hour) {
  if (hour >= 4 && hour < 7) return "fajar";
  if (hour >= 7 && hour < 16) return "siang";
  if (hour >= 16 && hour < 19) return "senja";
  return "malam";
}

function getPhaseMeta(phase) {
  const map = {
    fajar: { label: "Fajar", greeting: "Selamat fajar", symbol: "🌅", weatherIcon: "🌤️", temp: 24 },
    siang: { label: "Siang", greeting: "Selamat siang", symbol: "☀️", weatherIcon: "☀️", temp: 29 },
    senja: { label: "Senja", greeting: "Selamat senja", symbol: "🌇", weatherIcon: "🌤️", temp: 26 },
    malam: { label: "Malam", greeting: "Selamat malam", symbol: "🌙", weatherIcon: "🌙", temp: 24 }
  };
  return map[phase] || map.malam;
}

function applyPhaseAndClock() {
  const now = new Date();
  const phase = state.phaseChoice === "auto" ? getAutoPhase(now.getHours()) : state.phaseChoice;
  const meta = getPhaseMeta(phase);
  document.documentElement.setAttribute("data-phase", phase);

  const isMobile = window.matchMedia("(max-width: 640px)").matches;
  const device = isMobile ? "mobile" : "desktop";
  document.getElementById("bgLayer").style.backgroundImage = `url('./assets/bg/bg-${phase}-${device}.jpg')`;
  document.getElementById("phaseSymbol").textContent = meta.symbol;

  const dateText = now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const timeText = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  document.getElementById("greetingLine").textContent = `${meta.greeting}, ${state.name} · ${dateText}`;
  document.getElementById("weatherIcon").textContent = meta.weatherIcon;
  document.getElementById("weatherSummary").textContent = `Cerah · ${meta.temp}°C · ${meta.label} · ${timeText}`;
  document.getElementById("journalDateLabel").textContent = dateText;
}

/* ---------- 2. Kutipan & 105 Gaya Tipografi ---------- */
function getStyleClass(styleId) {
  if ([5, 15, 82].includes(styleId)) return "quote-style-mono";
  if (styleId >= 16 && styleId <= 30) return "quote-style-poetic";
  if (styleId >= 31 && styleId <= 45) return "quote-style-stoic";
  if (styleId >= 46 && styleId <= 60) return "quote-style-bold";
  if (styleId >= 91) return "quote-style-clean";
  return "quote-style-cosmic";
}

function renderDailyQuote() {
  const dayIndex = Math.floor(Date.now() / 86400000) % quotes.length;
  const q = quotes[dayIndex];
  const stage = document.getElementById("quoteStage");
  stage.className = `quote-stage ${getStyleClass(q.styleId)}`;

  let htmlText = q.text;
  if (q.accentKeyword && q.text.includes(q.accentKeyword)) {
    htmlText = q.text.replace(q.accentKeyword, `<span class="accent-word">${q.accentKeyword}</span>`);
  }
  document.getElementById("quoteText").innerHTML = `“${htmlText}”`;
  document.getElementById("quoteAuthor").textContent = `— ${q.author} —`;
}

/* ---------- 3. Portal Carousel (Ruang Utama) ---------- */
const portals = [
  { title: "RUANG BELAJAR", sub: "Klik untuk masuk", atlasLevel: "belajar" },
  { title: "PERPUSTAKAAN", sub: "Koleksi bacaan & arsip", atlasLevel: "home" },
  { title: "GALERI ALAM", sub: "Lanskap & cuaca", atlasLevel: "home" },
  { title: "OBSERVATORIUM", sub: "Langit & semesta", atlasLevel: "home" }
];
let portalIndex = 0;

function renderPortalCarousel() {
  const p = portals[portalIndex];
  document.getElementById("portalTitle").textContent = p.title;
  document.getElementById("portalSub").textContent = p.sub;
  const dots = document.getElementById("carouselDots");
  dots.innerHTML = portals.map((_, i) => `<button class="carousel-dot ${i === portalIndex ? "is-active" : ""}" data-idx="${i}" aria-label="Ruang ${i + 1}"></button>`).join("");
  dots.querySelectorAll(".carousel-dot").forEach(btn => {
    btn.addEventListener("click", () => { portalIndex = Number(btn.dataset.idx); renderPortalCarousel(); });
  });
}

document.getElementById("portalPrev").addEventListener("click", () => {
  portalIndex = (portalIndex - 1 + portals.length) % portals.length;
  renderPortalCarousel();
});
document.getElementById("portalNext").addEventListener("click", () => {
  portalIndex = (portalIndex + 1) % portals.length;
  renderPortalCarousel();
});
document.getElementById("portalBtn").addEventListener("click", (e) => {
  const btn = e.currentTarget;
  btn.classList.remove("is-entering");
  void btn.offsetWidth;
  btn.classList.add("is-entering");
  setTimeout(() => openPanel("panelAtlas", portals[portalIndex].atlasLevel), 260);
});

/* ---------- 4. Panel Modal & Atlas 2 Tingkat ---------- */
function openPanel(id, atlasLevel = "home") {
  document.querySelectorAll(".panel-backdrop").forEach(p => p.classList.remove("is-open"));
  const target = document.getElementById(id);
  if (target) target.classList.add("is-open");
  if (id === "panelAtlas") renderAtlas(atlasLevel);
}

document.querySelectorAll("[data-panel]").forEach(btn => {
  btn.addEventListener("click", () => openPanel(btn.dataset.panel));
});
document.querySelectorAll(".panel-backdrop").forEach(backdrop => {
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop || e.target.hasAttribute("data-close")) {
      backdrop.classList.remove("is-open");
    }
  });
});

function renderAtlas(level) {
  const map = document.getElementById("atlasMap");
  const backBtn = document.getElementById("atlasBackBtn");
  const caption = document.getElementById("atlasCaption");

  if (level === "home") {
    backBtn.classList.add("hidden");
    caption.textContent = "Peta Ruang Utama";
    map.innerHTML = `
      <button class="atlas-node is-hub"><strong>Nebulora</strong><span class="muted-small">Beranda Utama</span></button>
      <button class="atlas-node" data-go="belajar"><strong>Ruang Belajar</strong><span class="muted-small">Buka sub-ruang ilmu</span></button>
      <button class="atlas-node"><strong>Perpustakaan</strong><span class="muted-small">Segera hadir</span></button>
      <button class="atlas-node"><strong>Galeri Alam</strong><span class="muted-small">Segera hadir</span></button>
      <button class="atlas-node"><strong>Observatorium</strong><span class="muted-small">Segera hadir</span></button>
    `;
    map.querySelector("[data-go='belajar']").addEventListener("click", () => renderAtlas("belajar"));
  } else {
    backBtn.classList.remove("hidden");
    caption.textContent = "Peta Ruang Belajar";
    map.innerHTML = `
      <button class="atlas-node is-hub"><strong>Ruang Belajar</strong><span class="muted-small">Pusat Bidang Ilmu</span></button>
      <button class="atlas-node"><strong>Ilmu Alam</strong><span class="muted-small">Segera hadir</span></button>
      <button class="atlas-node"><strong>Kosmos</strong><span class="muted-small">Segera hadir</span></button>
      <button class="atlas-node"><strong>Sejarah</strong><span class="muted-small">Segera hadir</span></button>
      <button class="atlas-node"><strong>Filsafat</strong><span class="muted-small">Segera hadir</span></button>
    `;
  }
}
document.getElementById("atlasBackBtn").addEventListener("click", () => renderAtlas("home"));

/* ---------- 5. Mode Pemandangan (Zen Mode) ---------- */
document.getElementById("btnZenMode").addEventListener("click", () => document.body.classList.add("zen-mode"));
document.getElementById("btnExitZen").addEventListener("click", () => document.body.classList.remove("zen-mode"));

/* ---------- 6. Profil & Statistik ---------- */
function renderProfile() {
  document.getElementById("profileName").textContent = state.name;
  document.getElementById("statStreak").textContent = state.streak;
  document.getElementById("statSessions").textContent = state.totalSessions;
  document.getElementById("statMinutes").textContent = `${state.totalMinutes} m`;
  document.getElementById("timerDailyStat").textContent = `Sesi hari ini · ${state.sessionsToday} selesai`;
  const img = document.getElementById("avatarImg");
  img.src = state.avatar || "./assets/logo/logo-nebulora-icon.png";
}

document.getElementById("editNameBtn").addEventListener("click", () => {
  const next = prompt("Masukkan nama panggilan:", state.name);
  if (next && next.trim()) {
    state.name = next.trim();
    saveState();
    renderProfile();
    applyPhaseAndClock();
  }
});

document.getElementById("avatarInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    state.avatar = reader.result;
    saveState();
    renderProfile();
  };
  reader.readAsDataURL(file);
});

/* ---------- 7. Timer Fokus ---------- */
let timerMode = "focus";
let timerDuration = 25 * 60;
let timerRemaining = timerDuration;
let timerInterval = null;
let timerMuted = false;

function playChime() {
  if (timerMuted) return;
  try {
    const ctx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    audioCtx = ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.5);
  } catch {}
}

function updateTimerUI() {
  const m = String(Math.floor(timerRemaining / 60)).padStart(2, "0");
  const s = String(timerRemaining % 60).padStart(2, "0");
  document.getElementById("timerDisplay").textContent = `${m}:${s}`;
  document.getElementById("timerModeLabel").textContent = timerMode === "break" ? "Istirahat" : "Fokus";
  const pct = 1 - timerRemaining / timerDuration;
  document.getElementById("timerProgress").style.strokeDashoffset = String(490 * (1 - pct));
}

function setTimerMode(mode, customMin = 45) {
  clearInterval(timerInterval);
  timerInterval = null;
  document.getElementById("timerStartPause").textContent = "Mulai";
  timerMode = mode;
  timerDuration = mode === "focus" ? 25 * 60 : mode === "break" ? 5 * 60 : Math.max(1, customMin) * 60;
  timerRemaining = timerDuration;
  updateTimerUI();
}

document.querySelectorAll("#timerModes .seg-pill").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#timerModes .seg-pill").forEach(b => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    const m = btn.dataset.mode;
    document.getElementById("customTimerRow").classList.toggle("hidden", m !== "custom");
    setTimerMode(m, Number(document.getElementById("customMinutes").value || 45));
  });
});

document.getElementById("applyCustomTimer").addEventListener("click", () => {
  setTimerMode("custom", Number(document.getElementById("customMinutes").value || 45));
});

document.getElementById("timerStartPause").addEventListener("click", (e) => {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    e.currentTarget.textContent = "Mulai";
  } else {
    e.currentTarget.textContent = "Jeda";
    timerInterval = setInterval(() => {
      timerRemaining -= 1;
      if (timerRemaining <= 0) {
        clearInterval(timerInterval);
        timerInterval = null;
        document.getElementById("timerStartPause").textContent = "Mulai";
        playChime();
        if (timerMode !== "break") {
          state.sessionsToday += 1;
          state.totalSessions += 1;
          state.totalMinutes += Math.round(timerDuration / 60);
          saveState();
          renderProfile();
        }
        showNotif("⏳", timerMode === "break" ? "Waktu istirahat selesai." : "Sesi fokus selesai! Istirahat sejenak.");
        timerRemaining = timerDuration;
      }
      updateTimerUI();
    }, 1000);
  }
});

document.getElementById("timerReset").addEventListener("click", () => setTimerMode(timerMode, Number(document.getElementById("customMinutes").value || 45)));
document.getElementById("timerMute").addEventListener("click", (e) => {
  timerMuted = !timerMuted;
  e.currentTarget.textContent = timerMuted ? "🔕" : "🔔";
});

/* ---------- 8. Jurnal / Logbook ---------- */
let selectedMood = "Tenang";
document.querySelectorAll(".mood-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mood-btn").forEach(b => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    selectedMood = btn.dataset.mood;
  });
});

function renderJournal() {
  const list = document.getElementById("journalList");
  if (!state.journal.length) {
    list.innerHTML = `<p class="muted-small">Belum ada catatan tersimpan.</p>`;
    return;
  }
  list.innerHTML = state.journal.slice(0, 5).map(item => `
    <div class="journal-item">
      <div class="journal-item-meta"><span>${item.mood}</span><span>${item.date}</span></div>
      <div>${item.text}</div>
    </div>
  `).join("");
}

document.getElementById("saveJournalBtn").addEventListener("click", () => {
  const input = document.getElementById("journalInput");
  const text = input.value.trim();
  if (!text) return;
  const date = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short" });
  state.journal.unshift({ text, mood: selectedMood, date });
  input.value = "";
  saveState();
  renderJournal();
  showNotif("📓", "Catatan jurnal tersimpan.");
});

/* ---------- 9. Pengaturan, Azan & Info ---------- */
const infoCopy = {
  tentang: { title: "Tentang Nebulora", body: "Nebulora adalah ruang beranda dan belajar tenang bernuansa alam serta kosmik Indonesia yang menyesuaikan 4 fase waktu secara otomatis." },
  privasi: { title: "Kebijakan Privasi", body: "Seluruh data Anda (nama panggilan, foto avatar, statistik fokus, jurnal, dan preferensi) tersimpan lokal di perangkat Anda melalui localStorage tanpa dikirim ke server eksternal." },
  kontak: { title: "Kontak", body: "Ada saran atau masukan untuk Nebulora? Anda dapat menghubungi pengembang melalui halaman repositori GitHub proyek Nebulora." }
};

document.querySelectorAll("[data-info]").forEach(btn => {
  btn.addEventListener("click", () => {
    const item = infoCopy[btn.dataset.info];
    document.getElementById("infoTitle").textContent = item.title;
    document.getElementById("infoBody").textContent = item.body;
    openPanel("panelInfo");
  });
});

function syncSettingsUI() {
  document.querySelectorAll("#phaseSelector .seg-pill").forEach(btn => {
    btn.classList.toggle("is-active", btn.dataset.phaseChoice === state.phaseChoice);
  });
  document.getElementById("toggleMotion").checked = state.motion;
  document.getElementById("toggleWeather").checked = state.weather;
  document.getElementById("toggleAmbient").checked = state.ambient;
  document.getElementById("toggleSpecialAudio").checked = state.specialAudio;
  document.getElementById("toggleAzanProfil").checked = state.azan;
  document.getElementById("toggleAzanSettings").checked = state.azan;
  document.body.classList.toggle("reduce-motion", !state.motion);
}

document.querySelectorAll("#phaseSelector .seg-pill").forEach(btn => {
  btn.addEventListener("click", () => {
    state.phaseChoice = btn.dataset.phaseChoice;
    saveState();
    syncSettingsUI();
    applyPhaseAndClock();
  });
});

document.getElementById("toggleMotion").addEventListener("change", (e) => {
  state.motion = e.target.checked;
  saveState();
  syncSettingsUI();
});
document.getElementById("toggleWeather").addEventListener("change", (e) => {
  state.weather = e.target.checked;
  saveState();
});
document.getElementById("toggleSpecialAudio").addEventListener("change", (e) => {
  state.specialAudio = e.target.checked;
  saveState();
});

function setAzanEnabled(enabled) {
  state.azan = enabled;
  saveState();
  syncSettingsUI();
}
document.getElementById("toggleAzanProfil").addEventListener("change", (e) => setAzanEnabled(e.target.checked));
document.getElementById("toggleAzanSettings").addEventListener("change", (e) => setAzanEnabled(e.target.checked));

document.getElementById("testAzanBtn").addEventListener("click", () => {
  const audio = document.getElementById("azanAudio");
  showNotif("🕌", "Tes Suara Azan · Nebulora", 8000);
  audio.currentTime = 0;
  audio.play().catch(() => showNotif("ℹ️", "Letakkan file azan.mp3 di ./assets/audio/azan.mp3"));
});

/* Audio Suasana (Web Audio API — tanpa perlu file tambahan) */
function toggleAmbientSound(on) {
  if (!on) {
    if (ambientNode) { try { ambientNode.stop(); } catch {} ambientNode = null; }
    return;
  }
  try {
    const ctx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    audioCtx = ctx;
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.04;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    source.connect(filter);
    filter.connect(ctx.destination);
    source.start();
    ambientNode = source;
  } catch {}
}
document.getElementById("toggleAmbient").addEventListener("change", (e) => {
  state.ambient = e.target.checked;
  saveState();
  toggleAmbientSound(state.ambient);
});

document.getElementById("resetDataBtn").addEventListener("click", () => {
  if (confirm("Reset semua data lokal Nebulora?")) {
    localStorage.removeItem(STORAGE_KEY);
    state = { ...defaultState };
    syncSettingsUI();
    renderProfile();
    renderJournal();
    applyPhaseAndClock();
  }
});

/* ---------- 10. Partikel Alam & Tanggal Khusus ---------- */
function startParticles(mode = "star") {
  const canvas = document.getElementById("particleCanvas");
  const ctx = canvas.getContext("2d");
  const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
  resize();
  window.addEventListener("resize", resize);

  const count = mode === "lantern" ? 18 : 36;
  const items = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: mode === "lantern" ? 4 + Math.random() * 5 : 1.2 + Math.random() * 2,
    vy: mode === "petal" ? 0.5 + Math.random() * 0.7 : mode === "lantern" ? -(0.3 + Math.random() * 0.5) : (Math.random() - 0.5) * 0.12,
    vx: (Math.random() - 0.5) * 0.3,
    a: 0.3 + Math.random() * 0.6
  }));

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (state.motion) {
      items.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -20) p.y = canvas.height + 20;
        if (p.y > canvas.height + 20) p.y = -20;
        if (p.x < -20) p.x = canvas.width + 20;
        if (p.x > canvas.width + 20) p.x = -20;
        ctx.beginPath();
        ctx.fillStyle = mode === "lantern" ? `rgba(246,185,126,${p.a})` : mode === "petal" ? `rgba(255,215,220,${p.a})` : `rgba(255,255,255,${p.a})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    requestAnimationFrame(tick);
  }
  tick();
}

/* ---------- Inisialisasi ---------- */
const todayEvent = getTodaySpecialEvent();
applyPhaseAndClock();
setInterval(applyPhaseAndClock, 15000);
renderDailyQuote();
renderPortalCarousel();
renderProfile();
renderJournal();
updateTimerUI();
syncSettingsUI();
startParticles(todayEvent ? todayEvent.effect : "star");
if (todayEvent) showNotif(todayEvent.icon, todayEvent.message, 8000);
