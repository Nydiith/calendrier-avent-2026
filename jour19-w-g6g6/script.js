const app = document.getElementById("app");
const cumulBadge = document.getElementById("cumulScoreBadge");
const sfxBtn = document.getElementById("sfxBtn");

let sfxEnabled = true;
let audioCtx = null;

// Sauvegarde du cumul de points et des records par jeu
const STORAGE_KEY = "william_pulse_arcade_v2";
let stats = loadStats();

function loadStats() {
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

function saveStats() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  updateCumulHud();
}

function updateCumulHud() {
  cumulBadge.textContent = `Cumul : ${stats.cumul} pts`;
}

function recordPoints(gameNum, roundScore) {
  if (roundScore > 0) {
    stats.cumul += roundScore;
  }
  const key = `best${gameNum}`;
  if (roundScore > stats[key]) {
    stats[key] = roundScore;
  }
  saveStats();
}

let activeTimers = [];
let activeRaf = null;
let activeListeners = [];

function registerListener(target, type, fn, opts) {
  target.addEventListener(type, fn, opts);
  activeListeners.push(() => target.removeEventListener(type, fn, opts));
}

function clearLoops() {
  activeTimers.forEach((id) => {
    clearInterval(id);
    clearTimeout(id);
  });
  activeTimers = [];
  if (activeRaf) {
    cancelAnimationFrame(activeRaf);
    activeRaf = null;
  }
  activeListeners.forEach((off) => off());
  activeListeners = [];
}

function playTone(kind = "tap") {
  if (!sfxEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;
    const notes = {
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

    notes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = kind === "bad" ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.055);
      gain.gain.setValueAtTime(0.065, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.17);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.18);
    });
  } catch (e) {}
}

function quickNavHtml(activeGame) {
  return `
    <div class="quick-nav">
      <div class="nav-pills">
        <button type="button" class="nav-pill" onclick="renderMenu()">← Menu</button>
        <button type="button" class="nav-pill ${activeGame === 1 ? "active" : ""}" onclick="startGame1()">1 • Bulles</button>
        <button type="button" class="nav-pill ${activeGame === 2 ? "active" : ""}" onclick="startGame2()">2 • Couleurs</button>
        <button type="button" class="nav-pill ${activeGame === 3 ? "active" : ""}" onclick="startGame3()">3 • Sprint</button>
      </div>
      <button type="button" class="nav-pill" onclick="startGame${activeGame}()">Rejouer ↻</button>
    </div>
  `;
}

function renderMenu() {
  clearLoops();
  updateCumulHud();

  app.innerHTML = `
    <section class="panel-card hero-card">
      <span class="kicker-tag">⚡3 défis à relever</span>
      <h1>MONTRE TON SKILL</h1>
      <p class="hero-subtitle">
        Choisis ton jeu, améliore ton record sur chaque épreuve et fais exploser ton <strong>cumul total de points</strong>.
      </p>

      <div class="cumul-banner">
        <span>🏆 Total cumulé : <strong>${stats.cumul} pts</strong></span>
        <button type="button" class="reset-mini-btn" onclick="resetCumul()">Réinitialiser</button>
      </div>

      <div class="game-cards-grid">
        <div class="game-select-card" onclick="startGame1()">
          <div>
            <div class="game-card-top">
              <div class="game-icon">🎯</div>
              <span class="game-best-tag">Record : ${stats.best1}</span>
            </div>
            <h3>1. Presque guitar hero </h3>
            <p>Utilises les flèches (← ↓ ↑ →) ou la souris pour éclater les bulles au bon moment.. Attention aux malus si tu rates !</p>
          </div>
          <span class="card-cta">Jouer ▶</span>
        </div>

        <div class="game-select-card" onclick="startGame2()">
          <div>
            <div class="game-card-top">
              <div class="game-icon">🎨</div>
              <span class="game-best-tag">Record : ${stats.best2}</span>
            </div>
            <h3>2. Pas pour les daltoniens</h3>
            <p>Observe les cases lumineuses sans texte et reproduis l'ordre exact des séquences de couleurs.</p>
          </div>
          <span class="card-cta">Jouer ▶</span>
        </div>

        <div class="game-select-card" onclick="startGame3()">
          <div>
            <div class="game-card-top">
              <div class="game-icon">🚀</div>
              <span class="game-best-tag">Record : ${stats.best3}</span>
            </div>
            <h3>3. Prends toi un mur</h3>
            <p>Ramasse le plus d'orbes dorées en évitant les obstacles.</p>
          </div>
          <span class="card-cta">Jouer ▶</span>
        </div>
      </div>
    </section>
  `;
}

