const app = document.getElementById("app");
const cumulBadge = document.getElementById("cumulBadge");
const sfxBtn = document.getElementById("sfxBtn");
const bgCanvas = document.getElementById("bgCanvas");
const bgCtx = bgCanvas.getContext("2d");

const STORAGE_KEY = "william_j19_scene_v3";
let sfxOn = true;
let audioCtx = null;

let saveData = loadSave();

function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      cumul: Number(raw.cumul || 0),
      best1: Number(raw.best1 || 0),
      best2: Number(raw.best2 || 0),
      best3: Number(raw.best3 || 0)
    };
  } catch (e) {
    return { cumul: 0, best1: 0, best2: 0, best3: 0 };
  }
}

function persistSave() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
  cumulBadge.textContent = `Cumul : ${saveData.cumul} pts`;
}

function commitGameScore(gameIdx, score) {
  if (score > 0) saveData.cumul += score;
  const key = `best${gameIdx}`;
  if (score > saveData[key]) saveData[key] = score;
  persistSave();
}

// Fond vivant plein écran : étoiles scintillantes + grille qui défile + lueurs colorées
const stars = Array.from({ length: 48 }, () => ({
  x: Math.random(),
  y: Math.random(),
  size: 1.2 + Math.random() * 2.2,
  phase: Math.random() * Math.PI * 2,
  speed: 1.4 + Math.random() * 2.2,
  col: ["#ffffff", "#22d3ee", "#fbbf24", "#a3e635", "#f472b6"][Math.floor(Math.random() * 5)]
}));

function resizeBg() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  bgCanvas.width = Math.round(window.innerWidth * dpr);
  bgCanvas.height = Math.round(window.innerHeight * dpr);
  bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeBg();
window.addEventListener("resize", resizeBg);

function drawBg(now) {
  const w = window.innerWidth;
  const h = window.innerHeight;

  const g = bgCtx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#070c1b");
  g.addColorStop(0.55, "#101b38");
  g.addColorStop(1, "#1e1233");
  bgCtx.fillStyle = g;
  bgCtx.fillRect(0, 0, w, h);

  // Deux grandes nappes lumineuses animées
  const glowA = bgCtx.createRadialGradient(
    w * (0.2 + Math.sin(now * 0.0005) * 0.09),
    h * 0.22,
    12,
    w * 0.2,
    h * 0.22,
    w * 0.45
  );
  glowA.addColorStop(0, "rgba(34, 211, 238, 0.2)");
  glowA.addColorStop(1, "rgba(34, 211, 238, 0)");
  bgCtx.fillStyle = glowA;
  bgCtx.fillRect(0, 0, w, h);

  const glowB = bgCtx.createRadialGradient(
    w * (0.82 + Math.cos(now * 0.00045) * 0.09),
    h * 0.68,
    12,
    w * 0.82,
    h * 0.68,
    w * 0.48
  );
  glowB.addColorStop(0, "rgba(244, 114, 182, 0.16)");
  glowB.addColorStop(1, "rgba(244, 114, 182, 0)");
  bgCtx.fillStyle = glowB;
  bgCtx.fillRect(0, 0, w, h);

  // Grille horizontale douce qui défile en bas de l'écran
  const gridShift = (now * 0.035) % 44;
  bgCtx.strokeStyle = "rgba(255, 255, 255, 0.045)";
  bgCtx.lineWidth = 1;
  for (let y = h * 0.52 + gridShift; y < h; y += 44) {
    bgCtx.beginPath();
    bgCtx.moveTo(0, y);
    bgCtx.lineTo(w, y);
    bgCtx.stroke();
  }

  // Étoiles qui scintillent
  stars.forEach((s) => {
    const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(now * 0.001 * s.speed + s.phase));
    bgCtx.globalAlpha = alpha;
    bgCtx.fillStyle = s.col;
    bgCtx.beginPath();
    bgCtx.arc(s.x * w, s.y * h, s.size, 0, Math.PI * 2);
    bgCtx.fill();
  });
  bgCtx.globalAlpha = 1;

  requestAnimationFrame(drawBg);
}
requestAnimationFrame(drawBg);

