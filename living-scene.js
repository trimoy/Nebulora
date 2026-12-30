import { getMoonInfo, getSunArc, getMoonArc } from "./sky.js";

/**
 * Nebulora — Mesin Pemandangan Hidup Hybrid v2 (living-scene.js)
 * Melapisi lukisan gunung-danau asli Google Drive (.webp) dengan atmosfer hidup:
 * - Awan volumetric wispy offscreen sprite (bebas tepi oval terpotong) bergerak parallax
 * - Pencahayaan Matahari & Bulan real-time + Cakram Fase Bulan Akurat (earthshine adaptif)
 * - Pantulan cahaya matahari/bulan berbentuk pita gradien lembut di permukaan danau
 * - Riak air & gelombang konsentris interaktif saat danau disentuh / diklik / diseret
 * - Ranting & pohon pinus tepi organik (feathered needle boughs) lentur tertiup angin
 * - Satwa liar halus: burung (langit tinggi), kupu-kupu bersayap anggun (tepi hutan), kunang-kunang
 * - Hujan miring mengikuti angin, percikan air, & kilat jauh (Badai Petir)
 * - Bintang berkelip, kilau Bima Sakti sangat halus (Bulan Baru), & bintang jatuh
 * - Jejak debu bintang kursor (desktop) & efek tanggal khusus / Mode Hening Nyepi
 */

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function getLakeHorizonY(W, H) {
  // Selaras dengan garis cakrawala danau asli pada lukisan Drive (desktop ~0.735, mobile ~0.695)
  return H * (W <= 640 ? 0.695 : 0.735);
}

/**
 * PRNG deterministik ringan agar bentuk awan & pinus selalu indah & stabil tanpa flicker.
 */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Menggambar cakram bulan realistis (maria halus + terminator kurva eksak + earthshine adaptif).
 * `earthshineAlpha` lebih tipis saat senja/fajar agar sisi gelap menyatu dengan langit sore/pagi.
 */
function buildMoonSprite(moonInfo, sizePx = 128, earthshineAlpha = 0.34) {
  const c = document.createElement("canvas");
  c.width = sizePx;
  c.height = sizePx;
  const g = c.getContext("2d");
  const cx = sizePx / 2;
  const cy = sizePx / 2;
  const r = sizePx * 0.42;

  g.save();
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.clip();

  // Sisi gelap (earthshine lembut)
  if (earthshineAlpha > 0.02) {
    const darkGrad = g.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.1, cx, cy, r);
    darkGrad.addColorStop(0, `rgba(74, 96, 138, ${(earthshineAlpha * 0.92).toFixed(3)})`);
    darkGrad.addColorStop(1, `rgba(20, 30, 56, ${(earthshineAlpha * 1.15).toFixed(3)})`);
    g.fillStyle = darkGrad;
    g.fillRect(0, 0, sizePx, sizePx);
  }

  // Permukaan terang + kawah/maria bulan pada offscreen canvas terpisah
  const lit = document.createElement("canvas");
  lit.width = sizePx;
  lit.height = sizePx;
  const lg = lit.getContext("2d");

  const surface = lg.createRadialGradient(cx - r * 0.22, cy - r * 0.22, r * 0.08, cx, cy, r);
  surface.addColorStop(0, "#FFFDF6");
  surface.addColorStop(0.62, "#F2EFE0");
  surface.addColorStop(1, "#C9C8B6");
  lg.fillStyle = surface;
  lg.beginPath();
  lg.arc(cx, cy, r, 0, Math.PI * 2);
  lg.fill();

  const maria = [
    [-0.22, -0.18, 0.24, 0.18, 0.16],
    [0.14, -0.24, 0.19, 0.15, 0.13],
    [0.24, 0.08, 0.22, 0.18, 0.12],
    [-0.08, 0.16, 0.26, 0.14, 0.10],
    [-0.36, 0.12, 0.14, 0.12, 0.14],
    [0.02, -0.02, 0.11, 0.09, 0.09]
  ];
  maria.forEach(([ox, oy, rx, ry, a]) => {
    lg.fillStyle = `rgba(128, 138, 152, ${a})`;
    lg.beginPath();
    lg.ellipse(cx + ox * r, cy + oy * r, rx * r, ry * r, 0.3, 0, Math.PI * 2);
    lg.fill();
  });

  // Clip eksak sesuai fase astronomi (0=baru, 0.25=kuartir I, 0.5=purnama, 0.75=kuartir III)
  const p = moonInfo.phase;
  if (p > 0.015 && p < 0.985) {
    g.save();
    if (p < 0.485 || p > 0.515) {
      const waxing = p <= 0.5;
      const isGibbous = p > 0.25 && p < 0.75;
      const termRx = Math.max(0.5, Math.abs(Math.cos(p * Math.PI * 2)) * r);
      g.beginPath();
      if (waxing) {
        g.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, false);
        g.ellipse(cx, cy, termRx, r, 0, Math.PI / 2, -Math.PI / 2, !isGibbous);
      } else {
        g.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, true);
        g.ellipse(cx, cy, termRx, r, 0, Math.PI / 2, -Math.PI / 2, isGibbous);
      }
      g.closePath();
      g.clip();
    }
    g.drawImage(lit, 0, 0);
    g.restore();
  }
  g.restore();
  return c;
}

/**
 * Menggambar awan painterly wispy lembut menggunakan scaled circular radial gradients
 * sehingga SETIAP gumpalan memudar mulus ke alpha 0 tanpa garis oval terpotong.
 */