window.resetCumul = function () {
  stats = { cumul: 0, best1: 0, best2: 0, best3: 0 };
  saveStats();
  renderMenu();
};

// =========================================================
// JEU 1 : PLUIE DE BULLES 4 COULEURS (FLÈCHES + MALUS)
// =========================================================
const BUBBLE_TYPES = [
  {
    id: 0,
    arrowKey: "ArrowLeft",
    arrowLabel: "←",
    points: 15,
    main: "#3b82f6",
    light: "#93c5fd",
    btnBg: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    speedMult: 0.95,
    weight: 0.34,
    sound: "c0"
  },
  {
    id: 1,
    arrowKey: "ArrowDown",
    arrowLabel: "↓",
    points: 25,
    main: "#10b981",
    light: "#6ee7b7",
    btnBg: "linear-gradient(135deg, #059669, #047857)",
    speedMult: 1.05,
    weight: 0.28,
    sound: "c1"
  },
  {
    id: 2,
    arrowKey: "ArrowUp",
    arrowLabel: "↑",
    points: 40,
    main: "#f59e0b",
    light: "#fde047",
    btnBg: "linear-gradient(135deg, #d97706, #b45309)",
    speedMult: 1.18,
    weight: 0.22,
    sound: "c2"
  },
  {
    id: 3,
    arrowKey: "ArrowRight",
    arrowLabel: "→",
    points: 60,
    main: "#f43f5e",
    light: "#fda4af",
    btnBg: "linear-gradient(135deg, #e11d48, #be123c)",
    speedMult: 1.32,
    weight: 0.16,
    sound: "c3"
  }
];

function pickWeightedBubble() {
  const r = Math.random();
  let acc = 0;
  for (const b of BUBBLE_TYPES) {
    acc += b.weight;
    if (r <= acc) return b;
  }
  return BUBBLE_TYPES[0];
}