let timers = [];
let rafId = null;
let listeners = [];

function addEvt(target, type, handler, opts) {
  target.addEventListener(type, handler, opts);
  listeners.push(() => target.removeEventListener(type, handler, opts));
}

function resetLoops() {
  timers.forEach((id) => {
    clearInterval(id);
    clearTimeout(id);
  });
  timers = [];
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  listeners.forEach((off) => off());
  listeners = [];
}

function beep(kind = "tap") {
  if (!sfxOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const t = audioCtx.currentTime;
    const seq = {
      c0: [392.0],
      c1: [493.88],
      c2: [587.33],
      c3: [783.99],
      bonus: [659.25, 987.77],
      tap: [520],
      ok: [440, 554.37, 659.25],
      bad: [175, 115],
      win: [523.25, 659.25, 783.99, 1046.5]
    }[kind] || [520];

    seq.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = kind === "bad" ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(freq, t + i * 0.055);
      gain.gain.setValueAtTime(0.065, t + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.055 + 0.16);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t + i * 0.055);
      osc.stop(t + i * 0.055 + 0.17);
    });
  } catch (e) {}
}

function navBarHtml(activeGame) {
  return `
    <div class="nav-bar">
      <div class="nav-group">
        <button type="button" class="nav-chip" onclick="renderMenu()">← Menu</button>
        <button type="button" class="nav-chip ${activeGame === 1 ? "active" : ""}" onclick="launchGame1()">1 • Presque guitar hero</button>
        <button type="button" class="nav-chip ${activeGame === 2 ? "active" : ""}" onclick="launchGame2()">2 • Pas pour les daltoniens</button>
        <button type="button" class="nav-chip ${activeGame === 3 ? "active" : ""}" onclick="launchGame3()">3 • Prends toi un mur</button>
      </div>
      <button type="button" class="nav-chip" onclick="launchGame${activeGame}()">Rejouer ↻</button>
    </div>
  `;
}

function renderMenu() {
  resetLoops();
  persistSave();

  app.innerHTML = `
    <div class="menu-open">
      <div class="title-stage">
        <div>
          <span class="hero-kicker">⚡ Jour 19 • Réflexes &amp; vitesse</span>
          <h1>MONTRE TON SKILL</h1>
          <p class="title-sub">Choisis ton jeu, rejoue quand tu veux et fais grimper ton cumul total.</p>
        </div>
        <div class="cumul-float">
          <span>🏆 Cumul : <strong>${saveData.cumul} pts</strong></span>
          <button type="button" class="btn-reset" onclick="clearCumul()">Réinitialiser</button>
        </div>
      </div>

      <div class="cards-grid">
        <div class="game-tile" onclick="launchGame1()">
          <div>
            <div class="scene-banner scene-1">
              <span class="drop-b b0"></span>
              <span class="drop-b b1"></span>
              <span class="drop-b b2"></span>
              <span class="drop-b b3"></span>
              <span class="hit-bar-mini"></span>
            </div>
            <div class="tile-head" style="margin-top:12px;">
              <span class="tile-tag">JEU 01</span>
              <span class="tile-rec">Record : ${saveData.best1}</span>
            </div>
            <h2>1. Presque guitar hero</h2>
            <p>Utilise les flèches (← ↓ ↑ →) ou la souris pour éclater les bulles au bon moment. Attention aux malus si tu rates !</p>
          </div>
          <span class="tile-cta">Jouer ▶</span>
        </div>

        <div class="game-tile" onclick="launchGame2()">
          <div>
            <div class="scene-banner scene-2">
              <span class="color-col"></span>
              <span class="color-col"></span>
              <span class="color-col"></span>
              <span class="color-col"></span>
            </div>
            <div class="tile-head" style="margin-top:12px;">
              <span class="tile-tag">JEU 02</span>
              <span class="tile-rec">Record : ${saveData.best2}</span>
            </div>
            <h2>2. Pas pour les daltoniens</h2>
            <p>Observe les cases lumineuses sans texte et reproduis l'ordre exact des séquences de couleurs.</p>
          </div>
          <span class="tile-cta">Jouer ▶</span>
        </div>

        <div class="game-tile" onclick="launchGame3()">
          <div>
            <div class="scene-banner scene-3">
              <span class="mini-wall"></span>
              <span class="mini-orb"></span>
              <span class="mini-ship"></span>
            </div>
            <div class="tile-head" style="margin-top:12px;">
              <span class="tile-tag">JEU 03</span>
              <span class="tile-rec">Record : ${saveData.best3}</span>
            </div>
            <h2>3. Prends toi un mur</h2>
            <p>Ramasse le plus d'orbes dorées en évitant les obstacles.</p>
          </div>
          <span class="tile-cta">Jouer ▶</span>
        </div>
      </div>
    </div>
  `;
}

