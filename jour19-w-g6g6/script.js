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

  const gridShift = (now * 0.035) % 44;
  bgCtx.strokeStyle = "rgba(255, 255, 255, 0.045)";
  bgCtx.lineWidth = 1;
  for (let y = h * 0.52 + gridShift; y < h; y += 44) {
    bgCtx.beginPath();
    bgCtx.moveTo(0, y);
    bgCtx.lineTo(w, y);
    bgCtx.stroke();
  }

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
let observers = [];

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
  observers.forEach((obs) => obs.disconnect());
  observers = [];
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

function sideRailHtml(activeGame) {
  return `
    <aside class="side-rail" aria-label="Navigation des mini-jeux">
      <div class="side-group">
        <button type="button" class="nav-chip" onclick="renderMenu()">← Menu</button>
        <button type="button" class="nav-chip ${activeGame === 1 ? "active" : ""}" onclick="launchGame1()">1 • Presque guitar hero</button>
        <button type="button" class="nav-chip ${activeGame === 2 ? "active" : ""}" onclick="launchGame2()">2 • Pas pour les daltoniens</button>
        <button type="button" class="nav-chip ${activeGame === 3 ? "active" : ""}" onclick="launchGame3()">3 • Prends toi un mur</button>
      </div>
      <button type="button" class="nav-chip" onclick="launchGame${activeGame}()">Rejouer ↻</button>
    </aside>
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
            <div class="tile-head" style="margin-top:14px;">
              <span class="tile-tag">JEU 01</span>
              <span class="tile-rec">Record : ${saveData.best1}</span>
            </div>
            <h2>1. Presque guitar hero</h2>
            <p>Maintiens la couleur (1, 2, 3 ou tactile) et appuie sur Espace quand la bille passe sur la ligne dorée.</p>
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
            <div class="tile-head" style="margin-top:14px;">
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
            <div class="tile-head" style="margin-top:14px;">
              <span class="tile-tag">JEU 03</span>
              <span class="tile-rec">Record : ${saveData.best3}</span>
            </div>
            <h2>3. Prends toi un mur</h2>
            <p>Glisse au doigt, à la souris ou aux flèches pour esquiver les murs et ramasser les orbes.</p>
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
// 1. PRESQUE GUITAR HERO
// =========================================================
const LANE_SPECS = [
  { id: 0, name: "Rouge", label: "1", keys: ["1", "Numpad1"], pts: 50, main: "#ef4444", light: "#fca5a5", glow: "rgba(239, 68, 68, 0.35)", sfx: "c0" },
  { id: 1, name: "Bleu", label: "2", keys: ["2", "Numpad2"], pts: 65, main: "#3b82f6", light: "#93c5fd", glow: "rgba(59, 130, 246, 0.35)", sfx: "c1" },
  { id: 2, name: "Vert", label: "3", keys: ["3", "Numpad3"], pts: 80, main: "#10b981", light: "#6ee7b7", glow: "rgba(16, 185, 129, 0.35)", sfx: "c2" }
];

function launchGame1() {
  resetLoops();
  beep("ok");

  const targetScore = 2800;
  let roundScore = 0;
  let streak = 0;
  let bestStreak = 0;
  let started = false;
  let done = false;

  const heldKeys = [false, false, false];
  const notes = [];
  const ripples = [];
  const sparks = [];
  const popups = [];

  const phases = [
    { label: "Échauffement vif", speed: 245, gapMin: 0.44, gapMax: 0.64, dur: 6.0, pattern: "warmup" },
    { label: "Salves serrées", speed: 310, gapMin: 0.24, gapMax: 0.42, dur: 6.5, pattern: "bursts" },
    { label: "Longue + enchaînés", speed: 275, gapMin: 0.36, gapMax: 0.56, dur: 7.0, pattern: "hold_combo" },
    { label: "Relance soutenue", speed: 235, gapMin: 0.42, gapMax: 0.62, dur: 5.5, pattern: "calm" },
    { label: "Rythme tactique", speed: 330, gapMin: 0.26, gapMax: 0.48, dur: 7.5, pattern: "mixed" }
  ];

  let phaseIdx = 0;
  let phaseTimer = 0;
  let nextSpawnIn = 0.32;
  let burstQueue = [];
  let lastLane = -1;

  app.innerHTML = `
    <div class="game-shell">
      ${sideRailHtml(1)}
      <section class="game-panel">
        <div class="g1-stage-wrap">
          <canvas id="rhythmCanvas"></canvas>

          <div class="g1-intro-modal" id="g1IntroModal">
            <div class="g1-intro-card">
              <span class="g1-intro-badge">Règles</span>
              <h3>Couleur + Espace sur la ligne</h3>
              <p class="g1-intro-lead">
                Maintiens <strong>1</strong> (Rouge), <strong>2</strong> (Bleu) ou <strong>3</strong> (Vert) et appuie sur <strong>Espace</strong> quand la bille passe sur la ligne dorée.
              </p>
              <ul class="g1-rules-list">
                <li><strong>Bille longue :</strong> garde la touche appuyée jusqu'à la fin (+45 pts bonus).</li>
                <li><strong>Multiplicateur :</strong> jusqu'à <strong>×4</strong> dès 10 réussites.</li>
                <li><strong>Pénalités souples :</strong> -5 à -12 pts max.</li>
              </ul>
              <button type="button" class="btn-replay" id="g1StartBtn">Commencer</button>
            </div>
          </div>
        </div>

        <div class="g1-touch-controls" id="g1TouchControls">
          <button type="button" class="g1-pad p0" data-lane="0">1 • Rouge</button>
          <button type="button" class="g1-pad p1" data-lane="1">2 • Bleu</button>
          <button type="button" class="g1-pad p2" data-lane="2">3 • Vert</button>
          <button type="button" class="g1-pad space" id="g1SpacePad">ESPACE</button>
        </div>
      </section>

      <aside class="hud-rail">
        <h2 class="hud-rail-title">1. Presque guitar hero</h2>
        <div class="stats-pills">
          <div class="stat-chip" id="g1Tempo">Phase : Échauffement vif</div>
          <div class="stat-chip" id="g1Mult">Multiplicateur : ×1</div>
          <div class="stat-chip">Score : <strong id="g1Score">0</strong> / ${targetScore}</div>
        </div>
        <div class="bar-wrap"><div class="bar-fill" id="g1Bar"></div></div>
        <div class="hud-rail-msg" id="g1Msg">Clique sur <strong>Commencer</strong>.</div>
        <button type="button" class="btn-sec" id="g1RulesBtn">? Règles</button>

        <div class="hud-colors-legend">
          <div class="hud-color-item"><span class="hud-dot" style="background:#ef4444;"></span>1 • Rouge</div>
          <div class="hud-color-item"><span class="hud-dot" style="background:#3b82f6;"></span>2 • Bleu</div>
          <div class="hud-color-item"><span class="hud-dot" style="background:#10b981;"></span>3 • Vert</div>
        </div>

        <div class="end-row" id="g1End" style="display:none;">
          <button type="button" class="btn-replay" onclick="launchGame1()">Rejouer ↻</button>
          <button type="button" class="btn-sec" onclick="launchGame2()">Jeu 2 →</button>
          <button type="button" class="btn-sec" onclick="renderMenu()">Menu</button>
        </div>
      </aside>
    </div>
  `;

  const canvas = document.getElementById("rhythmCanvas");
  const stageWrap = document.querySelector(".g1-stage-wrap");
  const ctx = canvas.getContext("2d");
  const introModal = document.getElementById("g1IntroModal");
  const startBtn = document.getElementById("g1StartBtn");
  const rulesBtn = document.getElementById("g1RulesBtn");
  const tempoEl = document.getElementById("g1Tempo");
  const multEl = document.getElementById("g1Mult");
  const scoreEl = document.getElementById("g1Score");
  const barEl = document.getElementById("g1Bar");
  const msgEl = document.getElementById("g1Msg");
  const endEl = document.getElementById("g1End");
  const spacePad = document.getElementById("g1SpacePad");
  const lanePads = Array.from(document.querySelectorAll(".g1-pad[data-lane]"));

  function resize() {
    const rect = stageWrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(260, Math.round(rect.width));
    const h = Math.max(240, Math.round(rect.height));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }

  let dims = resize();
  const ro = new ResizeObserver(() => { dims = resize(); });
  ro.observe(stageWrap);
  observers.push(ro);

  function getLaneX(laneId, w) {
    return w * [0.2, 0.5, 0.8][laneId];
  }

  function getHitLineY(h) {
    return Math.max(160, h - Math.round(h * 0.1));
  }

  function getMultiplier() {
    if (streak >= 10) return 4;
    if (streak >= 5) return 3;
    if (streak >= 2) return 2;
    return 1;
  }

  function updateHud() {
    multEl.textContent = `Multiplicateur : ×${getMultiplier()}`;
    scoreEl.textContent = String(roundScore);
    barEl.style.width = `${Math.min(100, (roundScore / targetScore) * 100)}%`;
  }

  function applyScoreDelta(delta) {
    roundScore = Math.max(0, roundScore + delta);
    updateHud();

    if (!done && roundScore >= targetScore) {
      done = true;
      resetLoops();
      commitGameScore(1, roundScore);
      beep("win");
      msgEl.innerHTML = `🏆 Objectif atteint ! <strong>${roundScore} pts</strong> (Suite max : <strong>${bestStreak}</strong> • Cumul : <strong>${saveData.cumul}</strong>).`;
      endEl.style.display = "flex";
    }
  }

  function penalize(laneId, reason, penaltyPts = 5) {
    if (!started || done) return;
    streak = Math.max(0, streak - 3);
    applyScoreDelta(-penaltyPts);
    beep("bad");

    const hitY = getHitLineY(dims.h);
    const x = getLaneX(Math.max(0, Math.min(2, laneId)), dims.w);
    popups.push({ text: `${reason} (-${penaltyPts})`, color: "#fb7185", x, y: hitY, alpha: 1 });
    msgEl.textContent = `${reason} (-${penaltyPts}).`;
  }

  function burst(x, y, hex, count = 12) {
    ripples.push({ x, y, r: 12, alpha: 0.9, color: hex });
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.25;
      const spd = 60 + Math.random() * 115;
      sparks.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 15, life: 0.42, color: hex });
    }
  }

  function rewardNote(note, bonusExtra = 0) {
    streak++;
    if (streak > bestStreak) bestStreak = streak;
    const mult = getMultiplier();
    const gain = (note.spec.pts + bonusExtra) * mult;
    beep(note.spec.sfx);
    const hitY = getHitLineY(dims.h);
    burst(getLaneX(note.lane, dims.w), hitY, note.spec.main, note.isLong ? 18 : 11);
    popups.push({
      text: `+${gain}${mult > 1 ? ` (×${mult})` : ""}`,
      color: note.spec.light,
      x: getLaneX(note.lane, dims.w),
      y: hitY - 28,
      alpha: 1
    });
    applyScoreDelta(gain);
    if (!done) {
      msgEl.textContent = note.isLong
        ? `Traînée : +${gain} pts (Suite ${streak})`
        : `+${gain} pts (Suite ${streak})`;
    }
  }

  function setLaneHeld(laneId, isHeld) {
    heldKeys[laneId] = isHeld;
    const pad = lanePads[laneId];
    if (pad) pad.classList.toggle("is-active", isHeld);

    if (!isHeld && started && !done) {
      for (let i = notes.length - 1; i >= 0; i--) {
        const n = notes[i];
        if (n.lane === laneId && n.isLong && n.activeHold && !n.finished && !n.missed) {
          notes.splice(i, 1);
          penalize(laneId, "RELÂCHÉ TÔT", 8);
        }
      }
    }
  }

  function findLaneFromKey(e) {
    for (let i = 0; i < LANE_SPECS.length; i++) {
      if (LANE_SPECS[i].keys.includes(e.key) || LANE_SPECS[i].keys.includes(e.code)) return i;
    }
    return -1;
  }

  function hasActiveLongOnLane(l) {
    return notes.some((n) => n.lane === l && n.isLong && !n.missed && !n.finished);
  }

  function pushSingleNote(lane, isLong = false, yOffset = -22, tailLen = 0) {
    notes.push({
      lane,
      spec: LANE_SPECS[lane],
      y: yOffset,
      isLong,
      tailLen,
      tailRemaining: tailLen,
      activeHold: false,
      completedHead: false,
      finished: false,
      missed: false
    });
    lastLane = lane;
  }

  function pickOtherLane(avoid) {
    const pool = [0, 1, 2].filter((l) => l !== avoid && !hasActiveLongOnLane(l));
    if (pool.length) return pool[Math.floor(Math.random() * pool.length)];
    const fallback = [0, 1, 2].filter((l) => l !== avoid);
    return fallback[Math.floor(Math.random() * fallback.length)];
  }

  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function pickNextPhaseIndex(currentIdx) {
    const candidates = phases.map((_, i) => i).filter((i) => i !== currentIdx);
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function tailPx(ratioMin, ratioMax) {
    const base = Math.max(110, dims.h * 0.24);
    return randRange(base * ratioMin, base * ratioMax);
  }

  function advanceSpawner(mode) {
    if (!started || done) return;

    if (burstQueue.length > 0) {
      const item = burstQueue.shift();
      pushSingleNote(item.lane, item.isLong, -22, item.tailLen || 0);
      nextSpawnIn = item.delayAfter;
      return;
    }

    const roll = Math.random();

    if (mode.pattern === "warmup") {
      const lane = pickOtherLane(lastLane);
      const isLong = roll < 0.35;
      pushSingleNote(lane, isLong, -22, isLong ? tailPx(0.85, 1.35) : 0);
      nextSpawnIn = randRange(mode.gapMin, mode.gapMax);
      return;
    }

    if (mode.pattern === "bursts") {
      const l1 = pickOtherLane(lastLane);
      const l2 = pickOtherLane(l1);
      const count = roll < 0.55 ? 3 : 2;
      const step = randRange(0.2, 0.34);
      pushSingleNote(l1, false, -22, 0);
      burstQueue.push({ lane: l2, isLong: false, delayAfter: count === 3 ? step : randRange(mode.gapMin, mode.gapMax) });
      if (count === 3) {
        const l3 = pickOtherLane(l2);
        burstQueue.push({ lane: l3, isLong: false, delayAfter: randRange(mode.gapMin, mode.gapMax) });
      }
      nextSpawnIn = step;
      return;
    }

    if (mode.pattern === "hold_combo") {
      const freeForLong = [0, 1, 2].filter((l) => !hasActiveLongOnLane(l));
      const longLane = freeForLong.length
        ? freeForLong[Math.floor(Math.random() * freeForLong.length)]
        : pickOtherLane(lastLane);
      pushSingleNote(longLane, true, -22, tailPx(1.0, 1.65));
      const c1 = pickOtherLane(longLane);
      burstQueue = [{ lane: c1, isLong: false, delayAfter: randRange(0.28, 0.52) }];
      if (roll < 0.65) {
        const c2 = pickOtherLane(c1);
        burstQueue.push({ lane: c2, isLong: false, delayAfter: randRange(mode.gapMin, mode.gapMax) });
      }
      nextSpawnIn = randRange(0.26, 0.44);
      return;
    }

    if (mode.pattern === "calm") {
      const lane = pickOtherLane(lastLane);
      const isLong = roll < 0.2;
      pushSingleNote(lane, isLong, -22, isLong ? tailPx(0.85, 1.2) : 0);
      nextSpawnIn = randRange(mode.gapMin, mode.gapMax);
      return;
    }

    if (roll < 0.32) {
      const start = Math.floor(Math.random() * 3);
      const dir = Math.random() < 0.5 ? 1 : -1;
      const l1 = start;
      const l2 = (start + dir + 3) % 3;
      const l3 = (start + dir * 2 + 3) % 3;
      const step = randRange(0.22, 0.35);
      pushSingleNote(l1, false, -22, 0);
      burstQueue = [
        { lane: l2, isLong: false, delayAfter: step },
        { lane: l3, isLong: false, delayAfter: randRange(mode.gapMin, mode.gapMax) }
      ];
      nextSpawnIn = step;
    } else if (roll < 0.66) {
      const a = pickOtherLane(lastLane);
      const b = pickOtherLane(a);
      const step = randRange(0.25, 0.4);
      pushSingleNote(a, false, -22, 0);
      burstQueue = [
        { lane: b, isLong: false, delayAfter: step },
        { lane: a, isLong: false, delayAfter: randRange(mode.gapMin, mode.gapMax) }
      ];
      nextSpawnIn = step;
    } else {
      const lane = pickOtherLane(lastLane);
      const isLong = Math.random() < 0.4;
      pushSingleNote(lane, isLong, -22, isLong ? tailPx(0.9, 1.45) : 0);
      nextSpawnIn = randRange(mode.gapMin, mode.gapMax);
    }
  }

  function triggerSpaceHit() {
    if (!started || done) return;
    const hitLineY = getHitLineY(dims.h);
    const hitWindow = 56;

    const inWindow = notes.filter(
      (n) => !n.completedHead && !n.missed && !n.finished && Math.abs(n.y - hitLineY) <= hitWindow
    );

    if (!inWindow.length) {
      const heldIdx = heldKeys.findIndex(Boolean);
      penalize(heldIdx >= 0 ? heldIdx : 1, "HORS TIMING", 5);
      return;
    }

    const allowedLanes = new Set(inWindow.map((n) => n.lane));
    for (const n of notes) {
      if (n.isLong && n.activeHold && !n.finished && !n.missed) allowedLanes.add(n.lane);
    }

    const extraHeldLane = heldKeys.findIndex((isHeld, idx) => isHeld && !allowedLanes.has(idx));
    if (extraHeldLane !== -1) {
      penalize(extraHeldLane, "TROP DE TOUCHES", 5);
      return;
    }

    const matchingNotes = inWindow.filter((n) => heldKeys[n.lane]);
    if (!matchingNotes.length) {
      penalize(inWindow[0].lane, "MAUVAISE COULEUR", 5);
      return;
    }

    for (const n of matchingNotes) {
      n.completedHead = true;
      if (n.isLong) {
        n.activeHold = true;
        beep("tap");
        msgEl.textContent = `Garde ${n.spec.label} (${n.spec.name}) appuyé...`;
      } else {
        n.finished = true;
        const idx = notes.indexOf(n);
        if (idx !== -1) notes.splice(idx, 1);
        rewardNote(n, 0);
      }
    }
  }

  lanePads.forEach((pad) => {
    const laneId = Number(pad.dataset.lane);
    addEvt(pad, "pointerdown", (e) => {
      e.preventDefault();
      if (!started || done) return;
      setLaneHeld(laneId, true);
    });
    const release = () => setLaneHeld(laneId, false);
    addEvt(pad, "pointerup", release);
    addEvt(pad, "pointercancel", release);
    addEvt(pad, "pointerleave", release);
  });

  addEvt(spacePad, "pointerdown", (e) => {
    e.preventDefault();
    spacePad.classList.add("is-active");
    triggerSpaceHit();
  });
  const releaseSpace = () => spacePad.classList.remove("is-active");
  addEvt(spacePad, "pointerup", releaseSpace);
  addEvt(spacePad, "pointercancel", releaseSpace);

  addEvt(startBtn, "click", () => {
    started = true;
    introModal.classList.add("is-hidden");
    msgEl.textContent = "C'est parti !";
    advanceSpawner(phases[0]);
  });

  addEvt(rulesBtn, "click", () => {
    introModal.classList.toggle("is-hidden");
  });

  addEvt(window, "keydown", (e) => {
    if (!started || done) return;
    const lane = findLaneFromKey(e);
    if (lane !== -1) {
      e.preventDefault();
      setLaneHeld(lane, true);
      return;
    }
    if (e.code === "Space" || e.key === " ") {
      e.preventDefault();
      if (!e.repeat) {
        spacePad.classList.add("is-active");
        triggerSpaceHit();
      }
    }
  });

  addEvt(window, "keyup", (e) => {
    const lane = findLaneFromKey(e);
    if (lane !== -1) {
      setLaneHeld(lane, false);
      return;
    }
    if (e.code === "Space" || e.key === " ") spacePad.classList.remove("is-active");
  });

  addEvt(window, "blur", () => {
    for (let i = 0; i < 3; i++) setLaneHeld(i, false);
    spacePad.classList.remove("is-active");
  });

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    const { w, h } = dims;
    const hitLineY = getHitLineY(h);
    const heightScale = Math.max(0.85, Math.min(1.55, h / 520));

    const mode = phases[phaseIdx % phases.length];

    if (started && !done) {
      phaseTimer += dt;
      if (phaseTimer >= mode.dur) {
        phaseTimer = 0;
        phaseIdx = pickNextPhaseIndex(phaseIdx);
        burstQueue = [];
        tempoEl.textContent = `Phase : ${phases[phaseIdx].label}`;
      }
      nextSpawnIn -= dt;
      if (nextSpawnIn <= 0) advanceSpawner(phases[phaseIdx]);
    }

    ctx.clearRect(0, 0, w, h);
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, "#080f22");
    bgGrad.addColorStop(1, "#0d1630");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    for (let l = 0; l < 3; l++) {
      const lx = getLaneX(l, w);
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, h);
      ctx.stroke();

      if (heldKeys[l]) {
        const halo = ctx.createRadialGradient(lx, hitLineY, 4, lx, hitLineY, 56);
        halo.addColorStop(0, LANE_SPECS[l].glow);
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(lx, hitLineY, 56, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = heldKeys[l] ? LANE_SPECS[l].light : "rgba(255,255,255,0.24)";
      ctx.beginPath();
      ctx.arc(lx, hitLineY, heldKeys[l] ? 7 : 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = "rgba(251, 191, 36, 0.58)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(22, hitLineY);
    ctx.lineTo(w - 22, hitLineY);
    ctx.stroke();

    const stepDist = mode.speed * heightScale * dt;

    for (let i = notes.length - 1; i >= 0; i--) {
      const n = notes[i];
      const cx = getLaneX(n.lane, w);

      if (n.isLong && n.activeHold) {
        n.y = hitLineY;
        n.tailRemaining -= stepDist;
        if (!heldKeys[n.lane]) {
          notes.splice(i, 1);
          penalize(n.lane, "RELÂCHÉ TÔT", 8);
          continue;
        }
        if (n.tailRemaining <= 0) {
          n.finished = true;
          notes.splice(i, 1);
          rewardNote(n, 45);
          continue;
        }
      } else {
        n.y += stepDist;
      }

      if (n.isLong) {
        const currentTail = n.activeHold ? Math.max(0, n.tailRemaining) : n.tailLen;
        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = n.spec.main;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(cx, n.y);
        ctx.lineTo(cx, Math.max(10, n.y - currentTail));
        ctx.stroke();

        ctx.strokeStyle = n.spec.light;
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, n.y);
        ctx.lineTo(cx, Math.max(10, n.y - currentTail));
        ctx.stroke();
        ctx.restore();
      }

      const r = n.isLong ? 14 : 12.5;
      const g = ctx.createRadialGradient(cx - 4, n.y - 4, 2, cx, n.y, r);
      g.addColorStop(0, n.spec.light);
      g.addColorStop(1, n.spec.main);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, n.y, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = n.isLong ? "#fde047" : "rgba(255,255,255,0.85)";
      ctx.lineWidth = n.isLong ? 2.2 : 1.4;
      ctx.stroke();

      if (!n.completedHead && n.y > hitLineY + 52 && !n.missed) {
        n.missed = true;
        notes.splice(i, 1);
        penalize(n.lane, "BILLE RATÉE", 12);
        continue;
      }
      if (n.y > h + 40) notes.splice(i, 1);
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 140 * dt;
      rp.alpha -= 2.3 * dt;
      if (rp.alpha <= 0) { ripples.splice(i, 1); continue; }
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = Math.max(0, rp.alpha);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 240 * dt;
      sp.life -= dt;
      if (sp.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.fillStyle = sp.color;
      ctx.globalAlpha = Math.max(0, sp.life * 2);
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.y -= 28 * dt;
      p.alpha -= 1.6 * dt;
      if (p.alpha <= 0) { popups.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.font = "800 13px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.text, p.x, Math.max(18, p.y));
      ctx.globalAlpha = 1;
    }

    if (!done) rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);
}

// =========================================================
// 2. PAS POUR LES DALTONIENS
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
      ${sideRailHtml(2)}
      <section class="game-panel">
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
      </section>

      <aside class="hud-rail">
        <h2 class="hud-rail-title">2. Pas pour les daltoniens</h2>
        <div class="stats-pills">
          <div class="stat-chip" id="g2Round">Suite : 1 / ${rounds}</div>
          <div class="stat-chip" id="g2Prog">Couleurs : 0 / ${len}</div>
          <div class="stat-chip">Score : <strong id="g2Score">0</strong></div>
        </div>
        <div class="bar-wrap"><div class="bar-fill" id="g2Bar" style="width:10%;"></div></div>
        <div class="hud-rail-msg" id="g2Msg">Observe bien l'ordre des couleurs...</div>

        <div class="end-row" id="g2End" style="display:none;">
          <button type="button" class="btn-replay" onclick="launchGame2()">Rejouer ↻</button>
          <button type="button" class="btn-sec" onclick="launchGame3()">Jeu 3 →</button>
          <button type="button" class="btn-sec" onclick="renderMenu()">Menu</button>
        </div>
      </aside>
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
    msgEl.textContent = `Suite ${round}/${rounds} : mémorise...`;

    seq.forEach((pad, k) => {
      timers.push(setTimeout(() => flash(pad, 260), 450 + k * 440));
    });

    timers.push(setTimeout(() => {
      locked = false;
      msgEl.textContent = "À toi de rejouer !";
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
          msgEl.textContent = "Suite validée ! Suivante...";
          timers.push(setTimeout(playSeq, 850));
        } else {
          barEl.style.width = "100%";
          addPts(80);
          commitGameScore(2, roundScore);
          beep("win");
          msgEl.innerHTML = `🏆 Réussi ! <strong>${roundScore} pts</strong> (Cumul : <strong>${saveData.cumul}</strong>).`;
          endEl.style.display = "flex";
        }
      }
    } else {
      locked = true;
      addPts(-20);
      beep("bad");
      msgEl.textContent = "Raté (-20 pts) ! Nouvelle lecture...";
      timers.push(setTimeout(playSeq, 850));
    }
  };

  playSeq();
}

// =========================================================
// 3. PRENDS TOI UN MUR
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
      ${sideRailHtml(3)}
      <section class="game-panel">
        <div class="canvas-box">
          <canvas id="sprintCanvas"></canvas>
        </div>

        <div class="g3-touch-controls">
          <button type="button" class="dir-btn" id="g3Left">← Gauche</button>
          <button type="button" class="dir-btn" id="g3Right">Droite →</button>
        </div>
      </section>

      <aside class="hud-rail">
        <h2 class="hud-rail-title">3. Prends toi un mur</h2>
        <div class="stats-pills">
          <div class="stat-chip" id="g3Time">Temps : ${timeLeft}s</div>
          <div class="stat-chip">Score : <strong id="g3Score">0</strong></div>
        </div>
        <div class="bar-wrap"><div class="bar-fill" id="g3Bar"></div></div>
        <div class="hud-rail-msg" id="g3Msg">Glisse au doigt, à la souris ou aux flèches (+50 pts / orbe).</div>

        <div class="end-row" id="g3End" style="display:none;">
          <button type="button" class="btn-replay" onclick="launchGame3()">Rejouer ↻</button>
          <button type="button" class="btn-sec" onclick="launchGame1()">Jeu 1 →</button>
          <button type="button" class="btn-sec" onclick="renderMenu()">Menu</button>
        </div>
      </aside>
    </div>
  `;

  const canvas = document.getElementById("sprintCanvas");
  const canvasBox = document.querySelector(".canvas-box");
  const ctx = canvas.getContext("2d");
  const timeEl = document.getElementById("g3Time");
  const scoreEl = document.getElementById("g3Score");
  const barEl = document.getElementById("g3Bar");
  const msgEl = document.getElementById("g3Msg");
  const endEl = document.getElementById("g3End");
  const leftBtn = document.getElementById("g3Left");
  const rightBtn = document.getElementById("g3Right");

  canvas.style.cursor = "grab";

  function addPts(d) {
    roundScore = Math.max(0, roundScore + d);
    scoreEl.textContent = String(roundScore);
  }

  function resize() {
    const rect = canvasBox.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(260, Math.round(rect.width));
    const h = Math.max(240, Math.round(rect.height));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }

  let dims = resize();
  const ro = new ResizeObserver(() => { dims = resize(); });
  ro.observe(canvasBox);
  observers.push(ro);

  function updateTargetFromClientX(clientX) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0) return;
    targetX = Math.max(0.06, Math.min(0.94, (clientX - rect.left) / rect.width));
  }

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
    if (e.pointerType === "mouse" || isDragging) updateTargetFromClientX(e.clientX);
  });

  addEvt(window, "pointerup", () => {
    isDragging = false;
    canvas.style.cursor = "grab";
  });

  addEvt(leftBtn, "pointerdown", (e) => { e.preventDefault(); dir = -1; });
  addEvt(rightBtn, "pointerdown", (e) => { e.preventDefault(); dir = 1; });
  const stopDir = () => { dir = 0; };
  [leftBtn, rightBtn].forEach((b) => {
    addEvt(b, "pointerup", stopDir);
    addEvt(b, "pointercancel", stopDir);
    addEvt(b, "pointerleave", stopDir);
  });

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
      msgEl.innerHTML = `🏆 Terminé ! <strong>${roundScore} pts</strong> (Cumul : <strong>${saveData.cumul}</strong>).`;
      endEl.style.display = "flex";
    }
  }, 1000));

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const { w, h } = dims;
    const elapsed = 20 - timeLeft;

    if (dir !== 0) targetX = Math.max(0.06, Math.min(0.94, targetX + dir * 1.45 * dt));
    podX += (targetX - podX) * (1 - Math.exp(-26 * dt));

    const px = podX * w;
    const py = h - 54;
    const pr = 16;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#070d1c";
    ctx.fillRect(0, 0, w, h);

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
        ctx.arc(ox, r.y, 10, 0, Math.PI * 2);
        ctx.fill();

        if (Math.hypot(px - ox, py - r.y) <= pr + 10) {
          r.orbGot = true;
          addPts(50);
          beep("bonus");
          msgEl.textContent = "Orbe dorée (+50 pts) !";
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
    ctx.lineWidth = 2.4;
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