function startGame1() {
  clearLoops();
  playTone("ok");

  const goalHits = 20;
  let hits = 0;
  let misses = 0;
  let streak = 0;
  let roundScore = 0;
  let finished = false;

  const bubbles = [];
  const ripples = [];
  const sparks = [];
  const popups = [];
  let linePulseColor = null;
  let linePulseAlpha = 0;

  app.innerHTML = `
    ${quickNavHtml(1)}
    <section class="panel-card">
      <div class="round-head">
        <h2>1 • Presque Guitar Hero</h2>
        <div class="round-stats">
          <span class="stat-tag" id="c1Hits">Validées : 0 / ${goalHits}</span>
          <span class="stat-tag" id="c1Streak">Série : ×1</span>
          <span class="stat-tag">Manche : <strong id="c1Score">0</strong> pts</span>
        </div>
      </div>

      <div class="meter-bar"><div class="meter-fill" id="c1Bar"></div></div>

      <div class="rhythm-canvas-wrap">
        <canvas id="rhythmCanvas" width="800" height="350"></canvas>
      </div>

      <div class="color-triggers-4">
        ${BUBBLE_TYPES.map((b) => `
          <button
            type="button"
            class="orb-btn"
            id="orbBtn-${b.id}"
            style="background:${b.btnBg};"
          >
            <span class="key-cap">${b.arrowLabel}</span>
            <span class="pts-cap">+${b.points} pts</span>
          </button>
        `).join("")}
      </div>

      <div class="status-banner" id="c1Banner">
        Appuie sur le bouton couleur (ou flèches <strong>← ↓ ↑ →</strong>) quand une bulle passe sur la ligne. Chaque raté ou bulle manquée retire <strong>15 pts</strong> !
      </div>

      <div class="end-actions" id="c1EndActions" style="display:none;">
        <button type="button" class="btn-play" onclick="startGame1()">Rejouer cette manche ↻</button>
        <button type="button" class="btn-ghost" onclick="startGame2()">Jeu suivant →</button>
        <button type="button" class="btn-ghost" onclick="renderMenu()">Retour au menu</button>
      </div>
    </section>
  `;

  const canvas = document.getElementById("rhythmCanvas");
  const ctx = canvas.getContext("2d");
  const hitsEl = document.getElementById("c1Hits");
  const streakEl = document.getElementById("c1Streak");
  const scoreEl = document.getElementById("c1Score");
  const barEl = document.getElementById("c1Bar");
  const banner = document.getElementById("c1Banner");
  const endActions = document.getElementById("c1EndActions");

  function syncScore(delta) {
    roundScore = Math.max(0, roundScore + delta);
    scoreEl.textContent = String(roundScore);
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(300, Math.round(rect.width));
    const h = 350;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }

  let dims = resizeCanvas();
  registerListener(window, "resize", () => {
    dims = resizeCanvas();
  });

  function spawnBurst(x, y, hex) {
    ripples.push({ x, y, r: 16, alpha: 0.95, color: hex });
    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.25;
      const spd = 80 + Math.random() * 165;
      sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        life: 0.45 + Math.random() * 0.25,
        color: hex
      });
    }
  }

  function spawnBubble() {
    if (finished) return;
    const type = pickWeightedBubble();
    const xPct = 0.12 + Math.random() * 0.76;
    const baseSpeed = 165 + Math.min(95, hits * 4.5);
    bubbles.push({
      type,
      xPct,
      y: -30,
      speed: baseSpeed * type.speedMult,
      wobblePhase: Math.random() * Math.PI * 2,
      missed: false
    });
  }

  function applyMalus(x, y, label) {
    misses++;
    streak = 0;
    syncScore(-15);
    playTone("bad");
    linePulseColor = "#ef4444";
    linePulseAlpha = 0.85;
    streakEl.textContent = "Série : ×1";
    popups.push({
      text: `${label} (-15)`,
      color: "#fb7185",
      x,
      y,
      alpha: 1
    });
  }

  function finishGame1() {
    if (finished) return;
    finished = true;
    clearLoops();
    syncScore(100);
    recordPoints(1, roundScore);
    playTone("win");
    banner.innerHTML = `🏆 Manche terminée ! Score de la partie : <strong>${roundScore} pts</strong> (ajouté à ton cumul : <strong>${stats.cumul} pts</strong>).`;
    endActions.style.display = "flex";
  }

  function triggerColor(typeId) {
    if (finished) return;
    const spec = BUBBLE_TYPES[typeId];
    const btn = document.getElementById(`orbBtn-${typeId}`);
    if (btn) {
      btn.classList.add("hit-anim");
      activeTimers.push(setTimeout(() => btn.classList.remove("hit-anim"), 110));
    }

    const { w, h } = dims;
    const hitY = h - 56;
    const hitWindow = 48;

    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < bubbles.length; i++) {
      if (bubbles[i].type.id !== typeId) continue;
      const d = Math.abs(bubbles[i].y - hitY);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }

    if (bestIdx !== -1 && bestDist <= hitWindow) {
      const target = bubbles[bestIdx];
      const bx = target.xPct * w;
      bubbles.splice(bestIdx, 1);

      linePulseColor = spec.main;
      linePulseAlpha = 0.75;

      hits++;
      streak++;
      const mult = streak >= 10 ? 4 : streak >= 6 ? 3 : streak >= 3 ? 2 : 1;
      const earned = spec.points * mult;
      syncScore(earned);
      playTone(spec.sound);
      spawnBurst(bx, hitY, spec.main);

      popups.push({
        text: bestDist <= 18 ? `PARFAIT +${earned}` : `+${earned}`,
        color: spec.light,
        x: bx,
        y: hitY - 32,
        alpha: 1
      });

      hitsEl.textContent = `Validées : ${hits} / ${goalHits}`;
      streakEl.textContent = `Série : ×${mult}`;
      barEl.style.width = `${Math.min(100, (hits / goalHits) * 100)}%`;
      banner.textContent = `Prise réussie (+${earned} pts) • ${hits}/${goalHits} bulles validées.`;

      if (hits >= goalHits) {
        finishGame1();
      }
    } else {
      applyMalus(w * 0.5, hitY - 34, "OUPS");
      banner.textContent = "Malus -15 pts : appuie uniquement quand une bulle de cette couleur traverse la ligne !";
    }
  }

  BUBBLE_TYPES.forEach((b) => {
    const btn = document.getElementById(`orbBtn-${b.id}`);
    registerListener(btn, "pointerdown", (e) => {
      e.preventDefault();
      triggerColor(b.id);
    });
  });

  registerListener(window, "keydown", (e) => {
    if (e.repeat) return;
    const found = BUBBLE_TYPES.find((b) => b.arrowKey === e.key);
    if (found) {
      e.preventDefault();
      triggerColor(found.id);
    }
  });

  spawnBubble();
  activeTimers.push(setInterval(spawnBubble, 740));

  let last = performance.now();
  function renderCanvas(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const { w, h } = dims;
    const hitY = h - 56;

    ctx.clearRect(0, 0, w, h);

    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, "#070c1a");
    bgGrad.addColorStop(1, "#101b36");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const scrollY = (now * 0.08) % 42;
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 1;
    for (let y = scrollY; y < h; y += 42) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Grande ligne de frappe
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
    ctx.fillRect(16, hitY - 24, w - 32, 48);

    ctx.strokeStyle = linePulseAlpha > 0 && linePulseColor ? linePulseColor : "rgba(250, 204, 21, 0.72)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(16, hitY);
    ctx.lineTo(w - 16, hitY);
    ctx.stroke();

    if (linePulseAlpha > 0 && linePulseColor) {
      ctx.globalAlpha = linePulseAlpha * 0.25;
      ctx.fillStyle = linePulseColor;
      ctx.fillRect(16, hitY - 24, w - 32, 48);
      linePulseAlpha = Math.max(0, linePulseAlpha - dt * 4);
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.y += b.speed * dt;
      const bx = b.xPct * w + Math.sin(b.y * 0.02 + b.wobblePhase) * 6;
      const radius = b.type.id === 3 ? 22 : 25;

      const tail = ctx.createLinearGradient(bx, b.y - 44, bx, b.y);
      tail.addColorStop(0, "rgba(255,255,255,0)");
      tail.addColorStop(1, b.type.main + "66");
      ctx.fillStyle = tail;
      ctx.beginPath();
      ctx.roundRect(bx - radius * 0.55, b.y - 44, radius * 1.1, 44, 12);
      ctx.fill();

      ctx.save();
      ctx.shadowColor = b.type.main;
      ctx.shadowBlur = 18;
      const grad = ctx.createRadialGradient(bx - 7, b.y - 7, 3, bx, b.y, radius);
      grad.addColorStop(0, b.type.light);
      grad.addColorStop(1, b.type.main);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bx, b.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(bx, b.y, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#060913";
      ctx.font = "700 15px 'Chakra Petch', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.type.arrowLabel, bx, b.y + 1);

      // Malus si la bulle dépasse la ligne sans être attrapée
      if (b.y > hitY + 50 && !b.missed) {
        b.missed = true;
        applyMalus(bx, hitY - 12, "MANQUÉE");
        banner.textContent = "Bulle manquée (-15 pts) ! Rattrape-les sur la ligne.";
      }

      if (b.y > h + 40) {
        bubbles.splice(i, 1);
      }
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 170 * dt;
      rp.alpha -= 2.4 * dt;
      if (rp.alpha <= 0) {
        ripples.splice(i, 1);
        continue;
      }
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
      sp.vy += 290 * dt;
      sp.life -= dt;
      if (sp.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.fillStyle = sp.color;
      ctx.globalAlpha = Math.max(0, sp.life * 1.6);
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.y -= 32 * dt;
      p.alpha -= 1.8 * dt;
      if (p.alpha <= 0) {
        popups.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.font = "700 14px 'Chakra Petch', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.text, p.x, Math.max(22, p.y));
      ctx.globalAlpha = 1;
    }

    if (!finished) {
      activeRaf = requestAnimationFrame(renderCanvas);
    }
  }
  activeRaf = requestAnimationFrame(renderCanvas);
}

// =========================================================
// JEU 2 : CASES COULEUR PURE (INDÉPENDANT)
// =========================================================
const PURE_COLORS = [
  { id: 0, fill: "linear-gradient(135deg, #2563eb, #38bdf8)", sound: "c0" },
  { id: 1, fill: "linear-gradient(135deg, #10b981, #a3e635)", sound: "c1" },
  { id: 2, fill: "linear-gradient(135deg, #f59e0b, #fde047)", sound: "c2" },
  { id: 3, fill: "linear-gradient(135deg, #f43f5e, #c084fc)", sound: "c3" }
];

function startGame2() {
  clearLoops();
  playTone("ok");

  let round = 1;
  const totalRounds = 2;
  const seqLen = 6;
  let sequence = Array.from({ length: seqLen }, () => Math.floor(Math.random() * 4));
  let stepIndex = 0;
  let locked = true;
  let roundScore = 0;

  app.innerHTML = `
    ${quickNavHtml(2)}
    <section class="panel-card">
      <div class="round-head">
        <h2>2 • Pas pour les daltoniens</h2>
        <div class="round-stats">
          <span class="stat-tag" id="c2Round">Manche : 1 / ${totalRounds}</span>
          <span class="stat-tag" id="c2Progress">Suite : 0 / ${seqLen}</span>
          <span class="stat-tag">Manche : <strong id="c2Score">0</strong> pts</span>
        </div>
      </div>

      <div class="meter-bar"><div class="meter-fill" id="c2Bar" style="width:10%;"></div></div>

      <div class="color-swatch-grid">
        ${PURE_COLORS.map((c) => `
          <button
            type="button"
            class="swatch-tile"
            id="swatch-${c.id}"
            aria-label="Couleur ${c.id + 1}"
            style="background:${c.fill};"
            onclick="pressSwatch(${c.id})"
          ></button>
        `).join("")}
      </div>

      <div class="status-banner" id="c2Banner">
        Regarde bien l'ordre des couleurs qui s'illuminent...
      </div>

      <div class="end-actions" id="c2EndActions" style="display:none;">
        <button type="button" class="btn-play" onclick="startGame2()">Rejouer cette manche ↻</button>
        <button type="button" class="btn-ghost" onclick="startGame3()">Jeu suivant →</button>
        <button type="button" class="btn-ghost" onclick="renderMenu()">Retour au menu</button>
      </div>
    </section>
  `;

  const banner = document.getElementById("c2Banner");
  const progEl = document.getElementById("c2Progress");
  const roundEl = document.getElementById("c2Round");
  const scoreEl = document.getElementById("c2Score");
  const bar = document.getElementById("c2Bar");
  const endActions = document.getElementById("c2EndActions");

  function syncScore(delta) {
    roundScore = Math.max(0, roundScore + delta);
    scoreEl.textContent = String(roundScore);
  }

  function flashSwatch(id, dur = 280) {
    const el = document.getElementById(`swatch-${id}`);
    if (!el) return;
    el.classList.add("active-flash");
    playTone(PURE_COLORS[id].sound);
    activeTimers.push(setTimeout(() => el.classList.remove("active-flash"), dur));
  }

  function playSequence() {
    locked = true;
    stepIndex = 0;
    roundEl.textContent = `Manche : ${round} / ${totalRounds}`;
    progEl.textContent = `Suite : 0 / ${seqLen}`;
    banner.textContent = `Manche ${round}/${totalRounds} : mémorise ces ${seqLen} couleurs...`;

    sequence.forEach((padId, idx) => {
      activeTimers.push(setTimeout(() => flashSwatch(padId, 270), 450 + idx * 440));
    });

    activeTimers.push(setTimeout(() => {
      locked = false;
      banner.textContent = "Rejoue l'ordre des couleurs en cliquant sur les cases.";
    }, 450 + sequence.length * 440));
  }

  window.pressSwatch = function (id) {
    if (locked) return;
    flashSwatch(id, 180);

    if (sequence[stepIndex] === id) {
      stepIndex++;
      syncScore(15);
      progEl.textContent = `Suite : ${stepIndex} / ${seqLen}`;

      if (stepIndex >= sequence.length) {
        locked = true;
        syncScore(60);
        playTone("ok");

        if (round < totalRounds) {
          round++;
          bar.style.width = "50%";
          sequence = Array.from({ length: seqLen }, () => Math.floor(Math.random() * 4));
          banner.textContent = "Première suite validée, coup de chance ! Préparation de la seconde...";
          activeTimers.push(setTimeout(playSequence, 850));
        } else {
          bar.style.width = "100%";
          syncScore(80);
          recordPoints(2, roundScore);
          playTone("win");
          banner.innerHTML = `🏆 Ca va tu gères! Score de la partie : <strong>${roundScore} pts</strong> (cumul : <strong>${stats.cumul} pts</strong>).`;
          endActions.style.display = "flex";
        }
      }
    } else {
      locked = true;
      syncScore(-20);
      playTone("bad");
      banner.textContent = "Lave toi les yeux! (-20 pts) ! Nouvelle lecture...";
      activeTimers.push(setTimeout(playSequence, 850));
    }
  };

  playSequence();
}

// =========================================================
// JEU 3 : SPRINT ESQUIVE (INDÉPENDANT)
// =========================================================
function startGame3() {
  clearLoops();
  playTone("ok");

  let podX = 0.5;
  let moveDir = 0;
  let timeLeft = 20;
  let roundScore = 0;
  let finished = false;
  const rows = [];
  const trail = [];

  app.innerHTML = `
    ${quickNavHtml(3)}
    <section class="panel-card">
      <div class="round-head">
        <h2>3 • Prends toi un mur</h2>
        <div class="round-stats">
          <span class="stat-tag" id="c3Time">Temps : ${timeLeft}s</span>
          <span class="stat-tag">Manche : <strong id="c3Score">0</strong> pts</span>
        </div>
      </div>

      <div class="meter-bar"><div class="meter-fill" id="c3Bar" style="width:0%;"></div></div>

      <div class="rhythm-canvas-wrap">
        <canvas id="sprintCanvas" width="800" height="350"></canvas>
      </div>

      <div class="sprint-controls">
        <button type="button" class="steer-btn" id="leftBtn">◀ Gauche</button>
        <button type="button" class="steer-btn" id="rightBtn">Droite ▶</button>
      </div>

      <div class="status-banner" id="c3Banner">
        Passe dans les brèches avec <strong>← →</strong> ou les boutons et attrape les orbes dorées (+50 pts) !
      </div>

      <div class="end-actions" id="c3EndActions" style="display:none;">
        <button type="button" class="btn-play" onclick="startGame3()">Rejouer cette manche ↻</button>
        <button type="button" class="btn-ghost" onclick="startGame1()">Revenir au Jeu 1</button>
        <button type="button" class="btn-ghost" onclick="renderMenu()">Retour au menu</button>
      </div>
    </section>
  `;

  const canvas = document.getElementById("sprintCanvas");
  const ctx = canvas.getContext("2d");
  const timeEl = document.getElementById("c3Time");
  const scoreEl = document.getElementById("c3Score");
  const bar = document.getElementById("c3Bar");
  const banner = document.getElementById("c3Banner");
  const endActions = document.getElementById("c3EndActions");

  function syncScore(delta) {
    roundScore = Math.max(0, roundScore + delta);
    scoreEl.textContent = String(roundScore);
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(300, Math.round(rect.width));
    const h = 350;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }

  let dims = resizeCanvas();
  registerListener(window, "resize", () => {
    dims = resizeCanvas();
  });

  function bindHold(btn, dir) {
    registerListener(btn, "pointerdown", (e) => {
      e.preventDefault();
      moveDir = dir;
    });
    registerListener(window, "pointerup", () => {
      if (moveDir === dir) moveDir = 0;
    });
  }
  bindHold(document.getElementById("leftBtn"), -1);
  bindHold(document.getElementById("rightBtn"), 1);

  registerListener(window, "keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      moveDir = -1;
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      moveDir = 1;
    }
  });
  registerListener(window, "keyup", (e) => {
    if ((e.key === "ArrowLeft" && moveDir === -1) || (e.key === "ArrowRight" && moveDir === 1)) {
      moveDir = 0;
    }
  });

  function spawnBarrierRow() {
    if (finished) return;
    const elapsed = 20 - timeLeft;
    const gapWidth = Math.max(0.21, 0.28 - elapsed * 0.0035);
    const gapCenter = 0.16 + Math.random() * 0.68;
    const hasBonus = Math.random() < 0.65;
    rows.push({
      y: -24,
      gapCenter,
      gapWidth,
      passed: false,
      bonusX: hasBonus ? gapCenter + (Math.random() - 0.5) * (gapWidth * 0.45) : null,
      bonusTaken: false
    });
  }

  spawnBarrierRow();
  activeTimers.push(setInterval(spawnBarrierRow, 780));
  activeTimers.push(setInterval(() => {
    timeLeft--;
    timeEl.textContent = `Temps : ${Math.max(0, timeLeft)}s`;
    bar.style.width = `${Math.min(100, ((20 - timeLeft) / 20) * 100)}%`;
    if (timeLeft <= 0) {
      finishGame3();
    }
  }, 1000));

  function finishGame3() {
    if (finished) return;
    finished = true;
    clearLoops();
    syncScore(120);
    recordPoints(3, roundScore);
    playTone("win");
    banner.innerHTML = `🏆 Sprint terminé ! Score de la partie : <strong>${roundScore} pts</strong> (cumul : <strong>${stats.cumul} pts</strong>).`;
    endActions.style.display = "flex";
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const { w, h } = dims;
    const elapsed = 20 - timeLeft;

    if (moveDir !== 0) {
      podX = Math.max(0.07, Math.min(0.93, podX + moveDir * 1.15 * dt));
    }

    const px = podX * w;
    const py = h - 46;
    const podRadius = 18;

    trail.push({ x: px, y: py });
    if (trail.length > 14) trail.shift();

    ctx.clearRect(0, 0, w, h);

    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, "#060a17");
    bgGrad.addColorStop(1, "#0f1c38");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const speedLinesY = (now * (0.26 + elapsed * 0.01)) % 60;
    ctx.strokeStyle = "rgba(6, 182, 212, 0.14)";
    ctx.lineWidth = 1.5;
    for (let x = w * 0.15; x < w; x += w * 0.175) {
      for (let y = speedLinesY - 60; y < h; y += 60) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 24);
        ctx.stroke();
      }
    }

    const fallSpeed = 260 + elapsed * 8;
    for (let i = rows.length - 1; i >= 0; i--) {
      const r = rows[i];
      r.y += fallSpeed * dt;

      const gapLeft = (r.gapCenter - r.gapWidth * 0.5) * w;
      const gapRight = (r.gapCenter + r.gapWidth * 0.5) * w;
      const barH = 18;

      ctx.save();
      ctx.shadowColor = "#f43f5e";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#e11d48";
      if (gapLeft > 4) {
        ctx.beginPath();
        ctx.roundRect(4, r.y - barH * 0.5, gapLeft - 4, barH, 9);
        ctx.fill();
      }
      if (w - gapRight > 4) {
        ctx.beginPath();
        ctx.roundRect(gapRight, r.y - barH * 0.5, w - gapRight - 4, barH, 9);
        ctx.fill();
      }
      ctx.restore();

      if (r.bonusX !== null && !r.bonusTaken) {
        const bx = r.bonusX * w;
        ctx.save();
        ctx.shadowColor = "#facc15";
        ctx.shadowBlur = 16;
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(bx, r.y, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (Math.hypot(px - bx, py - r.y) <= podRadius + 12) {
          r.bonusTaken = true;
          syncScore(50);
          playTone("bonus");
          banner.textContent = "Orbe dorée attrapée (+50 pts) !";
        }
      }

      const inY = Math.abs(r.y - py) <= barH * 0.5 + podRadius - 3;
      const hitsLeft = px - podRadius + 4 < gapLeft;
      const hitsRight = px + podRadius - 4 > gapRight;

      if (inY && (hitsLeft || hitsRight)) {
        syncScore(-30);
        playTone("bad");
        banner.textContent = "ET BIM! (-30 pts) !";
        rows.splice(i, 1);
        continue;
      }

      if (!r.passed && r.y > py + podRadius) {
        r.passed = true;
        syncScore(25);
        playTone("tap");
      }

      if (r.y > h + 30) {
        rows.splice(i, 1);
      }
    }

    trail.forEach((t, idx) => {
      const ratio = (idx + 1) / trail.length;
      ctx.fillStyle = `rgba(6, 182, 212, ${ratio * 0.28})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y + (trail.length - idx) * 2.2, podRadius * ratio * 0.85, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.save();
    ctx.shadowColor = "#a3e635";
    ctx.shadowBlur = 20;
    const podGrad = ctx.createLinearGradient(px - podRadius, py - podRadius, px + podRadius, py + podRadius);
    podGrad.addColorStop(0, "#a3e635");
    podGrad.addColorStop(1, "#06b6d4");
    ctx.fillStyle = podGrad;
    ctx.beginPath();
    ctx.arc(px, py, podRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(px, py, podRadius, 0, Math.PI * 2);
    ctx.stroke();

    if (!finished) {
      activeRaf = requestAnimationFrame(loop);
    }
  }
  activeRaf = requestAnimationFrame(loop);
}

registerListener(sfxBtn, "click", () => {
  sfxEnabled = !sfxEnabled;
  sfxBtn.textContent = sfxEnabled ? "Son : ON" : "Son : OFF";
  if (sfxEnabled) playTone("tap");
});

registerListener(document.getElementById("homeBtn"), "click", renderMenu);
registerListener(document.getElementById("menuTopBtn"), "click", renderMenu);

renderMenu();