window.clearCumul = function () {
  saveData = { cumul: 0, best1: 0, best2: 0, best3: 0 };
  persistSave();
  renderMenu();
};

// =========================================================
// 1. PRESQUE GUITAR HERO (FLÈCHES + BOUTONS + MALUS)
// =========================================================
const BUBBLE_TYPES = [
  { id: 0, key: "ArrowLeft", glyph: "←", pts: 15, main: "#3b82f6", light: "#93c5fd", bg: "linear-gradient(135deg,#2563eb,#1d4ed8)", spd: 0.95, w: 0.34, sfx: "c0" },
  { id: 1, key: "ArrowDown", glyph: "↓", pts: 25, main: "#10b981", light: "#6ee7b7", bg: "linear-gradient(135deg,#059669,#047857)", spd: 1.05, w: 0.28, sfx: "c1" },
  { id: 2, key: "ArrowUp", glyph: "↑", pts: 40, main: "#f59e0b", light: "#fde047", bg: "linear-gradient(135deg,#d97706,#b45309)", spd: 1.18, w: 0.22, sfx: "c2" },
  { id: 3, key: "ArrowRight", glyph: "→", pts: 60, main: "#f43f5e", light: "#fda4af", bg: "linear-gradient(135deg,#e11d48,#be123c)", spd: 1.32, w: 0.16, sfx: "c3" }
];

function pickBubble() {
  const r = Math.random();
  let acc = 0;
  for (const b of BUBBLE_TYPES) {
    acc += b.w;
    if (r <= acc) return b;
  }
  return BUBBLE_TYPES[0];
}