function buildCloudSprite(seed, palette) {
  const cw = 520;
  const ch = 190;
  const c = document.createElement("canvas");
  c.width = cw;
  c.height = ch;
  const g = c.getContext("2d");
  const rng = mulberry32(seed);

  const drawSoftPuff = (x, y, rx, ry, colorRgb, alpha) => {
    g.save();
    g.translate(x, y);
    g.scale(1, ry / rx);
    const gr = g.createRadialGradient(0, 0, rx * 0.04, 0, 0, rx);
    gr.addColorStop(0, `rgba(${colorRgb}, ${alpha.toFixed(3)})`);
    gr.addColorStop(0.45, `rgba(${colorRgb}, ${(alpha * 0.56).toFixed(3)})`);
    gr.addColorStop(0.78, `rgba(${colorRgb}, ${(alpha * 0.16).toFixed(3)})`);
    gr.addColorStop(1, `rgba(${colorRgb}, 0)`);
    g.fillStyle = gr;
    g.beginPath();
    g.arc(0, 0, rx, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };

  // Dasar tipis horizontal (cirrus/stratus penyatu)
  drawSoftPuff(cw * 0.50, ch * 0.62, cw * 0.42, ch * 0.24, palette.bot, 0.26);

  // Gumpalan lapisan bawah lembut
  for (let i = 0; i < 6; i++) {
    const f = i / 5;
    const x = cw * (0.18 + f * 0.64) + (rng() - 0.5) * 34;
    const y = ch * (0.58 + (rng() - 0.5) * 0.10);
    const rx = 68 + rng() * 54;
    const ry = rx * (0.34 + rng() * 0.10);
    drawSoftPuff(x, y, rx, ry, palette.bot, 0.18 + rng() * 0.12);
  }

  // Puncak awan tersorot matahari/bulan (lebih terang & lembut)
  for (let i = 0; i < 8; i++) {
    const f = i / 7;
    const arch = Math.sin(f * Math.PI); // tinggi di tengah, pipih di tepi
    const x = cw * (0.19 + f * 0.62) + (rng() - 0.5) * 26;
    const y = ch * (0.56 - arch * 0.19) + (rng() - 0.5) * 12;
    const rx = (52 + arch * 44) * (0.85 + rng() * 0.30);
    const ry = rx * (0.42 + rng() * 0.14);
    drawSoftPuff(x, y, rx, ry, palette.top, (0.20 + arch * 0.22) * (0.85 + rng() * 0.25));
  }

  // Highlight wispy pinggir atas tipis
  for (let i = 0; i < 4; i++) {
    const x = cw * (0.28 + i * 0.15) + (rng() - 0.5) * 24;
    const y = ch * (0.37 + (rng() - 0.5) * 0.08);
    drawSoftPuff(x, y, 42 + rng() * 28, 18 + rng() * 12, palette.top, 0.22);
  }

  return c;
}

function getCloudPalette(phase, isRain) {
  if (phase === "siang") {
    return isRain
      ? { top: "194,208,220", bot: "118,138,158", alpha: 0.72 }
      : { top: "255,255,255", bot: "226,240,248", alpha: 0.56 };
  }
  if (phase === "fajar") {
    return isRain
      ? { top: "148,144,172", bot: "88,88,118", alpha: 0.66 }
      : { top: "255,232,208", bot: "184,162,196", alpha: 0.44 };
  }
  if (phase === "senja") {
    return isRain
      ? { top: "136,110,132", bot: "78,60,82", alpha: 0.68 }
      : { top: "255,208,172", bot: "146,96,120", alpha: 0.44 };
  }
  return isRain
    ? { top: "86,108,142", bot: "34,48,76", alpha: 0.64 }
    : { top: "162,194,228", bot: "52,72,110", alpha: 0.22 };
}

/**
 * Menggambar siluet pohon cemara/pinus tepi organik (feathered needle boughs, BUKAN segitiga kaku)
 * ke dalam offscreen sprite agar dapat dilenturkan per irisan horizontal mengikuti hembusan angin.
 */
function buildSpruceSprite(seed, palette) {
  const sw = 180;
  const sh = 380;
  const c = document.createElement("canvas");
  c.width = sw;
  c.height = sh;
  const g = c.getContext("2d");
  const rng = mulberry32(seed);
  const cx = sw * 0.5;
  const baseY = sh - 6;
  const topY = 26;
  const treeH = baseY - topY;

  // Batang runcing alami
  g.save();
  g.fillStyle = palette.bot;
  g.beginPath();
  g.moveTo(cx - 4.5, baseY);
  g.quadraticCurveTo(cx - 1.8, baseY - treeH * 0.55, cx - 0.6, topY - 4);
  g.lineTo(cx + 0.6, topY - 4);
  g.quadraticCurveTo(cx + 1.8, baseY - treeH * 0.55, cx + 4.5, baseY);
  g.closePath();
  g.fill();

  // Gradasi warna pohon sesuai perspektif atmosfer WebP Drive
  const bodyGrad = g.createLinearGradient(0, topY, 0, baseY);
  bodyGrad.addColorStop(0, palette.top);
  bodyGrad.addColorStop(0.55, palette.mid);
  bodyGrad.addColorStop(1, palette.bot);

  // 22 tingkat ranting cemara berjumbai tidak simetris agar langit menembus di antara cabang
  const tiers = 22;
  for (let i = 0; i < tiers; i++) {
    const f = i / (tiers - 1); // 0 = dasar, 1 = puncak
    const y = baseY - 12 - f * (treeH - 12);
    const maxLen = (1 - Math.pow(f, 0.85)) * (sw * 0.44) + 5;
    const droop = 11 * (1 - f * 0.55);

    [-1, 1].forEach((side) => {
      if (rng() < 0.08 && f > 0.25 && f < 0.85) return; // celah alami cabang
      const len = maxLen * (0.72 + rng() * 0.42);
      const endX = cx + side * len;
      const endY = y + droop * (0.7 + rng() * 0.6) - (f > 0.78 ? 6 : 0);
      const ctrlX = cx + side * len * 0.52;
      const ctrlY = y + droop * 0.25;

      // Ranting kayu tipis
      g.strokeStyle = bodyGrad;
      g.lineWidth = Math.max(0.9, 2.4 * (1 - f * 0.6));
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(cx, y);
      g.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
      g.stroke();

      // Rumpun jarum pinus tipis di sepanjang cabang (efek sapuan kuas lukisan)
      const needleCount = Math.max(4, Math.round(len * 0.24));
      for (let n = 0; n < needleCount; n++) {
        const nf = n / Math.max(1, needleCount - 1);
        const bx = (1 - nf) * (1 - nf) * cx + 2 * (1 - nf) * nf * ctrlX + nf * nf * endX;
        const by = (1 - nf) * (1 - nf) * y + 2 * (1 - nf) * nf * ctrlY + nf * nf * endY;
        const tuftLen = (8 + rng() * 10) * (1 - nf * 0.45) * (1 - f * 0.35);
        const angle = (side > 0 ? 0.55 : Math.PI - 0.55) + (rng() - 0.3) * 1.1;

        g.strokeStyle = bodyGrad;
        g.lineWidth = 1.6 + rng() * 1.8;
        g.beginPath();
        g.moveTo(bx, by);
        g.lineTo(bx + Math.cos(angle) * tuftLen, by + Math.sin(angle) * tuftLen * 0.92 + 2);
        g.stroke();

        // Sedikit jarum mengarah ke atas agar cabang terasa bervolume 3D
        if (rng() > 0.42) {
          const upAngle = (side > 0 ? -0.45 : Math.PI + 0.45) + (rng() - 0.5) * 0.65;
          g.lineWidth = 1.2 + rng() * 1.2;
          g.beginPath();
          g.moveTo(bx, by);
          g.lineTo(bx + Math.cos(upAngle) * tuftLen * 0.68, by + Math.sin(upAngle) * tuftLen * 0.62);
          g.stroke();
        }
      }
    });
  }

  // Sedikit kilau tepi halus menghadap matahari/bulan (hanya di puncak lembut)
  g.globalCompositeOperation = "source-atop";
  const rimGrad = g.createLinearGradient(0, topY, sw, baseY * 0.7);
  rimGrad.addColorStop(0, palette.rim);
  rimGrad.addColorStop(0.5, "rgba(0,0,0,0)");
  rimGrad.addColorStop(1, palette.rimRight || "rgba(0,0,0,0)");
  g.fillStyle = rimGrad;
  g.fillRect(0, 0, sw, sh);
  g.restore();

  return c;
}

function getSprucePalette(phase) {
  if (phase === "siang") {
    return { top: "#3F6454", mid: "#284A3E", bot: "#1A332B", rim: "rgba(210, 236, 224, 0.20)" };
  }
  if (phase === "fajar") {
    return { top: "#332E45", mid: "#232135", bot: "#141625", rim: "rgba(253, 214, 164, 0.18)" };
  }
  if (phase === "senja") {
    return { top: "#332539", mid: "#211B2D", bot: "#12121F", rim: "rgba(252, 186, 148, 0.18)" };
  }
  return { top: "#1F2940", mid: "#151D30", bot: "#0B101D", rim: "rgba(164, 218, 226, 0.14)" };
}

export function createLivingScene(options) {
  const {
    canvas,
    getState,
    onWaterRipple
  } = options;

  const ctx = canvas.getContext("2d");
  let W = window.innerWidth;
  let H = window.innerHeight;
  let rafId = 0;
  let lastFrameTs = performance.now();

  const isMobileViewport = () => W <= 640;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedCloudLayout();
    seedTrees();
  };

  /* ---------- Cache Sprite Awan & Pohon Cemara ---------- */
  let cloudCacheKey = "";
  let cloudSprites = [];
  function ensureCloudSprites(phase, isRain) {
    const key = `${phase}:${isRain ? 1 : 0}`;
    if (key === cloudCacheKey && cloudSprites.length) return;
    cloudCacheKey = key;
    const pal = getCloudPalette(phase, isRain);
    cloudSprites = [101, 217, 389, 512].map((s) => buildCloudSprite(s, pal));
  }

  let spruceCacheKey = "";
  let spruceSprites = [];
  function ensureSpruceSprites(phase) {
    if (phase === spruceCacheKey && spruceSprites.length) return;
    spruceCacheKey = phase;
    const pal = getSprucePalette(phase);
    spruceSprites = [701, 919].map((s) => buildSpruceSprite(s, pal));
  }

  /* ---------- Awan Parallax ---------- */
  let clouds = [];
  function seedCloudLayout() {
    const farCount = isMobileViewport() ? 3 : 4;
    const nearCount = isMobileViewport() ? 2 : 4;
    clouds = [];
    for (let i = 0; i < farCount; i++) clouds.push(makeCloud(0, i, farCount));
    for (let i = 0; i < nearCount; i++) clouds.push(makeCloud(1, i, nearCount));
  }
  function makeCloud(layer, idx, total) {
    const w = (layer === 0 ? 340 : 280) * (isMobileViewport() ? 0.68 : 1) + Math.random() * (layer === 0 ? 180 : 140);
    const h = w * (0.34 + Math.random() * 0.08);
    return {
      layer,
      spriteIdx: (idx + layer * 2) % 4,
      x: (idx / total) * (W + w * 0.9) - w * 0.45 + Math.random() * 70,
      y: H * (layer === 0 ? 0.05 + Math.random() * 0.14 : 0.16 + Math.random() * 0.18),
      w,
      h,
      speed: layer === 0 ? 0.10 + Math.random() * 0.08 : 0.22 + Math.random() * 0.16,
      alpha: layer === 0 ? 0.56 + Math.random() * 0.18 : 0.72 + Math.random() * 0.20
    };
  }

  /* ---------- Pohon Cemara Tepi (Menyatu dengan Siluet WebP Drive) ---------- */
  let trees = [];
  function seedTrees() {
    const mob = isMobileViewport();
    // Diletakkan persis membingkai sisi paling luar kiri & kanan mengikuti pohon lukisan Drive
    trees = mob
      ? [
          { x: W * 0.015, baseY: H * 1.01, h: H * 0.30, w: 96, phase: 0.2, spriteIdx: 0, alpha: 0.52 },
          { x: W * 0.985, baseY: H * 1.01, h: H * 0.32, w: 102, phase: 1.5, spriteIdx: 1, alpha: 0.54 }
        ]
      : [
          { x: W * 0.022, baseY: H * 1.02, h: H * 0.46, w: 148, phase: 0.1, spriteIdx: 0, alpha: 0.62 },
          { x: W * 0.088, baseY: H * 1.02, h: H * 0.26, w: 86, phase: 1.9, spriteIdx: 1, alpha: 0.46 },
          { x: W * 0.978, baseY: H * 1.02, h: H * 0.48, w: 156, phase: 0.8, spriteIdx: 1, alpha: 0.62 },
          { x: W * 0.912, baseY: H * 1.02, h: H * 0.27, w: 88, phase: 2.6, spriteIdx: 0, alpha: 0.46 }
        ];
  }

  /* ---------- Partikel, Kunang-kunang, Hujan, Riak & Satwa ---------- */
  let lastModeKey = "";
  let items = [];
  const makeItems = (specialMode, silent) => {
    const count = silent ? 14 : specialMode === "lantern" ? 20 : specialMode === "firefly" ? 26 : (isMobileViewport() ? 36 : 56);
    return Array.from({ length: count }, (_, i) => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: specialMode === "lantern"
        ? 5 + Math.random() * 4.5
        : specialMode === "petal"
          ? 3.2 + Math.random() * 3.0
          : 0.8 + Math.random() * 1.9,
      vy: specialMode === "petal"
        ? 0.48 + Math.random() * 0.62
        : specialMode === "lantern"
          ? -(0.32 + Math.random() * 0.42)
          : 0.12 + Math.random() * 0.28,
      vx: specialMode === "petal"
        ? 0.30 + Math.random() * 0.45
        : (Math.random() - 0.5) * (silent ? 0.04 : 0.28),
      a: silent ? 0.12 + Math.random() * 0.16 : 0.34 + Math.random() * 0.56,
      phase: Math.random() * Math.PI * 2,
      speed: silent ? 0.008 + Math.random() * 0.01 : 0.014 + Math.random() * 0.026,
      kind: i % 3
    }));
  };

  const fireflies = Array.from({ length: 14 }, () => ({
    x: Math.random() * W,
    y: H * (0.60 + Math.random() * 0.34),
    r: 1.4 + Math.random() * 1.9,
    phase: Math.random() * Math.PI * 2,
    speed: 0.018 + Math.random() * 0.022,
    vx: (Math.random() - 0.5) * 0.36,
    vy: (Math.random() - 0.5) * 0.18
  }));

  const butterflies = [];
  const seedButterflies = () => {
    butterflies.length = 0;
    const count = isMobileViewport() ? 3 : 5;
    const colors = [
      ["rgba(255, 240, 200, 0.88)", "rgba(246, 185, 126, 0.72)"],
      ["rgba(204, 251, 241, 0.86)", "rgba(44, 150, 134, 0.74)"],
      ["rgba(254, 215, 170, 0.88)", "rgba(251, 146, 60, 0.70)"]
    ];
    for (let i = 0; i < count; i++) {
      const onLeft = i % 2 === 0;
      const baseX = onLeft ? W * (0.06 + Math.random() * 0.12) : W * (0.82 + Math.random() * 0.12);
      const baseY = H * (0.50 + Math.random() * 0.28);
      butterflies.push({
        baseX, baseY, x: baseX, y: baseY,
        driftPhase: Math.random() * Math.PI * 2,
        driftSpeed: 0.008 + Math.random() * 0.006,
        wingPhase: Math.random() * Math.PI * 2,
        wingSpeed: 0.23 + Math.random() * 0.10,
        size: isMobileViewport() ? 4.8 : 5.8 + Math.random() * 1.6,
        palette: colors[i % colors.length]
      });
    }
  };

  let drops = [];
  const initDrops = () => {
    const horizon = getLakeHorizonY(W, H);
    const rainCount = isMobileViewport() ? 66 : 118;
    drops = Array.from({ length: rainCount }, () => ({
      x: Math.random() * (W + 180),
      y: Math.random() * H,
      len: 14 + Math.random() * 20,
      vy: 8.6 + Math.random() * 5.8,
      targetY: horizon + 6 + Math.random() * Math.max(12, H - horizon - 14)
    }));
  };

  const ripples = [];
  const userRipples = [];
  const splashes = [];
  const shootingStars = [];
  const birds = [];
  const cursorSparks = [];
  let lastShootAt = performance.now() - 2500;
  let lastBirdAt = performance.now() - 5000;
  let lastNaturalRippleAt = performance.now();
  let lastLightningAt = performance.now();
  let lightningAlpha = 0;

  // Cache moon sprite berdasarkan fase + mode earthshine (twilight vs malam)
  let moonCacheKey = "";
  let moonSprite = null;
  let cachedMoonInfo = getMoonInfo();
  let lastMoonCheckAt = 0;

  const getCurrentMoonInfo = (nowMs, phase) => {
    if (nowMs - lastMoonCheckAt > 60000) {
      cachedMoonInfo = getMoonInfo(new Date());
      lastMoonCheckAt = nowMs;
    }
    const earthshine = phase === "malam" ? 0.34 : 0.10;
    const key = `${Math.round(cachedMoonInfo.phase * 100)}:${earthshine}`;
    if (key !== moonCacheKey || !moonSprite) {
      moonCacheKey = key;
      moonSprite = buildMoonSprite(cachedMoonInfo, 128, earthshine);
    }
    return cachedMoonInfo;
  };

  const spawnShootingStar = (bright = false) => {
    const startX = W * (0.14 + Math.random() * 0.62);
    const startY = H * (0.05 + Math.random() * 0.14);
    const speed = 10 + Math.random() * 6;
    const angle = (20 + Math.random() * 14) * (Math.PI / 180);
    shootingStars.push({
      x: startX, y: startY,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      len: bright ? 136 : 90 + Math.random() * 44,
      life: 1, decay: 0.015 + Math.random() * 0.008
    });
  };

  const spawnBirdFlock = (countBirds = 2 + Math.floor(Math.random() * 2)) => {
    if (birds.length >= 4) return;
    const add = Math.min(countBirds, 4 - birds.length);
    const fromLeft = Math.random() > 0.3;
    const baseY = H * (0.07 + Math.random() * 0.13);
    const baseSpeed = 0.92 + Math.random() * 0.45;
    for (let i = 0; i < add; i++) {
      birds.push({
        x: fromLeft ? -28 - i * 32 : W + 28 + i * 32,
        y: baseY + (Math.random() - 0.5) * 18,
        vx: (fromLeft ? 1 : -1) * (baseSpeed + Math.random() * 0.22),
        size: 5.0 + Math.random() * 2.8,
        wingPhase: Math.random() * Math.PI * 2,
        wingSpeed: 0.11 + Math.random() * 0.04
      });
    }
  };

  const spawnWaterRipple = (x, y, strength = 1, silentSound = false) => {
    const horizon = getLakeHorizonY(W, H);
    const ry = clamp(y, horizon + 6, H - 6);
    const depth = (ry - horizon) / Math.max(1, H - horizon);
    const baseMaxRx = (36 + depth * 58) * (0.75 + strength * 0.35);

    for (let ring = 0; ring < 3; ring++) {
      if (userRipples.length > 36) userRipples.shift();
      userRipples.push({
        x, y: ry,
        rx: 2 + ring * 1.5,
        maxRx: baseMaxRx * (1 - ring * 0.18),
        delay: ring * 8,
        life: 0.96 - ring * 0.14,
        speed: 0.78 + depth * 0.42
      });
    }
    const spCount = Math.round(4 + strength * 3);
    for (let i = 0; i < spCount; i++) {
      if (splashes.length < 48) {
        splashes.push({
          x, y: ry,
          vx: (Math.random() - 0.5) * 2.2 * strength,
          vy: -(1.2 + Math.random() * 1.6) * strength,
          life: 0.72
        });
      }
    }
    if (!silentSound && typeof onWaterRipple === "function") {
      onWaterRipple(strength);
    }
    wake();
  };

  /* ---------- Interaksi Sentuh / Klik / Seret pada Danau ---------- */
  const isInteractiveTarget = (target) => {
    if (!target || typeof target.closest !== "function") return false;
    return Boolean(target.closest("button, a, dialog, [popover], input, select, textarea, label, .weather-popover, .floating-notif"));
  };

  let lastDragRipple = 0;
  let lastSparkAt = 0;
  let lastRippleSoundAt = 0;
  let draggingLake = false;

  window.addEventListener("pointerdown", (e) => {
    const st = getState();
    if (!st.motion || isInteractiveTarget(e.target)) return;
    if (e.clientY >= getLakeHorizonY(W, H) - 8) {
      draggingLake = true;
      const nowTs = performance.now();
      const canSound = !st.silent && nowTs - lastRippleSoundAt > 200;
      if (canSound) lastRippleSoundAt = nowTs;
      spawnWaterRipple(e.clientX, e.clientY, 1.15, !canSound);
      lastDragRipple = nowTs;
    }
  }, { passive: true });

  window.addEventListener("pointerup", () => { draggingLake = false; }, { passive: true });
  window.addEventListener("pointercancel", () => { draggingLake = false; }, { passive: true });

  window.addEventListener("pointermove", (e) => {
    const st = getState();
    if (!st.motion) return;
    const nowTs = performance.now();
    const horizon = getLakeHorizonY(W, H);

    if (draggingLake && e.clientY >= horizon - 8 && nowTs - lastDragRipple > 140) {
      lastDragRipple = nowTs;
      const canSound = !st.silent && nowTs - lastRippleSoundAt > 380;
      if (canSound) lastRippleSoundAt = nowTs;
      spawnWaterRipple(e.clientX, e.clientY, 0.72, !canSound);
    } else if (e.pointerType === "mouse" && e.clientY >= horizon + 8 && !isInteractiveTarget(e.target) && nowTs - lastDragRipple > 420) {
      lastDragRipple = nowTs;
      spawnWaterRipple(e.clientX, e.clientY, 0.55, true);
    }

    if (e.pointerType === "mouse" && !st.silent && e.clientY < horizon && nowTs - lastSparkAt > 42 && cursorSparks.length < 24) {
      lastSparkAt = nowTs;
      cursorSparks.push({
        x: e.clientX + (Math.random() - 0.5) * 10,
        y: e.clientY + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 0.65,
        vy: -0.35 - Math.random() * 0.45,
        r: 1.3 + Math.random() * 1.8,
        life: 1
      });
    }
  }, { passive: true });

  /* ---------- Helper Gambar ---------- */
  function drawCloudBank(phase, effFx, windFactor, silent, dt) {
    const isRain = effFx === "rain";
    ensureCloudSprites(phase, isRain);
    const pal = getCloudPalette(phase, isRain);
    const opacityMult = silent ? 0.16 : isRain ? 1.25 : effFx === "mist" ? 1.12 : effFx === "clear" ? 0.52 : 0.88;

    clouds.forEach((c) => {
      c.x += c.speed * windFactor * dt;
      if (c.x > W + c.w * 0.18) {
        c.x = -c.w * 1.05;
        c.y = H * (c.layer === 0 ? 0.05 + Math.random() * 0.14 : 0.16 + Math.random() * 0.18);
      }
      const sp = cloudSprites[c.spriteIdx % cloudSprites.length];
      ctx.save();
      ctx.globalAlpha = clamp(c.alpha * pal.alpha * opacityMult, 0.04, 0.82);
      ctx.drawImage(sp, c.x, c.y, c.w, c.h);
      ctx.restore();
    });
  }

  function drawWaterReflectionColumn(centerX, colColorRgb, baseStrength, dim, tSec, wideScale = 1) {
    const horizon = getLakeHorizonY(W, H);
    const bands = isMobileViewport() ? 11 : 16;
    for (let i = 0; i < bands; i++) {
      const f = i / bands;
      const by = horizon + 4 + f * (H - horizon - 10);
      const halfW = (20 + f * 84) * wideScale * (0.82 + 0.18 * Math.sin(tSec * 1.3 + i * 1.7));
      const sway = Math.sin(tSec * 0.85 + i * 0.9) * (6 + f * 12) + Math.cos(tSec * 0.45 + i) * 4;
      const bandAlpha = (1 - f * 0.50) * (0.10 + 0.08 * Math.sin(tSec * 1.7 + i * 1.1)) * baseStrength * dim;
      const lx = centerX + sway - halfW;
      const rx = centerX + sway + halfW;
      const rg = ctx.createLinearGradient(lx, by, rx, by);
      rg.addColorStop(0, `rgba(${colColorRgb}, 0)`);
      rg.addColorStop(0.5, `rgba(${colColorRgb}, ${clamp(bandAlpha, 0, 0.36).toFixed(3)})`);
      rg.addColorStop(1, `rgba(${colColorRgb}, 0)`);
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(centerX + sway, by, halfW, 1.0 + f * 1.1, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawSunAndReflection(sunArc, phase, effFx, tSec) {
    if (!sunArc.visible) return;
    const dim = effFx === "rain" ? 0.22 : effFx === "mist" ? 0.48 : 1;
    const sx = W * sunArc.nx;
    const sy = H * sunArc.ny;
    const glowR = Math.min(W, H) * (phase === "siang" ? 0.36 : 0.42);

    ctx.save();
    ctx.globalAlpha = dim;
    const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, glowR);
    if (phase === "siang") {
      g.addColorStop(0, "rgba(255, 253, 240, 0.42)");
      g.addColorStop(0.32, "rgba(255, 248, 224, 0.18)");
      g.addColorStop(1, "rgba(255, 248, 220, 0)");
    } else if (phase === "fajar") {
      g.addColorStop(0, "rgba(255, 234, 194, 0.46)");
      g.addColorStop(0.34, "rgba(246, 185, 126, 0.20)");
      g.addColorStop(1, "rgba(246, 185, 126, 0)");
    } else {
      g.addColorStop(0, "rgba(255, 212, 160, 0.48)");
      g.addColorStop(0.36, "rgba(248, 146, 120, 0.22)");
      g.addColorStop(1, "rgba(248, 146, 120, 0)");
    }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(sx, sy, glowR, 0, Math.PI * 2); ctx.fill();

    const colColor = phase === "siang" ? "255,252,232" : phase === "fajar" ? "253,218,166" : "252,188,142";
    drawWaterReflectionColumn(sx, colColor, 0.95, dim, tSec, 1.08);
    ctx.restore();
  }

  function drawMoonAndReflection(moonArc, moonInfo, phase, effFx, tSec) {
    if (!moonArc.visible || !moonSprite) return;
    const dim = effFx === "rain" ? 0.16 : effFx === "mist" ? 0.45 : 1;
    const mx = W * moonArc.nx;
    const my = H * moonArc.ny;
    const radius = isMobileViewport() ? 19 : 26;
    const alpha = moonArc.alpha * dim;

    ctx.save();
    const haloR = radius * (2.6 + moonInfo.illumRatio * 2.2);
    const halo = ctx.createRadialGradient(mx, my, radius * 0.4, mx, my, haloR);
    halo.addColorStop(0, `rgba(232, 246, 255, ${(0.16 + moonInfo.illumRatio * 0.22) * alpha})`);
    halo.addColorStop(0.45, `rgba(110, 231, 183, ${(0.05 + moonInfo.illumRatio * 0.06) * alpha})`);
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(mx, my, haloR, 0, Math.PI * 2); ctx.fill();

    ctx.globalAlpha = clamp(alpha * (0.58 + moonInfo.illumRatio * 0.42), 0.18, 0.96);
    ctx.drawImage(moonSprite, mx - radius * 1.18, my - radius * 1.18, radius * 2.36, radius * 2.36);

    if (phase === "malam" && moonInfo.illumRatio > 0.05) {
      drawWaterReflectionColumn(mx, "218,244,255", 0.30 + moonInfo.illumRatio * 0.72, dim, tSec, 0.88);
    }
    ctx.restore();
  }

  function drawMilkyWay(moonInfo, effFx, silent) {
    if (silent || effFx === "rain" || effFx === "mist") return;
    // Sangat lembut agar Bima Sakti ungu-biru asli lukisan Drive tetap dominan
    const visibility = clamp(0.18 - moonInfo.illumRatio * 0.12, 0.04, 0.16);
    ctx.save();
    ctx.translate(W * 0.50, H * 0.22);
    ctx.rotate(-0.30);
    const mw = ctx.createRadialGradient(0, 0, 12, 0, 0, W * 0.42);
    mw.addColorStop(0, `rgba(208, 224, 255, ${(visibility * 0.36).toFixed(3)})`);
    mw.addColorStop(0.5, `rgba(148, 178, 240, ${(visibility * 0.16).toFixed(3)})`);
    mw.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = mw;
    ctx.scale(1.5, 0.24);
    ctx.beginPath(); ctx.arc(0, 0, W * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawSwayingSpruces(phase, windGust, tSec) {
    ensureSpruceSprites(phase);
    const slices = 16;

    trees.forEach((tr) => {
      const sp = spruceSprites[tr.spriteIdx % spruceSprites.length];
      const swayBase = Math.sin(tSec * 1.1 + tr.phase) * 0.7 + Math.sin(tSec * 2.25 + tr.phase * 1.7) * 0.3;
      const tipBend = (swayBase * 10 + windGust * 9) * (tr.h / 320);

      const srcSliceH = sp.height / slices;
      const dstSliceH = tr.h / slices;
      const drawX = tr.x - tr.w / 2;
      const topY = tr.baseY - tr.h;

      ctx.save();
      ctx.globalAlpha = tr.alpha;
      for (let i = 0; i < slices; i++) {
        // i=0 puncak (paling lentur), i=slices-1 pangkal (tetap diam)
        const fracFromBase = 1 - i / slices;
        const offsetX = tipBend * Math.pow(fracFromBase, 1.55) + Math.sin(tSec * 1.9 + i * 0.5 + tr.phase) * windGust * 1.4 * fracFromBase;
        ctx.drawImage(
          sp,
          0, i * srcSliceH, sp.width, srcSliceH + 1,
          drawX + offsetX, topY + i * dstSliceH, tr.w, dstSliceH + 1.1
        );
      }
      ctx.restore();
    });
  }

  function drawBird(b, phase) {
    const flap = Math.sin(b.wingPhase) * b.size * 0.58;
    ctx.strokeStyle = phase === "siang" ? "rgba(26, 62, 70, 0.40)" : "rgba(255, 245, 232, 0.38)";
    ctx.lineWidth = 1.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(b.x - b.size, b.y - flap);
    ctx.quadraticCurveTo(b.x - b.size * 0.35, b.y - b.size * 0.3 - flap * 0.3, b.x, b.y);
    ctx.quadraticCurveTo(b.x + b.size * 0.35, b.y - b.size * 0.3 - flap * 0.3, b.x + b.size, b.y - flap);
    ctx.stroke();
  }

  function drawButterfly(bf) {
    const wingOpen = 0.22 + 0.78 * Math.abs(Math.cos(bf.wingPhase));
    const s = bf.size;
    ctx.save();
    ctx.translate(bf.x, bf.y);
    ctx.rotate(Math.sin(bf.driftPhase * 1.4) * 0.22);

    // Sepasang sayap atas berujung anggun
    ctx.fillStyle = bf.palette[0];
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(side * s * 0.9 * wingOpen, -s * 1.05, side * s * 1.45 * wingOpen, -s * 0.2, side * s * 0.75 * wingOpen, s * 0.14);
      ctx.closePath();
      ctx.fill();
    });

    // Sepasang sayap bawah mungil
    ctx.fillStyle = bf.palette[1];
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.08);
      ctx.bezierCurveTo(side * s * 0.8 * wingOpen, s * 0.22, side * s * 0.75 * wingOpen, s * 0.82, 0, s * 0.56);
      ctx.closePath();
      ctx.fill();
    });

    // Tubuh ramping & antena halus
    ctx.strokeStyle = "rgba(32, 42, 48, 0.72)";
    ctx.lineWidth = 1.0;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.42);
    ctx.lineTo(0, s * 0.48);
    ctx.stroke();
    ctx.restore();
  }

  /* ---------- Loop Utama Animasi ---------- */
  function tick(nowTs = performance.now()) {
    rafId = 0;
    const st = getState();
    if (document.hidden || !st.motion) {
      ctx.clearRect(0, 0, W, H);
      return;
    }

    const dt = clamp((nowTs - lastFrameTs) / 16.667, 0.2, 2.5);
    lastFrameTs = nowTs;
    const tSec = nowTs * 0.001;
    const phase = st.phase || "malam";
    const effFx = st.weatherFx || "auto";
    const raining = effFx === "rain";
    const silent = Boolean(st.silent);
    const specialMode = silent ? "star" : (st.particleMode || "star");
    const windBase = clamp((Number(st.weatherWind) || 10) / 14, 0.45, 1.8);
    const windGust = (Math.sin(tSec * 0.42) * 0.35 + Math.sin(tSec * 0.95) * 0.18 + 0.55) * (silent ? 0.18 : windBase * (raining ? 1.35 : 1));
    const windFactor = clamp(0.6 + windGust, 0.3, 2.4);

    const modeKey = `${specialMode}:${silent}`;
    if (modeKey !== lastModeKey) {
      lastModeKey = modeKey;
      items = makeItems(specialMode, silent);
    }

    ctx.clearRect(0, 0, W, H);

    const horizon = getLakeHorizonY(W, H);
    const moonInfo = getCurrentMoonInfo(nowTs, phase);
    const sunArc = getSunArc(new Date(), st.previewPhase || phase);
    const moonArc = getMoonArc(new Date(), st.previewPhase || phase);

    // 1. Kilat jauh lembut saat Badai Petir
    if (!silent && st.storm && raining && nowTs - lastLightningAt > 14000 + Math.random() * 9000) {
      lastLightningAt = nowTs;
      lightningAlpha = 0.24;
    }
    if (lightningAlpha > 0.005) {
      ctx.fillStyle = `rgba(224, 240, 255, ${lightningAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, horizon);
      lightningAlpha *= Math.pow(0.86, dt);
    }

    // 2. Kilau Bima Sakti ekstra tipis (Malam)
    if (phase === "malam") drawMilkyWay(moonInfo, effFx, silent);

    // 3. Cahaya Matahari / Bulan & pantulan pita air
    if (!silent) {
      if (phase === "malam") {
        drawMoonAndReflection(moonArc, moonInfo, phase, effFx, tSec);
      } else {
        drawSunAndReflection(sunArc, phase, effFx, tSec);
        if (phase === "fajar" || phase === "senja") {
          drawMoonAndReflection(moonArc, moonInfo, phase, effFx, tSec);
        }
      }
    }

    // 4. Bintang berkelip / jarum pinus / debu cahaya / lentera / kelopak
    items.forEach((p) => {
      p.phase += p.speed * dt;
      if (specialMode !== "star") {
        p.x += (p.vx + (specialMode === "petal" ? windGust * 0.4 : 0)) * dt;
        p.y += p.vy * dt;
      } else if (phase === "siang") {
        p.x += (Math.sin(p.phase * 0.7) * 0.36 + 0.26 * windFactor) * dt;
        p.y += p.vy * 0.9 * dt;
      } else if (phase === "fajar" || phase === "senja") {
        p.x += (Math.sin(p.phase * 0.6) * 0.22 + 0.16 * windFactor) * dt;
        p.y -= p.vy * 0.45 * dt;
      } else {
        p.x += p.vx * 0.12 * dt;
        p.y += p.vy * 0.06 * dt;
      }

      if (p.y < -20) p.y = H + 20;
      if (p.y > H + 20) p.y = -20;
      if (p.x < -20) p.x = W + 20;
      if (p.x > W + 20) p.x = -20;

      const alpha = p.a * (0.52 + 0.48 * Math.sin(p.phase));
      ctx.save();
      if (specialMode === "lantern") {
        ctx.fillStyle = `rgba(246,185,126,${alpha})`;
        ctx.shadowColor = "rgba(246,185,126,0.8)"; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.78, p.r, 0, 0, Math.PI * 2); ctx.fill();
      } else if (specialMode === "petal") {
        ctx.translate(p.x, p.y); ctx.rotate(p.phase);
        ctx.fillStyle = `rgba(255,212,220,${alpha})`;
        ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      } else if (specialMode === "firefly") {
        ctx.fillStyle = `rgba(170,248,186,${alpha})`;
        ctx.shadowColor = "rgba(110,231,183,0.9)"; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      } else if (specialMode === "sparkle") {
        ctx.fillStyle = `rgba(255,250,224,${alpha})`;
        ctx.translate(p.x, p.y);
        const s = p.r * 1.5;
        ctx.beginPath();
        ctx.moveTo(0, -s); ctx.quadraticCurveTo(0, 0, s, 0); ctx.quadraticCurveTo(0, 0, 0, s);
        ctx.quadraticCurveTo(0, 0, -s, 0); ctx.quadraticCurveTo(0, 0, 0, -s);
        ctx.fill();
      } else if (phase === "siang") {
        if (p.kind === 0) {
          ctx.fillStyle = `rgba(255,255,255,${alpha * 0.85})`;
          ctx.shadowColor = "rgba(255,252,232,0.80)"; ctx.shadowBlur = 6;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.0, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.translate(p.x, p.y); ctx.rotate(p.phase * 0.9);
          ctx.fillStyle = p.kind === 1 ? `rgba(38,98,86,${alpha * 0.48})` : `rgba(255,244,210,${alpha * 0.72})`;
          ctx.beginPath(); ctx.ellipse(0, 0, p.r * 2.0, p.r * 0.56, 0, 0, Math.PI * 2); ctx.fill();
        }
      } else if (phase === "fajar") {
        ctx.fillStyle = p.kind === 0 ? `rgba(255,244,214,${alpha * 0.85})` : `rgba(246,185,126,${alpha * 0.70})`;
        ctx.shadowColor = "rgba(246,185,126,0.55)"; ctx.shadowBlur = 6;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.95, 0, Math.PI * 2); ctx.fill();
      } else if (phase === "senja") {
        if (p.kind === 0) {
          ctx.translate(p.x, p.y); ctx.rotate(p.phase);
          ctx.fillStyle = `rgba(253,186,164,${alpha * 0.68})`;
          ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.5, p.r * 0.65, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = `rgba(252,211,161,${alpha * 0.82})`;
          ctx.shadowColor = "rgba(252,211,161,0.55)"; ctx.shadowBlur = 6;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        const starBoost = effFx === "rain" ? 0.25 : (1 - moonInfo.illumRatio * 0.35);
        ctx.fillStyle = `rgba(236,250,255,${alpha * starBoost})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        if (p.r > 2.0 && p.y < H * 0.58 && effFx !== "rain") {
          ctx.strokeStyle = `rgba(186,248,228,${alpha * 0.70 * starBoost})`;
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

    // 5. Awan volumetric wispy lembut (offscreen sprite, zero clipped oval)
    drawCloudBank(phase, effFx, windFactor, silent, dt);

    // 6. Bintang jatuh (Malam & tidak hujan)
    if (!silent && !raining && phase === "malam" && nowTs - lastShootAt > 5600 + Math.random() * 3800) {
      lastShootAt = nowTs;
      spawnShootingStar(false);
    }
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= s.decay * dt;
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

    // 7. Pohon cemara tepi organik berayun lentur tertiup angin
    drawSwayingSpruces(phase, windGust, tSec);

    // 8. Burung melintas di langit tinggi
    if (silent || raining || phase === "malam") {
      birds.length = 0;
    } else if (birds.length === 0 && nowTs - lastBirdAt > 11000 + Math.random() * 6000) {
      lastBirdAt = nowTs;
      spawnBirdFlock(2 + Math.floor(Math.random() * 2));
    }
    for (let i = birds.length - 1; i >= 0; i--) {
      const b = birds[i];
      b.x += b.vx * dt; b.y += Math.sin(b.wingPhase * 0.45) * 0.14 * dt; b.wingPhase += b.wingSpeed * dt;
      if (b.x < -120 || b.x > W + 120) { birds.splice(i, 1); continue; }
      drawBird(b, phase);
    }

    // 9. Kupu-kupu tepi hutan
    if (!silent && !raining && phase !== "malam") {
      butterflies.forEach((bf) => {
        bf.driftPhase += bf.driftSpeed * dt;
        bf.wingPhase += bf.wingSpeed * (0.85 + 0.3 * Math.sin(bf.driftPhase)) * dt;
        bf.x = bf.baseX + Math.sin(bf.driftPhase * 1.1) * (isMobileViewport() ? 22 : 42);
        bf.y = bf.baseY + Math.cos(bf.driftPhase * 1.7) * 24;
        drawButterfly(bf);
      });
    }

    // 10. Kunang-kunang tepi danau
    if (!silent && (phase === "malam" || phase === "senja")) {
      fireflies.forEach((f) => {
        f.phase += f.speed * dt;
        f.x += (f.vx + Math.sin(f.phase * 0.8) * 0.28) * dt;
        f.y += (f.vy + Math.cos(f.phase * 1.1) * 0.18) * dt;
        if (f.x < -10) f.x = W + 10;
        if (f.x > W + 10) f.x = -10;
        if (f.y < H * 0.58) f.y = H * 0.92;
        if (f.y > H * 0.97) f.y = H * 0.62;
        const fa = 0.24 + 0.68 * Math.pow(0.5 + 0.5 * Math.sin(f.phase), 2);
        ctx.save();
        ctx.fillStyle = phase === "malam" ? `rgba(140,252,202,${fa})` : `rgba(255,222,164,${fa})`;
        ctx.shadowColor = phase === "malam" ? "rgba(110,231,183,0.9)" : "rgba(246,185,126,0.9)";
        ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    }

    // 11. Riak air alami sesekali
    if (!silent && nowTs - lastNaturalRippleAt > (raining ? 600 : 2800 + Math.random() * 1800)) {
      lastNaturalRippleAt = nowTs;
      ripples.push({
        x: W * (0.12 + Math.random() * 0.76),
        y: horizon + 10 + Math.random() * Math.max(10, H - horizon - 20),
        rx: 2,
        maxRx: 20 + Math.random() * 20,
        life: raining ? 0.68 : 0.44
      });
    }

    // 12. Hujan miring dinamis mengikuti hembusan angin
    if (!silent && raining) {
      const isLight = phase === "siang";
      const slantRatio = clamp(0.16 + windGust * 0.14, 0.12, 0.42);
      ctx.save();
      ctx.strokeStyle = isLight ? "rgba(44, 108, 122, 0.30)" : "rgba(214, 238, 255, 0.44)";
      ctx.lineWidth = 1.05; ctx.lineCap = "round";
      ctx.beginPath();
      drops.forEach((d) => {
        const slant = d.len * slantRatio;
        d.y += d.vy * dt; d.x -= d.vy * slantRatio * dt;
        if (d.y >= d.targetY || d.y > H + 10 || d.x < -30) {
          if (ripples.length < 28 && d.x >= 0 && d.x <= W) {
            ripples.push({ x: d.x, y: Math.min(H - 6, d.targetY), rx: 2, maxRx: 14 + Math.random() * 14, life: 0.72 });
          }
          if (splashes.length < 36 && d.x >= 0 && d.x <= W) {
            splashes.push({ x: d.x, y: Math.min(H - 6, d.targetY), vx: (Math.random() - 0.5) * 1.4, vy: -(1.0 + Math.random() * 1.2), life: 0.65 });
          }
          d.y = -24 - Math.random() * 40;
          d.x = Math.random() * (W + 220);
          d.targetY = horizon + 6 + Math.random() * Math.max(12, H - horizon - 14);
        }
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - slant, d.y + d.len);
      });
      ctx.stroke();
      ctx.restore();
    }

    // 13. Riak alami + riak hujan
    const isLight = phase === "siang";
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.rx += 0.42 * dt; rp.life -= 0.015 * dt;
      if (rp.life <= 0 || rp.rx >= rp.maxRx) { ripples.splice(i, 1); continue; }
      ctx.strokeStyle = isLight
        ? `rgba(255, 255, 255, ${(rp.life * 0.72).toFixed(3)})`
        : `rgba(198, 242, 255, ${(rp.life * 0.56).toFixed(3)})`;
      ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.rx, rp.rx * 0.25, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // 14. Gelombang interaktif sentuh / klik / seret danau
    for (let i = userRipples.length - 1; i >= 0; i--) {
      const ur = userRipples[i];
      if (ur.delay > 0) { ur.delay -= dt; continue; }
      ur.rx += ur.speed * dt;
      ur.life -= 0.014 * dt;
      if (ur.life <= 0 || ur.rx >= ur.maxRx) { userRipples.splice(i, 1); continue; }
      ctx.strokeStyle = isLight
        ? `rgba(255, 255, 255, ${(ur.life * 0.90).toFixed(3)})`
        : `rgba(176, 246, 232, ${(ur.life * 0.78).toFixed(3)})`;
      ctx.lineWidth = 1.45 * (0.6 + ur.life * 0.4);
      ctx.beginPath();
      ctx.ellipse(ur.x, ur.y, ur.rx, ur.rx * 0.23, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = isLight
        ? `rgba(44, 110, 99, ${(ur.life * 0.28).toFixed(3)})`
        : `rgba(56, 189, 248, ${(ur.life * 0.26).toFixed(3)})`;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(ur.x, ur.y + 1.5, Math.max(1, ur.rx - 2.5), Math.max(1, (ur.rx - 2.5) * 0.23), 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 15. Cipratan air
    for (let i = splashes.length - 1; i >= 0; i--) {
      const sp = splashes[i];
      sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 0.14 * dt; sp.life -= 0.042 * dt;
      if (sp.life <= 0) { splashes.splice(i, 1); continue; }
      ctx.fillStyle = isLight
        ? `rgba(255, 255, 255, ${(sp.life * 0.78).toFixed(3)})`
        : `rgba(218, 246, 255, ${(sp.life * 0.76).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(sp.x, sp.y, 1.35, 0, Math.PI * 2); ctx.fill();
    }

    // 16. Jejak debu bintang kursor (desktop)
    for (let i = cursorSparks.length - 1; i >= 0; i--) {
      const cs = cursorSparks[i];
      cs.x += cs.vx * dt; cs.y += cs.vy * dt; cs.life -= 0.028 * dt;
      if (cs.life <= 0) { cursorSparks.splice(i, 1); continue; }
      ctx.save();
      ctx.fillStyle = phase === "siang"
        ? `rgba(44, 110, 99, ${(cs.life * 0.52).toFixed(3)})`
        : phase === "malam"
          ? `rgba(110, 231, 183, ${(cs.life * 0.78).toFixed(3)})`
          : `rgba(253, 214, 164, ${(cs.life * 0.78).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(cs.x, cs.y, cs.r * cs.life, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    rafId = requestAnimationFrame(tick);
  }

  function wake() {
    if (!rafId && !document.hidden && getState().motion) {
      lastFrameTs = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  resize();
  seedButterflies();
  initDrops();

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      seedButterflies();
      initDrops();
    }, 180);
  });
  document.addEventListener("visibilitychange", wake);

  setTimeout(() => {
    const st = getState();
    if (!st.motion || st.silent || st.weatherFx === "rain") return;
    if (st.phase === "malam") spawnShootingStar(false);
    else spawnBirdFlock(2);
    wake();
  }, 1600);

  wake();

  return {
    wake,
    spawnRippleAt: (x, y, strength = 1) => spawnWaterRipple(x, y, strength, false),
    onPhaseChange: (phase) => {
      const st = getState();
      if (!st.motion || st.silent) return;
      if (phase === "malam") spawnShootingStar(true);
      else spawnBirdFlock(3);
      wake();
    }
  };
}