function launchGame1() {
  resetLoops();
  beep("ok");

  const goal = 20;
  let hits = 0;
  let streak = 0;
  let roundScore = 0;
  let done = false;

  const bubbles = [];
  const ripples = [];
  const sparks = [];
  const popups = [];
  let lineCol = null;
  let lineAlpha = 0;

  app.innerHTML = `
    <div class="game-shell">
      ${navBarHtml(1)}
      <section class="game-panel">
        <div class="game-top">
          <h2>1. Presque guitar hero</h2>
          <div class="stats-pills">
            <span class="stat-chip" id="g1Hits">Bulles : 0 / ${goal}</span>
            <span class="stat-chip" id="g1Streak">Série : ×1</span>
            <span class="stat-chip">Score : <strong id="g1Score">0</strong></span>
          </div>
        </div>

        <div class="bar-wrap"><div class="bar-fill" id="g1Bar"></div></div>

        <div class="canvas-box">
          <canvas id="rhythmCanvas" width="840" height="330"></canvas>
        </div>

        <div class="pad-row-4">
          ${BUBBLE_TYPES.map((b) => `
            <button type="button" class="color-action-btn" id="g1Btn-${b.id}" style="background:${b.bg};">
              <span class="arrow-txt">${b.glyph}</span>
              <span class="pts-txt">+${b.pts} pts</span>
            </button>
          `).join("")}
        </div>

        <div class="msg-box" id="g1Msg">
          Flèches <strong>← ↓ ↑ →</strong> ou boutons couleur quand la bulle passe sur la ligne. Malus de <strong>15 pts</strong> si tu rates !
        </div>

        <div class="end-row" id="g1End" style="display:none;">
          <button type="button" class="btn-replay" onclick="launchGame1()">Rejouer ↻</button>
          <button type="button" class="btn-sec" onclick="launchGame2()">Jeu 2 →</button>
          <button type="button" class="btn-sec" onclick="renderMenu()">Menu</button>
        </div>
      </section>
    </div>
  `;

  const canvas = document.getElementById("rhythmCanvas");
  const ctx = canvas.getContext("2d");
  const hitsEl = document.getElementById("g1Hits");
  const streakEl = document.getElementById("g1Streak");
  const scoreEl = document.getElementById("g1Score");
  const barEl = document.getElementById("g1Bar");
  const msgEl = document.getElementById("g1Msg");
  const endEl = document.getElementById("g1End");

  function addPts(d) {
    roundScore = Math.max(0, roundScore + d);
    scoreEl.textContent = String(roundScore);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(300, Math.round(rect.width));
    const h = 330;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }

  let dims = resize();
  addEvt(window, "resize", () => { dims = resize(); });

  function burst(x, y, hex) {
    ripples.push({ x, y, r: 16, alpha: 0.95, color: hex });
    for (let i = 0; i < 14; i++) {
      const a = (Math.PI * 2 * i) / 14 + Math.random() * 0.25;
      const spd = 75 + Math.random() * 150;
      sparks.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 30, life: 0.5, color: hex });
    }
  }

  function malus(x, y, txt) {
    streak = 0;
    addPts(-15);
    beep("bad");
    lineCol = "#ef4444";
    lineAlpha = 0.85;
    streakEl.textContent = "Série : ×1";
    popups.push({ text: `${txt} (-15)`, color: "#fb7185", x, y, alpha: 1 });
  }

  function spawnB() {
    if (done) return;
    const t = pickBubble();
    bubbles.push({
      type: t,
      xPct: 0.12 + Math.random() * 0.76,
      y: -28,
      speed: (165 + Math.min(90, hits * 4)) * t.spd,
      missed: false
    });
  }

  function pressBubbleColor(id) {
    if (done) return;
    const spec = BUBBLE_TYPES[id];
    const btn = document.getElementById(`g1Btn-${id}`);
    if (btn) {
      btn.classList.add("hit");
      timers.push(setTimeout(() => btn.classList.remove("hit"), 110));
    }

    const { w, h } = dims;
    const hitY = h - 52;
    let bestIdx = -1;
    let bestDist = Infinity;

    for (let i = 0; i < bubbles.length; i++) {
      if (bubbles[i].type.id !== id) continue;
      const d = Math.abs(bubbles[i].y - hitY);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }

    if (bestIdx !== -1 && bestDist <= 48) {
      const b = bubbles[bestIdx];
      const bx = b.xPct * w;
      bubbles.splice(bestIdx, 1);

      lineCol = spec.main;
      lineAlpha = 0.75;
      hits++;
      streak++;
      const mult = streak >= 10 ? 4 : streak >= 6 ? 3 : streak >= 3 ? 2 : 1;
      const gain = spec.pts * mult;
      addPts(gain);
      beep(spec.sfx);
      burst(bx, hitY, spec.main);

      popups.push({ text: `+${gain}`, color: spec.light, x: bx, y: hitY - 28, alpha: 1 });
      hitsEl.textContent = `Bulles : ${hits} / ${goal}`;
      streakEl.textContent = `Série : ×${mult}`;
      barEl.style.width = `${Math.min(100, (hits / goal) * 100)}%`;
      msgEl.textContent = `Bien joué (+${gain} pts) • ${hits}/${goal} bulles validées.`;

      if (hits >= goal) {
        done = true;
        resetLoops();
        addPts(100);
        commitGameScore(1, roundScore);
        beep("win");
        msgEl.innerHTML = `🏆 Manche terminée ! Score : <strong>${roundScore} pts</strong> (Cumul total : <strong>${saveData.cumul} pts</strong>).`;
        endEl.style.display = "flex";
      }
    } else {
      malus(w * 0.5, hitY - 30, "RATÉ");
      msgEl.textContent = "Malus -15 pts : appuie quand la bulle passe sur la ligne.";
    }
  }

  BUBBLE_TYPES.forEach((b) => {
    addEvt(document.getElementById(`g1Btn-${b.id}`), "pointerdown", (e) => {
      e.preventDefault();
      pressBubbleColor(b.id);
    });
  });

  addEvt(window, "keydown", (e) => {
    if (e.repeat) return;
    const found = BUBBLE_TYPES.find((b) => b.key === e.key);
    if (found) {
      e.preventDefault();
      pressBubbleColor(found.id);
    }
  });

  spawnB();
  timers.push(setInterval(spawnB, 730));

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const { w, h } = dims;
    const hitY = h - 52;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#070d1c";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fillRect(14, hitY - 22, w - 28, 44);
    ctx.strokeStyle = lineAlpha > 0 && lineCol ? lineCol : "rgba(251, 191, 36, 0.75)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, hitY);
    ctx.lineTo(w - 14, hitY);
    ctx.stroke();

    if (lineAlpha > 0 && lineCol) {
      ctx.globalAlpha = lineAlpha * 0.24;
      ctx.fillStyle = lineCol;
      ctx.fillRect(14, hitY - 22, w - 28, 44);
      lineAlpha = Math.max(0, lineAlpha - dt * 4);
      ctx.globalAlpha = 1;
    }

    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.y += b.speed * dt;
      const bx = b.xPct * w;
      const r = b.type.id === 3 ? 21 : 24;

      const g = ctx.createRadialGradient(bx - 6, b.y - 6, 3, bx, b.y, r);
      g.addColorStop(0, b.type.light);
      g.addColorStop(1, b.type.main);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, b.y, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#070d1c";
      ctx.font = "700 14px 'Chakra Petch', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.type.glyph, bx, b.y + 1);

      if (b.y > hitY + 48 && !b.missed) {
        b.missed = true;
        malus(bx, hitY - 10, "MANQUÉE");
        msgEl.textContent = "Bulle manquée (-15 pts) !";
      }

      if (b.y > h + 36) bubbles.splice(i, 1);
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 160 * dt;
      rp.alpha -= 2.4 * dt;
      if (rp.alpha <= 0) { ripples.splice(i, 1); continue; }
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = Math.max(0, rp.alpha);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 280 * dt;
      sp.life -= dt;
      if (sp.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.fillStyle = sp.color;
      ctx.globalAlpha = Math.max(0, sp.life * 1.8);
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.y -= 30 * dt;
      p.alpha -= 1.8 * dt;
      if (p.alpha <= 0) { popups.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.font = "700 14px 'Chakra Petch', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.text, p.x, Math.max(20, p.y));
      ctx.globalAlpha = 1;
    }

    if (!done) rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);
}

// =========================================================
// 2. PAS POUR LES DALTONIENS (4 COULEURS PURES SANS TEXTE)
// =========================================================
const PURE_SWATCHES = [
  { id: 0, bg: "linear-gradient(135deg,#2563eb,#38bdf8)", sfx: "c0" },
  { id: 1, bg: "linear-gradient(135deg,#10b981,#a3e635)", sfx: "c1" },
  { id: 2, bg: "linear-gradient(135deg,#f59e0b,#fde047)", sfx: "c2" },
  { id: 3, bg: "linear-gradient(135deg,#f43f5e,#c084fc)", sfx: "c3" }
];

function launchGame2() {
  resetLoops();
  beep("ok");

  let round = 1;
  const rounds = 2;
  const len = 6;
  let seq = Array.from({ length: len }, () => Math.floor(Math.random() * 4));
  let idx = 0;
  let locked = true;
  let roundScore = 0;

  app.innerHTML = `
    <div class="game-shell">
      ${navBarHtml(2)}
      <section class="game-panel">
        <div class="game-top">
          <h2>2. Pas pour les daltoniens</h2>
          <div class="stats-pills">
            <span class="stat-chip" id="g2Round">Suite : 1 / ${rounds}</span>
            <span class="stat-chip" id="g2Prog">Couleurs : 0 / ${len}</span>
            <span class="stat-chip">Score : <strong id="g2Score">0</strong></span>
          </div>
        </div>

        <div class="bar-wrap"><div class="bar-fill" id="g2Bar" style="width:10%;"></div></div>

        <div class="swatch-grid-4">
          ${PURE_SWATCHES.map((s) => `
            <button
              type="button"
              class="pure-color-btn"
              id="sw-${s.id}"
              style="background:${s.bg};"
              onclick="tapSwatch(${s.id})"
            ></button>
          `).join("")}
        </div>

        <div class="msg-box" id="g2Msg">Observe bien l'ordre des couleurs qui s'illuminent...</div>

        <div class="end-row" id="g2End" style="display:none;">
          <button type="button" class="btn-replay" onclick="launchGame2()">Rejouer ↻</button>
          <button type="button" class="btn-sec" onclick="launchGame3()">Jeu 3 →</button>
          <button type="button" class="btn-sec" onclick="renderMenu()">Menu</button>
        </div>
      </section>
    </div>
  `;

  const msgEl = document.getElementById("g2Msg");
  const progEl = document.getElementById("g2Prog");
  const roundEl = document.getElementById("g2Round");
  const scoreEl = document.getElementById("g2Score");
  const barEl = document.getElementById("g2Bar");
  const endEl = document.getElementById("g2End");

  function addPts(d) {
    roundScore = Math.max(0, roundScore + d);
    scoreEl.textContent = String(roundScore);
  }

  function flash(id, dur = 270) {
    const el = document.getElementById(`sw-${id}`);
    if (!el) return;
    el.classList.add("flash");
    beep(PURE_SWATCHES[id].sfx);
    timers.push(setTimeout(() => el.classList.remove("flash"), dur));
  }

  function playSeq() {
    locked = true;
    idx = 0;
    roundEl.textContent = `Suite : ${round} / ${rounds}`;
    progEl.textContent = `Couleurs : 0 / ${len}`;
    msgEl.textContent = `Suite ${round}/${rounds} : mémorise ces ${len} couleurs...`;

    seq.forEach((pad, k) => {
      timers.push(setTimeout(() => flash(pad, 260), 450 + k * 440));
    });

    timers.push(setTimeout(() => {
      locked = false;
      msgEl.textContent = "À toi de rejouer l'ordre des couleurs !";
    }, 450 + seq.length * 440));
  }

  window.tapSwatch = function (id) {
    if (locked) return;
    flash(id, 180);

    if (seq[idx] === id) {
      idx++;
      addPts(15);
      progEl.textContent = `Couleurs : ${idx} / ${len}`;

      if (idx >= seq.length) {
        locked = true;
        addPts(60);
        beep("ok");
        if (round < rounds) {
          round++;
          barEl.style.width = "50%";
          seq = Array.from({ length: len }, () => Math.floor(Math.random() * 4));
          msgEl.textContent = "Première suite validée ! Préparation de la suivante...";
          timers.push(setTimeout(playSeq, 850));
        } else {
          barEl.style.width = "100%";
          addPts(80);
          commitGameScore(2, roundScore);
          beep("win");
          msgEl.innerHTML = `🏆 Séquences réussies ! Score : <strong>${roundScore} pts</strong> (Cumul total : <strong>${saveData.cumul} pts</strong>).`;
          endEl.style.display = "flex";
        }
      }
    } else {
      locked = true;
      addPts(-20);
      beep("bad");
      msgEl.textContent = "Mauvaise couleur (-20 pts) ! Nouvelle lecture...";
      timers.push(setTimeout(playSeq, 850));
    }
  };

  playSeq();
}

// =========================================================
// 3. PRENDS TOI UN MUR (SLIDE AU DOIGT / SOURIS + FLÈCHES)
// =========================================================
function launchGame3() {
  resetLoops();
  beep("ok");

  let podX = 0.5;
  let targetX = 0.5;
  let dir = 0;
  let isDragging = false;
  let timeLeft = 20;
  let roundScore = 0;
  let done = false;
  const rows = [];

  app.innerHTML = `
    <div class="game-shell">
      ${navBarHtml(3)}
      <section class="game-panel">
        <div class="game-top">
          <h2>3. Prends toi un mur</h2>
          <div class="stats-pills">
            <span class="stat-chip" id="g3Time">Temps : ${timeLeft}s</span>
            <span class="stat-chip">Score : <strong id="g3Score">0</strong></span>
          </div>
        </div>

        <div class="bar-wrap"><div class="bar-fill" id="g3Bar"></div></div>

        <div class="canvas-box">
          <canvas id="sprintCanvas" width="840" height="330"></canvas>
        </div>

        <div class="msg-box" id="g3Msg">
          <strong>Glisse ton doigt (ou la souris)</strong> directement sur la piste pour esquiver les murs et attraper les orbes dorées (+50 pts) !
        </div>

        <div class="end-row" id="g3End" style="display:none;">
          <button type="button" class="btn-replay" onclick="launchGame3()">Rejouer ↻</button>
          <button type="button" class="btn-sec" onclick="launchGame1()">Jeu 1 →</button>
          <button type="button" class="btn-sec" onclick="renderMenu()">Menu</button>
        </div>
      </section>
    </div>
  `;

  const canvas = document.getElementById("sprintCanvas");
  const ctx = canvas.getContext("2d");
  const timeEl = document.getElementById("g3Time");
  const scoreEl = document.getElementById("g3Score");
  const barEl = document.getElementById("g3Bar");
  const msgEl = document.getElementById("g3Msg");
  const endEl = document.getElementById("g3End");

  canvas.style.cursor = "grab";

  function addPts(d) {
    roundScore = Math.max(0, roundScore + d);
    scoreEl.textContent = String(roundScore);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(300, Math.round(rect.width));
    const h = 330;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }

  let dims = resize();
  addEvt(window, "resize", () => { dims = resize(); });

  function updateTargetFromClientX(clientX) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rel = (clientX - rect.left) / rect.width;
    targetX = Math.max(0.06, Math.min(0.94, rel));
  }

  // Pilotage tactile & souris direct par glissement (slide)
  addEvt(canvas, "pointerdown", (e) => {
    e.preventDefault();
    isDragging = true;
    canvas.style.cursor = "grabbing";
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    }
    updateTargetFromClientX(e.clientX);
  });

  addEvt(canvas, "pointermove", (e) => {
    if (e.pointerType === "mouse" || isDragging) {
      updateTargetFromClientX(e.clientX);
    }
  });

  addEvt(window, "pointerup", () => {
    isDragging = false;
    canvas.style.cursor = "grab";
  });

  // Clavier conservé en option
  addEvt(window, "keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); dir = -1; }
    else if (e.key === "ArrowRight") { e.preventDefault(); dir = 1; }
  });
  addEvt(window, "keyup", (e) => {
    if ((e.key === "ArrowLeft" && dir === -1) || (e.key === "ArrowRight" && dir === 1)) dir = 0;
  });

  function spawnRow() {
    if (done) return;
    const elapsed = 20 - timeLeft;
    const gapW = Math.max(0.22, 0.30 - elapsed * 0.003);
    const gapC = 0.17 + Math.random() * 0.66;
    const hasOrb = Math.random() < 0.72;
    rows.push({
      y: -22,
      gapC,
      gapW,
      passed: false,
      orbX: hasOrb ? gapC + (Math.random() - 0.5) * (gapW * 0.38) : null,
      orbGot: false
    });
  }

  spawnRow();
  timers.push(setInterval(spawnRow, 760));
  timers.push(setInterval(() => {
    timeLeft--;
    timeEl.textContent = `Temps : ${Math.max(0, timeLeft)}s`;
    barEl.style.width = `${Math.min(100, ((20 - timeLeft) / 20) * 100)}%`;
    if (timeLeft <= 0) {
      done = true;
      resetLoops();
      addPts(120);
      commitGameScore(3, roundScore);
      beep("win");
      msgEl.innerHTML = `🏆 Sprint terminé ! Score : <strong>${roundScore} pts</strong> (Cumul total : <strong>${saveData.cumul} pts</strong>).`;
      endEl.style.display = "flex";
    }
  }, 1000));

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const { w, h } = dims;
    const elapsed = 20 - timeLeft;

    if (dir !== 0) {
      targetX = Math.max(0.06, Math.min(0.94, targetX + dir * 1.45 * dt));
    }
    // Suivi ultra-fluide vers la position du doigt / curseur
    const follow = 1 - Math.exp(-26 * dt);
    podX += (targetX - podX) * follow;

    const px = podX * w;
    const py = h - 46;
    const pr = 17;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#070d1c";
    ctx.fillRect(0, 0, w, h);

    // Rail tactile discret sous la capsule pour montrer la zone de glissement
    ctx.strokeStyle = "rgba(34, 211, 238, 0.22)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(24, py);
    ctx.lineTo(w - 24, py);
    ctx.stroke();

    const speed = 255 + elapsed * 8;
    for (let i = rows.length - 1; i >= 0; i--) {
      const r = rows[i];
      r.y += speed * dt;

      const leftEdge = (r.gapC - r.gapW * 0.5) * w;
      const rightEdge = (r.gapC + r.gapW * 0.5) * w;
      const barH = 18;

      ctx.fillStyle = "#e11d48";
      if (leftEdge > 4) {
        ctx.beginPath();
        ctx.roundRect(4, r.y - barH * 0.5, leftEdge - 4, barH, 9);
        ctx.fill();
      }
      if (w - rightEdge > 4) {
        ctx.beginPath();
        ctx.roundRect(rightEdge, r.y - barH * 0.5, w - rightEdge - 4, barH, 9);
        ctx.fill();
      }

      if (r.orbX !== null && !r.orbGot) {
        const ox = r.orbX * w;
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(ox, r.y, 10.5, 0, Math.PI * 2);
        ctx.fill();

        if (Math.hypot(px - ox, py - r.y) <= pr + 11) {
          r.orbGot = true;
          addPts(50);
          beep("bonus");
          msgEl.textContent = "Orbe dorée ramassée (+50 pts) !";
        }
      }

      const inY = Math.abs(r.y - py) <= barH * 0.5 + pr - 3;
      if (inY && (px - pr + 4 < leftEdge || px + pr - 4 > rightEdge)) {
        addPts(-30);
        beep("bad");
        msgEl.textContent = "Mur touché (-30 pts) !";
        rows.splice(i, 1);
        continue;
      }

      if (!r.passed && r.y > py + pr) {
        r.passed = true;
        addPts(25);
        beep("tap");
      }

      if (r.y > h + 30) rows.splice(i, 1);
    }

    const podG = ctx.createLinearGradient(px - pr, py - pr, px + pr, py + pr);
    podG.addColorStop(0, "#a3e635");
    podG.addColorStop(1, "#22d3ee");
    ctx.fillStyle = podG;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    if (!done) rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);
}

addEvt(sfxBtn, "click", () => {
  sfxOn = !sfxOn;
  sfxBtn.textContent = sfxOn ? "Son : ON" : "Son : OFF";
  if (sfxOn) beep("tap");
});

addEvt(document.getElementById("homeBtn"), "click", renderMenu);
addEvt(document.getElementById("topMenuBtn"), "click", renderMenu);

renderMenu();