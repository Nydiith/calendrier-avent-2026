// === MESSAGE FINAL QUAND LES 8 ÉPREUVES SONT VALIDÉES ===
const CALENDAR_FINAL_REWARD =
  "BRAVO Wiwi ! Tu as réussi tous les défis ! En espérant que ca ne t'a pas pris 2 secondes ! 🎁✨";

const screen = document.getElementById("game-screen");

// =========================================================
// 1. SYNTHÉTISEUR AUDIO D'AMBIANCE (SFX Sans Fichiers)
// =========================================================
let sfxEnabled = true;
let audioCtx = null;

function playSfx(type = "click") {
  if (!sfxEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;

    const presets = {
      click: { freqs: [520, 780], dur: 0.14, wave: "sine" },
      portal: { freqs: [330, 440, 660, 880], dur: 0.45, wave: "triangle" },
      hit: { freqs: [160, 95], dur: 0.22, wave: "sawtooth" },
      slash: { freqs: [880, 420, 190], dur: 0.25, wave: "sawtooth" },
      heal: { freqs: [440, 554, 659], dur: 0.35, wave: "sine" },
      win: { freqs: [523, 659, 783, 1046], dur: 0.55, wave: "triangle" }
    };

    const p = presets[type] || presets.click;
    p.freqs.forEach((f, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = p.wave;
      osc.frequency.setValueAtTime(f, now + i * 0.05);
      gain.gain.setValueAtTime(0.08, now + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + p.dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + p.dur + 0.02);
    });
  } catch (e) {}
}

document.getElementById("soundToggle").addEventListener("click", (e) => {
  sfxEnabled = !sfxEnabled;
  e.target.textContent = sfxEnabled ? "🔊 SFX ON" : "🔇 SFX OFF";
  if (sfxEnabled) playSfx("click");
});

// =========================================================
// 2. FOND ANIMÉ DYNAMIQUE PAR UNIVERS MANGA
// =========================================================
const canvas = document.getElementById("dimensionCanvas");
const ctx = canvas.getContext("2d");
let activeParticleTheme = "hub";
let bgParticles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

for (let i = 0; i < 65; i++) {
  bgParticles.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: Math.random() * 3 + 1,
    vx: (Math.random() - 0.5) * 0.6,
    vy: (Math.random() - 0.5) * 0.6,
    alpha: Math.random() * 0.7 + 0.2
  });
}

function renderParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  bgParticles.forEach((p) => {
    if (activeParticleTheme === "fma") {
      p.y -= 0.7;
      p.x += Math.sin(p.y * 0.02) * 0.4;
      ctx.fillStyle = `rgba(246, 180, 90, ${p.alpha})`;
    } else if (activeParticleTheme === "hxh") {
      p.y -= 0.45;
      p.x += Math.cos(p.y * 0.015) * 0.35;
      ctx.fillStyle = `rgba(105, 217, 176, ${p.alpha})`;
    } else if (activeParticleTheme === "mha") {
      p.x += 1.1;
      p.y -= 0.4;
      ctx.fillStyle = `rgba(103, 201, 242, ${p.alpha})`;
    } else if (activeParticleTheme === "sdk") {
      p.y += 0.65;
      p.x += Math.sin(p.y * 0.025) * 0.8;
      ctx.fillStyle = `rgba(236, 119, 127, ${p.alpha})`;
    } else {
      p.y -= 0.2;
      ctx.fillStyle = `rgba(180, 195, 255, ${p.alpha * 0.6})`;
    }

    if (p.y < -10) p.y = canvas.height + 10;
    if (p.y > canvas.height + 10) p.y = -10;
    if (p.x < -10) p.x = canvas.width + 10;
    if (p.x > canvas.width + 10) p.x = -10;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });
  requestAnimationFrame(renderParticles);
}
renderParticles();

// =========================================================
// 3. DONNÉES DES 4 UNIVERS
// =========================================================
const worlds = [
  {
    id: "fma",
    name: "FULLMETAL ALCHEMIST",
    short: "FMA",
    symbol: "⚗",
    subtitle: "La science de l'échange équivalent",
    description: "Les secrets de l'alchimie et les mécanismes d'Amestris.",
    color: "#e6a45e",
    glow: "#b85b3b",
    bg: "#3b2027",
    games: [
      { id: "circle", name: "Le cercle de transmutation", desc: "Déchiffre le parchemin et relie les symboles alchimiques." },
      { id: "automail", name: "L'atelier de Winry", desc: "Réassemble l'automail d'Edward selon les notes de montage." }
    ]
  },
  {
    id: "hxh",
    name: "HUNTER × HUNTER",
    short: "HxH",
    symbol: "♠",
    subtitle: "L'aventure commence ici",
    description: "Greed Island, le Nen et un adversaire imprévisible.",
    color: "#69d9b0",
    glow: "#247b83",
    bg: "#123b3a",
    games: [
      { id: "cards", name: "Greed Island", desc: "Affronte Genthru dans un duel de cartes de sorts." },
      { id: "hisoka", name: "Face à Hisoka", desc: "Lis les intentions d'Hisoka et contre son Nen avec tactique." }
    ]
  },
  {
    id: "mha",
    name: "MY HERO ACADEMIA",
    short: "MHA",
    symbol: "✦",
    subtitle: "Plus Ultra !",
    description: "L'entraînement des héros et une épreuve de précision.",
    color: "#67c9f2",
    glow: "#276eaf",
    bg: "#142d51",
    games: [
      { id: "shoto", name: "Entraînement de Shoto", desc: "Élimine les robots mobiles avec Glace et Feu." },
      { id: "puzzle", name: "Le puzzle d'All Might", desc: "Reconstitue l'image du héros numéro un." }
    ]
  },
  {
    id: "sdk",
    name: "SAMURAI DEEPER KYO",
    short: "SDK",
    symbol: "⚔",
    subtitle: "La voie du sabre",
    description: "La forge de Muramasa et les duels des guerriers légendaires.",
    color: "#ec777f",
    glow: "#8d263c",
    bg: "#381b2b",
    games: [
      { id: "forge", name: "La forge de Muramasa", desc: "Chauffe, martèle, trempe et assemble le katana démon." },
      { id: "samurai", name: "Le duel des samouraïs", desc: "Anticipe les postures de ton rival et gère ton Ki." }
    ]
  }
];

const saved = JSON.parse(localStorage.getItem("mangaDimensionSave") || "{}");
let completed = saved.completed || [];
let currentWorld = null;
let currentGame = null;
let gameState = {};
let targetTimer = null;
let targetInterval = null;
let shotoAnimFrame = null;
let forgeAnimFrame = null;

function setTheme(themeId, color = "#ff2e55", glow = "rgba(255, 46, 85, 0.16)", label = "PORTAIL CENTRAL") {
  activeParticleTheme = themeId;
  document.body.setAttribute("data-theme", themeId);
  document.documentElement.style.setProperty("--accent", color);
  document.documentElement.style.setProperty("--accent2", color);
  document.documentElement.style.setProperty("--theme-glow", glow);
  document.getElementById("zoneIndicator").textContent = label;
}

function save() {
  localStorage.setItem("mangaDimensionSave", JSON.stringify({ completed }));
  document.getElementById("saveStatus").textContent = "PROGRESSION SAUVEGARDÉE";
}

function gameKey(worldId, gameId) { return `${worldId}-${gameId}`; }
function isDone(worldId, gameId) { return completed.includes(gameKey(worldId, gameId)); }
function worldUnlocked(index) {
  return index === 0 || worlds.slice(0, index).every(w => w.games.every(g => isDone(w.id, g.id)));
}
function totalDone() { return completed.length; }

function stopTimers() {
  if (targetTimer) clearTimeout(targetTimer);
  if (targetInterval) clearInterval(targetInterval);
  if (shotoAnimFrame) {
    cancelAnimationFrame(shotoAnimFrame);
    shotoAnimFrame = null;
  }
  if (forgeAnimFrame) {
    cancelAnimationFrame(forgeAnimFrame);
    forgeAnimFrame = null;
  }
  targetTimer = null;
  targetInterval = null;
}

function renderHome() {
  stopTimers();
  currentWorld = null;
  currentGame = null;
  setTheme("hub", "#8b7cff", "rgba(139, 124, 255, 0.25)", "PORTAIL CENTRAL");

  const percentage = Math.round(totalDone() / 8 * 100);

  screen.innerHTML = `
    <section class="hero">
      <div class="portal-orbit"><div class="portal-core">M</div></div>
      <div class="eyebrow">A NEW ADVENTURE IS WAITING</div>
      <h1>MANGA DIMENSION</h1>
      <p class="hero-subtitle">Quatre univers. Huit épreuves. Traverse chaque portail pour débloquer la récompense finale.</p>
      <div class="progress-wrap">
        <strong>${totalDone()} / 8 défis accomplis</strong>
        <div class="progress-track"><div class="progress-fill" style="width:${percentage}%"></div></div>
      </div>
    </section>
    <section class="world-grid">
      ${worlds.map((w, i) => {
        const done = w.games.filter(g => isDone(w.id, g.id)).length;
        const unlocked = worldUnlocked(i);
        return `
          <button class="world-card" data-world="${w.id}" ${unlocked ? "" : "disabled"}
            style="--world-color:${w.color};--world-glow:${w.glow};--world-bg:${w.bg};--world-line:${w.color}66;--world-shadow:${w.glow}55"
            onclick="openWorld('${w.id}')">
            <span class="lock">${unlocked ? "◈" : "🔒"}</span>
            <div class="world-symbol">${w.symbol}</div>
            <h2>${w.name}</h2>
            <p>${w.description}</p>
            <div class="world-progress">${done}/2 ÉPREUVES TERMINÉES</div>
          </button>
        `;
      }).join("")}
    </section>
    ${totalDone() === 8 ? `
      <div class="game-panel success-screen" style="margin-top:24px;">
        <div class="success-icon">✦</div>
        <h2>DIMENSION MASTER</h2>
        <p>Tu as traversé les quatre univers et relevé les huit défis !</p>
        <div class="calendar-secret-box">${CALENDAR_FINAL_REWARD}</div>
      </div>` : ""}
    <div class="button-row" style="justify-content:center">
      <button class="secondary" onclick="resetProgress()">Réinitialiser la progression</button>
    </div>
  `;
}

function openWorld(id) {
  stopTimers();
  const index = worlds.findIndex(w => w.id === id);
  if (!worldUnlocked(index)) return;
  playSfx("portal");
  currentWorld = worlds[index];
  renderWorld();
}

function renderWorld() {
  stopTimers();
  const w = currentWorld;
  setTheme(w.id, w.color, `${w.glow}66`, `${w.short} • ZONE ACTIVE`);

  screen.innerHTML = `
    <section class="world-heading" style="--world-color:${w.color};--world-glow:${w.glow};--world-bg:${w.bg};--world-line:${w.color}66">
      <div class="eyebrow">${w.short} / DIMENSIONAL ZONE</div>
      <h1>${w.name}</h1>
      <h3>${w.subtitle}</h3>
      <p>${w.description}</p>
      <div class="button-row">
        <button class="secondary" onclick="renderHome()">← Retour aux portails</button>
      </div>
    </section>
    <section class="challenge-grid">
      ${w.games.map((g, i) => {
        const done = isDone(w.id, g.id);
        return `
          <article class="challenge-card ${done ? "done" : ""}">
            <div class="challenge-number">ÉPREUVE 0${i + 1} ${done ? "• TERMINÉE ✓" : ""}</div>
            <h2>${g.name}</h2>
            <p>${g.desc}</p>
            <button class="${done ? "secondary" : "primary"}" onclick="startGame('${g.id}')">
              ${done ? "Rejouer" : "Commencer"}
            </button>
          </article>
        `;
      }).join("")}
    </section>
  `;
}

function gameHeader(title, description) {
  return `
    <div class="game-top">
      <div>
        <div class="eyebrow">${currentWorld.short} / CHALLENGE</div>
        <h2>${title}</h2>
      </div>
      <button class="secondary" onclick="renderWorld()">Quitter</button>
    </div>
    <p class="game-intro">${description}</p>
  `;
}

function startGame(id) {
  stopTimers();
  playSfx("click");
  currentGame = id;
  gameState = {};

  const renderers = {
    circle: renderCircle,
    automail: renderAutomail,
    cards: renderCards,
    hisoka: renderHisoka,
    shoto: renderShoto,
    puzzle: renderPuzzle,
    forge: renderForge,
    samurai: renderSamurai
  };
  renderers[id]();
}

function finishGame(message = "Épreuve accomplie !") {
  stopTimers();
  playSfx("win");
  const key = gameKey(currentWorld.id, currentGame);
  if (!completed.includes(key)) completed.push(key);
  save();

  screen.innerHTML = `
    <div class="game-panel success-screen">
      <div class="success-icon">✦</div>
      <div class="eyebrow">MISSION ACCOMPLISHED</div>
      <h2>${message}</h2>
      <p>Une nouvelle étape de ton aventure vient d'être validée.</p>
      <div class="button-row" style="justify-content:center">
        <button class="primary" onclick="renderWorld()">Continuer</button>
        <button class="secondary" onclick="renderHome()">Retour aux portails</button>
      </div>
    </div>
  `;
}

/* -------------------------------------------------------
   FMA : CERCLE DE TRANSMUTATION
------------------------------------------------------- */
function renderCircle() {
  const nodes = [
    { id: 0, symbol: "☀️", x: 50, y: 10 },
    { id: 1, symbol: "🔥", x: 85, y: 30 },
    { id: 2, symbol: "🌪️", x: 85, y: 70 },
    { id: 3, symbol: "🌙", x: 50, y: 90 },
    { id: 4, symbol: "💧", x: 15, y: 70 },
    { id: 5, symbol: "🌍", x: 15, y: 30 }
  ];

  const targetLinks = [
    { a: 0, b: 2 },
    { a: 2, b: 4 },
    { a: 4, b: 0 },
    { a: 1, b: 3 },
    { a: 3, b: 5 },
    { a: 5, b: 1 }
  ];

  gameState = {
    nodes,
    targetLinks,
    completedLinks: [],
    activeNode: null
  };

  screen.innerHTML = `
    <section class="game-panel">
      ${gameHeader("Le cercle de transmutation", "Déchiffre le parchemin d'Amestris et relie les 6 symboles pour former les deux trinités alchimiques.")}
      
      <div class="stat-row" style="flex-direction:column;">
        <div class="stat" style="line-height:1.55; border-left: 3px solid #e6a45e;">
          📜 <em>« L'échange équivalent exige deux trinités entrelacées sans jamais croiser le cœur du cercle :<br>
          Ce qui dissipe la nuit engendre le souffle invisible ; ce dernier soulève les flots qui réfléchissent l'astre du jour.<br>
          Ce qui consume la matière éclaire l'astre d'argent ; sa lueur veille sur l'argile d'où naît l'étincelle. »</em>
        </div>
        <div class="stat">Connexions scellées : <strong id="circleCount">0 / 6</strong></div>
      </div>

      <div class="node-board" id="nodeBoard" onpointermove="updateTempLine(event)" onpointerup="cancelTempLine()">
        <svg viewBox="0 0 100 100" id="circleLines">
          <circle cx="50" cy="50" r="42" fill="none" stroke="#e6b66d" stroke-width="0.6" opacity="0.5"/>
          <circle cx="50" cy="50" r="38" fill="none" stroke="#e6b66d" stroke-width="0.4" stroke-dasharray="2 2" opacity="0.5"/>
          <text x="50" y="52" fill="#f4c77d" font-size="4.5" text-anchor="middle" opacity="0.7">錬金術</text>
          <line id="tempAlchemyLine" x1="0" y1="0" x2="0" y2="0" stroke="#55f0a4" stroke-width="1.2" stroke-dasharray="2 1" visibility="hidden"/>
        </svg>

        ${nodes.map(n => `
          <button class="node" data-node="${n.id}"
                  style="left:${n.x}%; top:${n.y}%; width:46px; height:46px; font-size:20px;"
                  onpointerdown="startOrFinishLink(event, ${n.id})"
                  onpointerenter="hoverLinkTarget(${n.id})">
            ${n.symbol}
          </button>
        `).join("")}
      </div>

      <div class="game-message" id="circleMessage" style="text-align:center;">Relie deux symboles selon les lois du parchemin.</div>
      <div class="button-row" style="justify-content:center;">
        <button class="secondary" onclick="startGame('circle')">Réinitialiser le tracé</button>
      </div>
    </section>
  `;
}

function startOrFinishLink(event, index) {
  event.stopPropagation();
  const s = gameState;
  playSfx("click");

  if (s.activeNode === null) {
    s.activeNode = index;
    document.querySelectorAll(".node").forEach(n => n.classList.remove("selected"));
    document.querySelector(`[data-node="${index}"]`).classList.add("selected");

    const startNode = s.nodes[index];
    const tempLine = document.getElementById("tempAlchemyLine");
    if (tempLine) {
      tempLine.setAttribute("x1", startNode.x);
      tempLine.setAttribute("y1", startNode.y);
      tempLine.setAttribute("x2", startNode.x);
      tempLine.setAttribute("y2", startNode.y);
      tempLine.setAttribute("visibility", "visible");
    }
    document.getElementById("circleMessage").textContent = `Relie ${startNode.symbol} au symbole suivant...`;
    return;
  }

  tryConnectNodes(s.activeNode, index);
}

function hoverLinkTarget(index) {
  if (gameState.activeNode !== null && gameState.activeNode !== index) {
    tryConnectNodes(gameState.activeNode, index);
  }
}

function updateTempLine(event) {
  if (gameState.activeNode === null) return;
  const board = document.getElementById("nodeBoard");
  const tempLine = document.getElementById("tempAlchemyLine");
  if (!board || !tempLine) return;

  const rect = board.getBoundingClientRect();
  const xPercent = ((event.clientX - rect.left) / rect.width) * 100;
  const yPercent = ((event.clientY - rect.top) / rect.height) * 100;
  tempLine.setAttribute("x2", Math.max(0, Math.min(100, xPercent)));
  tempLine.setAttribute("y2", Math.max(0, Math.min(100, yPercent)));
}

function cancelTempLine() {
  const tempLine = document.getElementById("tempAlchemyLine");
  if (tempLine) tempLine.setAttribute("visibility", "hidden");
}

function tryConnectNodes(a, b) {
  const s = gameState;
  cancelTempLine();
  document.querySelectorAll(".node").forEach(n => n.classList.remove("selected"));
  s.activeNode = null;

  if (a === b) return;

  const linkIndex = s.targetLinks.findIndex(
    l => (l.a === a && l.b === b) || (l.a === b && l.b === a)
  );

  if (linkIndex === -1) {
    playSfx("hit");
    document.getElementById("circleMessage").textContent = "❌ Cette liaison brise l'équilibre du cercle ! Relis le parchemin.";
    return;
  }

  if (s.completedLinks.includes(linkIndex)) {
    document.getElementById("circleMessage").textContent = "Ce rayon est déjà tracé !";
    return;
  }

  playSfx("portal");
  s.completedLinks.push(linkIndex);

  const nodeA = s.nodes[a];
  const nodeB = s.nodes[b];
  const svg = document.getElementById("circleLines");
  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  line.setAttribute("x1", nodeA.x);
  line.setAttribute("y1", nodeA.y);
  line.setAttribute("x2", nodeB.x);
  line.setAttribute("y2", nodeB.y);
  line.setAttribute("stroke", "#ffd166");
  line.setAttribute("stroke-width", "1.8");
  svg.appendChild(line);

  document.querySelector(`[data-node="${a}"]`).classList.add("connected");
  document.querySelector(`[data-node="${b}"]`).classList.add("connected");

  document.getElementById("circleCount").textContent = `${s.completedLinks.length} / 6`;
  document.getElementById("circleMessage").textContent = `✨ Rayon activé : ${nodeA.symbol} ↔ ${nodeB.symbol} !`;

  if (s.completedLinks.length === 6) {
    playSfx("win");
    document.getElementById("circleMessage").textContent = "⚡ TRANSMUTATION COMPLÈTE !";
    setTimeout(() => finishGame("Un est Tout, Tout est Un !"), 750);
  }
}

/* -------------------------------------------------------
   FMA : ATELIER DE WINRY
------------------------------------------------------- */
function renderAutomail() {
  const zones = [
    { id: "shoulder", code: "A-1", x: 24, y: 22 },
    { id: "piston",   code: "B-2", x: 44, y: 42 },
    { id: "elbow",    code: "C-3", x: 62, y: 60 },
    { id: "nerve",    code: "D-4", x: 40, y: 74 },
    { id: "hand",     code: "E-5", x: 80, y: 80 }
  ];

  const parts = [
    { id: "nerve",    name: "Faisceau synaptique",      desc: "Câblage d'argent conducteur d'influx", icon: "⚡" },
    { id: "decoy1",   name: "Soupape de locomotive",    desc: "Valve en cuivre de train à vapeur",     icon: "🧯" },
    { id: "hand",     name: "Phalanges articulées",     desc: "Structure préhensile de précision",      icon: "🦾" },
    { id: "shoulder", name: "Carapace courbée",         desc: "Alliage lourd absorbant les chocs",      icon: "🛡️" },
    { id: "elbow",    name: "Roulement de Rush Valley", desc: "Pivot central à double axe",             icon: "⚙️" },
    { id: "decoy2",   name: "Ressort d'horlogerie",     desc: "Spire miniature trop fragile",           icon: "🌀" },
    { id: "piston",   name: "Vérin hydraulique",        desc: "Cylindre de puissance linéaire",         icon: "🔩" }
  ];

  gameState = { zones, parts, selected: null, repaired: [] };

  screen.innerHTML = `
    <section class="game-panel">
      ${gameHeader("L'atelier de Winry", "Consulte le carnet de montage de Winry et glisse les 5 bonnes pièces sur leurs repères techniques.")}
      
      <div class="stat-row" style="flex-direction:column;">
        <div class="stat" style="line-height:1.55; border-left: 3px solid #e6a45e;">
          📓 <strong>Notes de montage de Winry :</strong><br>
          • <strong>A-1</strong> (haut du bras) reçoit la protection lourde contre les impacts.<br>
          • <strong>B-2</strong> (bras supérieur) loge le cylindre de puissance qui relie l'épaule au pivot.<br>
          • <strong>C-3</strong> (jonction centrale) nécessite le pivot à double axe de Rush Valley.<br>
          • <strong>D-4</strong> (dérivation interne bleue) accueille le câblage conducteur d'influx.<br>
          • <strong>E-5</strong> (extrémité) termine l'assemblage avec la structure de préhension.
        </div>
        <div class="stat">Calibration de l'automail : <strong id="automailProgress">0 / 5</strong></div>
      </div>

      <div class="automail-workshop">
        <div class="arm-blueprint">
          <svg viewBox="0 0 100 100">
            <path d="M 22 20 L 44 42 L 62 60 L 82 82" stroke="#e6a45e" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.35"/>
            <path d="M 22 20 L 44 42 L 62 60 L 82 82" stroke="#f6c96b" stroke-width="1.5" stroke-dasharray="3 2" fill="none"/>
            <path d="M 44 42 L 40 74" stroke="#67c9f2" stroke-width="1.8" stroke-dasharray="2 2" fill="none"/>
          </svg>

          ${zones.map(z => `
            <div class="drop-zone" id="zone-${z.id}"
                 style="left:${z.x}%; top:${z.y}%;"
                 ondragover="event.preventDefault(); this.classList.add('drag-over');"
                 ondragleave="this.classList.remove('drag-over');"
                 ondrop="handleAutomailDrop(event, '${z.id}')"
                 onclick="handleAutomailZoneClick('${z.id}')">
              <span style="font-size:16px;">⚠️</span>
              <span>${z.code}</span>
            </div>
          `).join("")}
        </div>

        <div class="workbench-rack">
          <div class="eyebrow" style="margin-bottom:4px;">ÉTABLI DE WINRY (GLISSEZ OU CLIQUEZ)</div>
          ${parts.map(p => `
            <div class="drag-part" id="drag-${p.id}"
                 draggable="true"
                 ondragstart="handleAutomailDragStart(event, '${p.id}')"
                 onclick="selectAutomailPart('${p.id}')">
              <span style="font-size:24px;">${p.icon}</span>
              <div>
                <strong>${p.name}</strong><br>
                <small style="color:#9ba8c9;">${p.desc}</small>
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="game-message" id="autoMessage">Lis le carnet et installe la première pièce sur son repère.</div>
    </section>
  `;
}

function handleAutomailDragStart(event, partId) {
  playSfx("click");
  gameState.selected = partId;
  event.dataTransfer.setData("text/plain", partId);
}

function selectAutomailPart(partId) {
  if (gameState.repaired.includes(partId)) return;
  playSfx("click");
  gameState.selected = partId;
  document.querySelectorAll(".drag-part").forEach(el => el.classList.remove("selected"));
  document.getElementById(`drag-${partId}`).classList.add("selected");
  document.getElementById("autoMessage").textContent = "Pièce saisie ! Dépose-la sur le repère correspondant (A-1 à E-5).";
}

function handleAutomailDrop(event, targetId) {
  event.preventDefault();
  const zone = document.getElementById(`zone-${targetId}`);
  if (zone) zone.classList.remove("drag-over");
  const droppedId = event.dataTransfer.getData("text/plain") || gameState.selected;
  installAutomailComponent(droppedId, targetId);
}

function handleAutomailZoneClick(targetId) {
  if (!gameState.selected) {
    document.getElementById("autoMessage").textContent = "Sélectionne d'abord une pièce sur l'établi à droite !";
    return;
  }
  installAutomailComponent(gameState.selected, targetId);
}

function installAutomailComponent(partId, targetId) {
  if (!partId || gameState.repaired.includes(targetId)) return;

  if (partId.startsWith("decoy")) {
    playSfx("hit");
    document.getElementById("autoMessage").textContent = "❌ Winry : « Hé ! Ça n'a rien à faire sur un automail, pose ça ! »";
    return;
  }

  if (partId !== targetId) {
    playSfx("hit");
    document.getElementById("autoMessage").textContent = "❌ Mauvais repère ! Relis attentivement les notes de montage de Winry.";
    return;
  }

  playSfx("slash");
  const part = gameState.parts.find(p => p.id === partId);
  const zoneInfo = gameState.zones.find(z => z.id === targetId);
  gameState.repaired.push(partId);
  gameState.selected = null;

  const zone = document.getElementById(`zone-${targetId}`);
  zone.classList.add("repaired");
  zone.innerHTML = `<span style="font-size:20px;">${part.icon}</span><span>${zoneInfo.code} ✓</span>`;

  const dragEl = document.getElementById(`drag-${partId}`);
  dragEl.classList.remove("selected");
  dragEl.classList.add("used");

  document.getElementById("automailProgress").textContent = `${gameState.repaired.length} / 5`;
  document.getElementById("autoMessage").textContent = `✅ ${part.name} soudé sur ${zoneInfo.code} !`;

  if (gameState.repaired.length === 5) {
    setTimeout(() => finishGame("Winry : « Et voilà, comme neuf ! Fais attention cette fois, Ed ! »"), 700);
  }
}

/* -------------------------------------------------------
   HUNTER × HUNTER : DUEL DE CARTES GREED ISLAND
------------------------------------------------------- */
const GI_CARDS_POOL = [
  {
    id: "reflect",
    num: "N°1004",
    rank: "C",
    name: "Réflexion",
    icon: "🪞",
    beats: "attack",
    effect: "Renvoie les sorts d'attaque",
    hintAgainst: "⚡ Genthru concentre son Nen dans sa main pour lancer une attaque frontale !"
  },
  {
    id: "fog",
    num: "N°1018",
    rank: "C",
    name: "Brouillard Noir",
    icon: "🌫️",
    beats: "scout",
    effect: "Aveugle et piège les éclaireurs",
    hintAgainst: "👁️ Genthru utilise « Espionnage » pour tenter de lire ton classeur !"
  },
  {
    id: "accompany",
    num: "N°1012",
    rank: "B",
    name: "Accompagnement",
    icon: "🧭",
    beats: "trap",
    effect: "Échappe aux pièges de zone",
    hintAgainst: "💣 Genthru pose une bombe à retardement « Little Flower » sur le terrain !"
  },
  {
    id: "lightning",
    num: "N°1031",
    rank: "A",
    name: "Lance de Foudre",
    icon: "⚡",
    beats: "heal",
    effect: "Frappe avant toute régénération",
    hintAgainst: "💚 Genthru recule pour activer une carte de soin d'urgence !"
  },
  {
    id: "archangel",
    num: "N°002",
    rank: "S",
    name: "Souffle de l'Archange",
    icon: "👼",
    beats: "all",
    effect: "Carte Rang S : Bat n'importe quel sort !",
    hintAgainst: "🔥 Genthru déchaîne toute sa puissance dans un assaut désespéré !"
  }
];

const GENTHRU_MOVES = [
  { type: "attack",   num: "N°1022", rank: "B", name: "Projectile de Nen",   icon: "💥", effect: "Attaque magique directe" },
  { type: "scout",    num: "N°1001", rank: "C", name: "Espionnage",          icon: "👁️", effect: "Révèle les cartes adverses" },
  { type: "trap",     num: "N°1045", rank: "A", name: "Bombe Little Flower", icon: "💣", effect: "Piège explosif au contact" },
  { type: "heal",     num: "N°1009", rank: "B", name: "Élixir de Vie",       icon: "🧪", effect: "Restaure l'énergie du joueur" },
  { type: "ultimate", num: "N°084",  rank: "S", name: "Fureur du Poseur",    icon: "☠️", effect: "Assaut massif de Rang S" }
];

function renderCards() {
  const order = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5);
  gameState = {
    playerScore: 0,
    enemyScore: 0,
    roundIndex: 0,
    moveOrder: order,
    usedCards: [],
    locked: false
  };

  const firstMove = GENTHRU_MOVES[gameState.moveOrder[0]];
  const clueCard = GI_CARDS_POOL.find(c => c.beats === firstMove.type || (firstMove.type === "ultimate" && c.beats === "all"));

  screen.innerHTML = `
    <section class="game-panel">
      ${gameHeader("Greed Island : Duel de Classeurs", "Affronte Genthru en 5 manches ! Lis son intention et abats la bonne carte de sort pour remporter 3 duels.")}

      <div class="stat-row">
        <div class="stat">Toi : <strong id="giPlayerScore">0</strong> pts</div>
        <div class="stat">Genthru : <strong id="giEnemyScore">0</strong> pts</div>
        <div class="stat">Manche : <strong id="giRound">1 / 5</strong></div>
      </div>

      <div class="gi-table">
        <div class="enemy-intent-banner" id="giEnemyHint">${clueCard.hintAgainst}</div>

        <div class="gi-clash-zone">
          <div class="gi-slot" id="giPlayerSlot">TA CARTE ABATTUE</div>
          <div class="vs-badge">VS</div>
          <div class="gi-slot" id="giEnemySlot">CARTE CACHÉE DE GENTHRU</div>
        </div>

        <div class="eyebrow" style="margin-top:14px;">TON CLASSEUR DE SORTS (CLIQUE SUR UNE CARTE POUR L'ABATTRE)</div>
        <div class="gi-hand" id="giHand">
          ${GI_CARDS_POOL.map(c => renderGICardHTML(c, true)).join("")}
        </div>
      </div>

      <div class="duel-log" id="giLog">Manche 1 : Choisis la carte de sort adaptée à l'action de Genthru !</div>
    </section>
  `;
}

function renderGICardHTML(card, clickable = false) {
  const rankClass = card.rank === "S" ? "rank-s" : "";
  if (clickable) {
    return `
      <button type="button" class="gi-card ${rankClass}" id="gicard-${card.id}" onclick="playGICard('${card.id}')">
        <div class="gi-card-top"><span>${card.num}</span><span>RANG ${card.rank}</span></div>
        <div class="gi-card-art">${card.icon}</div>
        <div>
          <div class="gi-card-title">${card.name}</div>
          <div class="gi-card-effect">${card.effect}</div>
        </div>
      </button>
    `;
  }
  return `
    <div class="gi-card ${rankClass}" style="width:100%; height:100%; cursor:default; transform:none;">
      <div class="gi-card-top"><span>${card.num}</span><span>RANG ${card.rank}</span></div>
      <div class="gi-card-art">${card.icon}</div>
      <div>
        <div class="gi-card-title">${card.name}</div>
        <div class="gi-card-effect">${card.effect}</div>
      </div>
    </div>
  `;
}

function playGICard(cardId) {
  const s = gameState;
  if (s.locked || s.usedCards.includes(cardId)) return;
  s.locked = true;

  const playerCard = GI_CARDS_POOL.find(c => c.id === cardId);
  const enemyMove = GENTHRU_MOVES[s.moveOrder[s.roundIndex]];

  s.usedCards.push(cardId);
  const btn = document.getElementById(`gicard-${cardId}`);
  if (btn) btn.disabled = true;

  document.getElementById("giPlayerSlot").innerHTML = renderGICardHTML(playerCard, false);
  document.getElementById("giEnemySlot").innerHTML = renderGICardHTML(enemyMove, false);

  const playerWins =
    playerCard.beats === "all" ||
    playerCard.beats === enemyMove.type;

  if (playerWins) {
    playSfx("portal");
    s.playerScore++;
    document.getElementById("giPlayerScore").textContent = s.playerScore;
    document.getElementById("giLog").textContent =
      `✨ Victoire ! Ton sort « ${playerCard.name} » (${playerCard.num}) neutralise « ${enemyMove.name} » !`;
  } else {
    playSfx("hit");
    s.enemyScore++;
    document.getElementById("giEnemyScore").textContent = s.enemyScore;
    document.getElementById("giLog").textContent =
      `💥 Perdu ! « ${enemyMove.name} » de Genthru prend le dessus sur « ${playerCard.name} ».`;
  }

  if (s.playerScore >= 3) {
    setTimeout(() => finishGame("Tu as vaincu Genthru et remporté les cartes de Greed Island !"), 1100);
    return;
  }
  if (s.enemyScore >= 3 || s.roundIndex >= 4) {
    setTimeout(() => {
      document.getElementById("giLog").textContent = "Genthru a remporté le duel de cartes ! Retente ta chance.";
      const retryBtn = document.createElement("button");
      retryBtn.className = "primary";
      retryBtn.style.marginTop = "12px";
      retryBtn.textContent = "Rejouer le duel de cartes";
      retryBtn.onclick = () => startGame("cards");
      document.querySelector(".game-panel").appendChild(retryBtn);
    }, 900);
    return;
  }

  setTimeout(() => {
    s.roundIndex++;
    s.locked = false;
    document.getElementById("giRound").textContent = `${s.roundIndex + 1} / 5`;
    document.getElementById("giPlayerSlot").textContent = "TA CARTE ABATTUE";
    document.getElementById("giEnemySlot").textContent = "CARTE CACHÉE DE GENTHRU";

    const nextMove = GENTHRU_MOVES[s.moveOrder[s.roundIndex]];
    const nextClue = GI_CARDS_POOL.find(c => c.beats === nextMove.type || (nextMove.type === "ultimate" && c.beats === "all"));
    document.getElementById("giEnemyHint").textContent = nextClue.hintAgainst;
  }, 1500);
}

/* -------------------------------------------------------
   UTILITAIRE D'ANIMATION DE COMBAT
------------------------------------------------------- */
function triggerCombatFX(targetCardId, amount, isHeal = false, shakeStage = true) {
  const card = document.getElementById(targetCardId);
  if (card && amount > 0) {
    card.classList.remove("hit-flash");
    void card.offsetWidth;
    if (!isHeal) card.classList.add("hit-flash");

    const pop = document.createElement("div");
    pop.className = isHeal ? "dmg-popup heal" : "dmg-popup";
    pop.textContent = isHeal ? `+${amount}` : `-${amount}`;
    card.appendChild(pop);
    setTimeout(() => pop.remove(), 950);
  }
  if (shakeStage && !isHeal && amount > 0) {
    const stage = document.getElementById("battleStage");
    if (stage) {
      stage.classList.remove("shake");
      void stage.offsetWidth;
      stage.classList.add("shake");
    }
  }
}

/* -------------------------------------------------------
   HUNTER × HUNTER : COMBAT TACTIQUE CONTRE HISOKA
------------------------------------------------------- */
const HISOKA_INTENTS = [
  {
    id: "sneak",
    banner: "🃏 Intention d'Hisoka : Il dissimule ses cartes avec « Texture Trompeuse » pour une attaque sournoise !"
  },
  {
    id: "guard",
    banner: "♦️ Intention d'Hisoka : Il dresse un mur élastique de « Bungee Gum » devant lui !"
  },
  {
    id: "charge",
    banner: "♠️ Intention d'Hisoka : Son aura meurtrière explose, il prépare un lancer fatal !"
  }
];

function renderHisoka() {
  gameState = {
    player: 100,
    enemy: 100,
    round: 1,
    intent: HISOKA_INTENTS[0]
  };

  screen.innerHTML = `
    <section class="game-panel">
      ${gameHeader("Face à Hisoka", "Lis l'intention d'Hisoka à chaque tour pour choisir la technique de Nen adaptée.")}
      
      <div class="battle-stage" id="battleStage">
        <div class="enemy-intent-banner" id="hisokaIntent">${gameState.intent.banner}</div>

        <div class="battle-arena">
          <div class="fighter" id="playerCard">
            <div class="eyebrow">HUNTER</div>
            <div class="fighter-icon">🥋</div>
            <h3>Toi</h3>
            <div class="hp-track"><div class="hp-fill player-hp" id="playerHP" style="width:100%"></div></div>
            <p id="playerValue">100 / 100 PV</p>
          </div>

          <div class="vs-badge">VS</div>

          <div class="fighter" id="enemyCard">
            <div class="eyebrow">BRIGADE FANTÔME</div>
            <div class="fighter-icon">🃏</div>
            <h3>Hisoka</h3>
            <div class="hp-track"><div class="hp-fill" id="enemyHP" style="width:100%"></div></div>
            <p id="enemyValue">100 / 100 PV</p>
          </div>
        </div>
      </div>

      <div class="choice-grid">
        <button class="choice" onclick="hisokaAction('fast')">
          <strong>⚡ Attaque Rapide (Ren)</strong>
          <small>Idéal pour interrompre une préparation</small>
        </button>
        <button class="choice" onclick="hisokaAction('pierce')">
          <strong>💥 Frappe Concentrée (Ko)</strong>
          <small>Brise le Bungee Gum et les gardes</small>
        </button>
        <button class="choice" onclick="hisokaAction('dodge')">
          <strong>👁️ Esquive & Contre (Gyo)</strong>
          <small>Déjoue les attaques sournoises</small>
        </button>
        <button class="choice" onclick="hisokaAction('heal')">
          <strong>💚 Ten Apaisant</strong>
          <small>Régénère +18 PV et stabilise l'aura</small>
        </button>
      </div>

      <div class="duel-log" id="hisokaLog">Tour 1 : Observe l'aura d'Hisoka avant d'agir !</div>
    </section>
  `;
}

function hisokaAction(action) {
  const s = gameState;
  if (s.player <= 0 || s.enemy <= 0) return;

  let dmgToEnemy = 0;
  let dmgToPlayer = 0;
  let healPlayer = 0;
  let logText = "";

  if (action === "heal") {
    healPlayer = 18;
    dmgToPlayer = 8;
    playSfx("heal");
    logText = "Tu concentres ton Ten et récupères 18 PV, mais Hisoka t'effleure (-8 PV).";
  } else if (s.intent.id === "sneak") {
    if (action === "dodge") {
      dmgToEnemy = 32;
      playSfx("slash");
      logText = "Parfait ! Grâce au Gyo, tu repères le fil invisible et contre-attaques (-32 PV) !";
    } else {
      dmgToEnemy = 10;
      dmgToPlayer = 24;
      playSfx("hit");
      logText = "Piège ! Hisoka te tire avec son Bungee Gum et te frappe par surprise (-24 PV) !";
    }
  } else if (s.intent.id === "guard") {
    if (action === "pierce") {
      dmgToEnemy = 35;
      playSfx("slash");
      logText = "Ton Ko concentre tout ton Nen en un point et pulvérise son mur élastique (-35 PV) !";
    } else {
      dmgToEnemy = 5;
      dmgToPlayer = 20;
      playSfx("hit");
      logText = "Ton coup rebondit sur le Bungee Gum ! Hisoka riposte avec un jeu de cartes (-20 PV).";
    }
  } else if (s.intent.id === "charge") {
    if (action === "fast") {
      dmgToEnemy = 34;
      playSfx("slash");
      logText = "Tu prends Hisoka de vitesse avant qu'il ne lance ses cartes (-34 PV) !";
    } else {
      dmgToEnemy = 8;
      dmgToPlayer = 26;
      playSfx("hit");
      logText = "Trop lent ! L'attaque chargée d'Hisoka te frappe de plein fouet (-26 PV) !";
    }
  }

  s.enemy = Math.max(0, s.enemy - dmgToEnemy);
  if (healPlayer > 0) s.player = Math.min(100, s.player + healPlayer);
  if (s.enemy > 0) s.player = Math.max(0, s.player - dmgToPlayer);

  if (dmgToEnemy > 0) triggerCombatFX("enemyCard", dmgToEnemy, false, true);
  if (healPlayer > 0) triggerCombatFX("playerCard", healPlayer, true, false);
  if (dmgToPlayer > 0 && s.enemy > 0) {
    setTimeout(() => triggerCombatFX("playerCard", dmgToPlayer, false, true), 220);
  }

  document.getElementById("playerHP").style.width = `${s.player}%`;
  document.getElementById("enemyHP").style.width = `${s.enemy}%`;
  document.getElementById("playerValue").textContent = `${s.player} / 100 PV`;
  document.getElementById("enemyValue").textContent = `${s.enemy} / 100 PV`;

  if (s.enemy <= 0) {
    document.getElementById("hisokaLog").textContent = logText + " Hisoka s'incline avec un sourire amusé !";
    setTimeout(() => finishGame("Hisoka est vaincu !"), 750);
    return;
  }

  if (s.player <= 0) {
    document.getElementById("hisokaLog").textContent = logText + " Tu n'as plus d'aura... Retente le duel !";
    const btn = document.createElement("button");
    btn.className = "primary";
    btn.style.marginTop = "12px";
    btn.textContent = "Recommencer le duel";
    btn.onclick = () => startGame("hisoka");
    document.querySelector(".game-panel").appendChild(btn);
    return;
  }

  s.round++;
  const nextChoices = HISOKA_INTENTS.filter(i => i.id !== s.intent.id);
  s.intent = nextChoices[Math.floor(Math.random() * nextChoices.length)];
  document.getElementById("hisokaIntent").textContent = s.intent.banner;
  document.getElementById("hisokaLog").textContent = `Tour ${s.round} — ${logText}`;
}

/* -------------------------------------------------------
   MY HERO ACADEMIA : ENTRAÎNEMENT DE SHOTO
------------------------------------------------------- */
function renderShoto() {
  if (shotoAnimFrame) cancelAnimationFrame(shotoAnimFrame);
  gameState = {
    score: 0,
    targetGoal: 15,
    time: 25,
    combo: 0,
    bots: [],
    running: false
  };

  screen.innerHTML = `
    <section class="game-panel">
      ${gameHeader("Entraînement de Shoto", "Maîtrise Glace et Feu ! Élimine les robots mobiles avant la fin du chrono (les robots orange blindés demandent 2 tirs : Geler ❄️ puis Brûler 🔥).")}
      
      <div class="stat-row">
        <div class="stat">Score : <strong id="targetScore">0</strong> / 15</div>
        <div class="stat">Temps : <strong id="targetTime">25</strong> s</div>
        <div class="stat">Combo : <strong id="shotoCombo">x1</strong></div>
      </div>

      <div class="shoto-arena" id="targetField" onpointerdown="handleArenaMiss(event)"></div>

      <div class="game-message" id="targetMessage" style="text-align:center;">Clique sur Démarrer pour lancer la simulation de combat de Yuei.</div>
      <div class="button-row" style="justify-content:center;">
        <button class="primary" id="startTargets" onclick="startTargets()">Démarrer l'entraînement</button>
      </div>
    </section>
  `;
}

function startTargets() {
  if (shotoAnimFrame) cancelAnimationFrame(shotoAnimFrame);
  stopTimers();
  playSfx("portal");

  gameState.score = 0;
  gameState.time = 25;
  gameState.combo = 0;
  gameState.bots = [];
  gameState.running = true;

  document.getElementById("targetScore").textContent = "0";
  document.getElementById("targetTime").textContent = "25";
  document.getElementById("shotoCombo").textContent = "x1";
  document.getElementById("startTargets").disabled = true;
  document.getElementById("targetMessage").textContent = "❄️ Vise les robots ! Attention aux téléportations et aux blindés !";

  const field = document.getElementById("targetField");
  field.innerHTML = "";

  for (let i = 0; i < 4; i++) {
    createShotoBot();
  }

  let lastTime = performance.now();
  function loop(now) {
    if (!gameState.running) return;
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    updateShotoBots(dt, now);
    shotoAnimFrame = requestAnimationFrame(loop);
  }
  shotoAnimFrame = requestAnimationFrame(loop);

  targetInterval = setInterval(() => {
    gameState.time--;
    const timeEl = document.getElementById("targetTime");
    if (timeEl) timeEl.textContent = gameState.time;

    if (gameState.time <= 0) {
      endShotoGame(gameState.score >= gameState.targetGoal);
    }
  }, 1000);
}

function createShotoBot() {
  const field = document.getElementById("targetField");
  if (!field || !gameState.running) return;

  const roll = Math.random();
  let type = "normal";
  if (roll > 0.72) type = "armored";
  else if (roll > 0.42) type = "stealth";

  const bot = {
    id: Math.random().toString(36).slice(2),
    type,
    x: Math.random() * 76 + 12,
    y: Math.random() * 72 + 14,
    vx: (Math.random() < 0.5 ? -1 : 1) * (18 + Math.random() * 20),
    vy: (Math.random() < 0.5 ? -1 : 1) * (15 + Math.random() * 18),
    hp: type === "armored" ? 2 : 1,
    nextBlink: performance.now() + 1200 + Math.random() * 1200,
    hidden: false,
    el: document.createElement("button")
  };

  bot.el.type = "button";
  bot.el.className = `shoto-bot ${type}`;
  bot.el.textContent = type === "armored" ? "🛡️" : type === "stealth" ? "👾" : "🤖";
  bot.el.style.left = `${bot.x}%`;
  bot.el.style.top = `${bot.y}%`;

  bot.el.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    hitShotoBot(bot);
  });

  field.appendChild(bot.el);
  gameState.bots.push(bot);
}

function updateShotoBots(dt, now) {
  gameState.bots.forEach((bot) => {
    bot.x += bot.vx * dt;
    bot.y += bot.vy * dt;

    if (bot.x < 7) { bot.x = 7; bot.vx *= -1; }
    if (bot.x > 93) { bot.x = 93; bot.vx *= -1; }
    if (bot.y < 10) { bot.y = 10; bot.vy *= -1; }
    if (bot.y > 90) { bot.y = 90; bot.vy *= -1; }

    if (bot.type === "stealth" && now >= bot.nextBlink) {
      bot.hidden = !bot.hidden;
      bot.el.classList.toggle("fading", bot.hidden);
      if (!bot.hidden) {
        bot.x = Math.random() * 76 + 12;
        bot.y = Math.random() * 72 + 14;
      }
      bot.nextBlink = now + (bot.hidden ? 650 : 1500 + Math.random() * 800);
    }

    bot.el.style.left = `${bot.x}%`;
    bot.el.style.top = `${bot.y}%`;
  });
}

function hitShotoBot(bot) {
  if (!gameState.running || bot.hidden) return;

  bot.hp--;
  gameState.combo++;
  document.getElementById("shotoCombo").textContent = `x${Math.min(5, 1 + Math.floor(gameState.combo / 3))}`;

  if (bot.hp > 0) {
    playSfx("click");
    bot.el.classList.add("frozen");
    bot.el.textContent = "🧊";
    bot.vx *= 0.4;
    bot.vy *= 0.4;
    spawnShotoBurst(bot.x, bot.y, "❄️ GELÉ !", "ice");
    return;
  }

  playSfx("slash");
  const pts = bot.type === "armored" ? 2 : 1;
  gameState.score += pts;
  document.getElementById("targetScore").textContent = gameState.score;

  spawnShotoBurst(
    bot.x,
    bot.y,
    bot.type === "armored" ? "🔥 EXPLOSION +2 !" : "🔥 +1",
    "fire"
  );

  bot.el.remove();
  gameState.bots = gameState.bots.filter(b => b.id !== bot.id);

  if (gameState.score >= gameState.targetGoal) {
    endShotoGame(true);
  } else {
    createShotoBot();
  }
}

function handleArenaMiss(event) {
  if (!gameState.running) return;
  gameState.combo = 0;
  document.getElementById("shotoCombo").textContent = "x1";
  const field = document.getElementById("targetField");
  const rect = field.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 100;
  const y = ((event.clientY - rect.top) / rect.height) * 100;
  spawnShotoBurst(x, y, "❄️ Raté", "ice");
}

function spawnShotoBurst(xPercent, yPercent, text, styleClass) {
  const field = document.getElementById("targetField");
  if (!field) return;
  const el = document.createElement("div");
  el.className = `shoto-burst ${styleClass}`;
  el.textContent = text;
  el.style.left = `${xPercent}%`;
  el.style.top = `${yPercent}%`;
  field.appendChild(el);
  setTimeout(() => el.remove(), 700);
}

function endShotoGame(victory) {
  gameState.running = false;
  if (shotoAnimFrame) cancelAnimationFrame(shotoAnimFrame);
  stopTimers();

  const field = document.getElementById("targetField");
  if (field) field.innerHTML = "";

  if (victory) {
    finishGame("Entraînement Glace & Feu maîtrisé, Shoto !");
  } else {
    playSfx("hit");
    document.getElementById("targetMessage").textContent = `Temps écoulé (${gameState.score} / 15 pts). Reconcentre ton alter et retente !`;
    const startBtn = document.getElementById("startTargets");
    if (startBtn) startBtn.disabled = false;
  }
}

/* -------------------------------------------------------
   MY HERO ACADEMIA : PUZZLE ALL MIGHT
------------------------------------------------------- */
function renderPuzzle() {
  gameState = {
    pieces: Array.from({ length: 24 }, (_, i) => i),
    selected: null,
    moves: 0
  };
  shuffle(gameState.pieces);

  screen.innerHTML = `
    <section class="game-panel">
      ${gameHeader("Le puzzle d'All Might", "Reconstitue l'image du héros numéro un en assemblant les 24 pièces.")}
      <div class="stat-row">
        <div class="stat">Mouvements : <strong id="puzzleMoves">0</strong></div>
        <div class="stat">Pièces : 24</div>
      </div>
      <button class="secondary" onclick="togglePreview()">Afficher / masquer l'image modèle</button>
      <img class="puzzle-preview hidden" id="puzzlePreview" src="assets/all-might-ciel-bleu.jpg" alt="Image modèle d'All Might">
      <div class="puzzle-board" id="puzzleBoard"></div>
      <div class="game-message" id="puzzleMessage">Sélectionne deux pièces pour les échanger.</div>
      <div class="button-row">
        <button class="secondary" onclick="startGame('puzzle')">Mélanger à nouveau</button>
      </div>
    </section>
  `;
  drawPuzzle();
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

function drawPuzzle() {
  const board = document.getElementById("puzzleBoard");
  board.innerHTML = "";

  gameState.pieces.forEach((piece, position) => {
    const tile = document.createElement("div");
    tile.className = "puzzle-piece";
    const col = piece % 6;
    const row = Math.floor(piece / 6);
    tile.style.backgroundPosition = `${col * 20}% ${row * 33.333}%`;
    tile.draggable = true;

    if (piece === position) tile.classList.add("correct");
    if (gameState.selected === position) tile.classList.add("selected");

    tile.addEventListener("click", () => selectPuzzlePiece(position));
    tile.addEventListener("dragstart", e => e.dataTransfer.setData("text/plain", position));
    tile.addEventListener("dragover", e => e.preventDefault());
    tile.addEventListener("drop", e => {
      e.preventDefault();
      swapPuzzle(Number(e.dataTransfer.getData("text/plain")), position);
    });
    board.appendChild(tile);
  });
}

function selectPuzzlePiece(position) {
  playSfx("click");
  if (gameState.selected === null) gameState.selected = position;
  else {
    swapPuzzle(gameState.selected, position);
    gameState.selected = null;
  }
  drawPuzzle();
}

function swapPuzzle(a, b) {
  if (a === b) return;
  [gameState.pieces[a], gameState.pieces[b]] = [gameState.pieces[b], gameState.pieces[a]];
  gameState.moves++;
  document.getElementById("puzzleMoves").textContent = gameState.moves;
  gameState.selected = null;
  drawPuzzle();

  if (gameState.pieces.every((piece, i) => piece === i)) {
    setTimeout(() => finishGame("PLUS ULTRA !"), 500);
  }
}

function togglePreview() {
  document.getElementById("puzzlePreview").classList.toggle("hidden");
}

/* -------------------------------------------------------
   SAMURAI DEEPER KYO : LA FORGE DE MURAMASA (3 ÉTAPES)
------------------------------------------------------- */
const KATANA_PIECES = [
  { id: "tsuka",  name: "Tsuka",  desc: "Cylindre de bois gainé de galuchat et de soie tressée", icon: "🥢", order: 3 },
  { id: "decoy1", name: "Saya",   desc: "Étui laqué destiné à ranger l'arme au repos",          icon: "🎋", order: -1 },
  { id: "nagasa", name: "Nagasa", desc: "Acier courbé à simple tranchant poli à la pierre",    icon: "⚔️", order: 4 },
  { id: "nakago", name: "Nakago", desc: "Tige brute perforée constituant l'âme cachée du fer",  icon: "🗡️", order: 1 },
  { id: "decoy2", name: "Sageo",  desc: "Cordon décoratif noué autour du fourreau",            icon: "🪢", order: -1 },
  { id: "tsuba",  name: "Tsuba",  desc: "Disque de fer ajouré empêchant la main de glisser",    icon: "⭕", order: 2 }
];

function renderForge() {
  if (forgeAnimFrame) cancelAnimationFrame(forgeAnimFrame);
  gameState = {
    phase: 1,
    temp: 300,
    hammerPos: 50,
    hammerDir: 1,
    hammerHits: 0,
    quenched: false,
    assembled: []
  };

  renderForgePhase();
}

function renderForgePhase() {
  if (forgeAnimFrame) cancelAnimationFrame(forgeAnimFrame);
  const s = gameState;

  const headerHTML = `
    ${gameHeader("La forge de Muramasa", "Forger un sabre démoniaque exige une précision absolue : maîtrise le feu, l'enclume et la trempe sacrée.")}
    <div class="forge-steps-bar">
      <div class="forge-step-pill ${s.phase === 1 ? "active" : s.phase > 1 ? "done" : ""}">1. CHAUFFE DU TAMAHAGANE</div>
      <div class="forge-step-pill ${s.phase === 2 ? "active" : s.phase > 2 ? "done" : ""}">2. MARTELAGE SUR ENCLUME</div>
      <div class="forge-step-pill ${s.phase === 3 ? "active" : ""}">3. TREMPE & MONTAGE</div>
    </div>
  `;

  if (s.phase === 1) {
    screen.innerHTML = `
      <section class="game-panel">
        ${headerHTML}
        <div class="forge-station" style="text-align:center;">
          <div class="eyebrow">FOURNEAU DE MURAMASA</div>
          <p>Actionne le soufflet pour amener l'acier dans la zone critique (<strong>820°C – 900°C</strong>), puis verrouille la chauffe avant qu'il ne refroidisse ou surchauffe !</p>
          
          <div class="ingot-visual" id="forgeIngot"></div>
          <div style="font: 900 22px Orbitron; color:#f6c96b;" id="forgeTempDisplay">300 °C</div>

          <div class="meter-container">
            <div class="meter-sweet-spot" style="left: 72%; width: 14%;"></div>
            <div class="meter-cursor" id="tempCursor" style="left: 10%;"></div>
          </div>

          <div class="button-row" style="justify-content:center;">
            <button class="secondary" onclick="pumpBellows()">💨 Actionner le soufflet (+115°C)</button>
            <button class="primary" onclick="lockTemperature()">🔥 Verrouiller la température</button>
          </div>
        </div>
        <div class="game-message" id="forgeMessage" style="text-align:center;">Vise la zone verte entre 820°C et 900°C !</div>
      </section>
    `;

    function heatLoop() {
      if (gameState.phase !== 1) return;
      gameState.temp = Math.max(250, gameState.temp - 1.4);
      updateHeatVisuals();
      forgeAnimFrame = requestAnimationFrame(heatLoop);
    }
    forgeAnimFrame = requestAnimationFrame(heatLoop);
  }
  else if (s.phase === 2) {
    screen.innerHTML = `
      <section class="game-panel">
        ${headerHTML}
        <div class="forge-station" id="anvilBox" style="text-align:center;">
          <div class="eyebrow">ENCLUME DE REPLIAGE</div>
          <p>Appuie sur le bouton quand le curseur blanc passe dans la <strong>zone verte centrale</strong> pour replier l'acier 4 fois !</p>
          
          <div class="stat-row" style="justify-content:center;">
            <div class="stat">Coups parfaits : <strong id="hammerCount">0 / 4</strong></div>
          </div>

          <div class="ingot-visual" style="background: linear-gradient(90deg, #f97316, #fde047); box-shadow: 0 0 28px #f97316;"></div>

          <div class="meter-container">
            <div class="meter-sweet-spot" style="left: 38%; width: 24%;"></div>
            <div class="meter-cursor" id="hammerCursor" style="left: 50%;"></div>
          </div>

          <div class="button-row" style="justify-content:center;">
            <button class="primary" onpointerdown="strikeAnvil(event)">🔨 ABATTRE LE MARTEAU !</button>
          </div>
        </div>
        <div class="game-message" id="forgeMessage" style="text-align:center;">Concentre-toi sur le rythme de l'enclume...</div>
      </section>
    `;

    let lastFrame = performance.now();
    function anvilLoop(now) {
      if (gameState.phase !== 2) return;
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;

      const speedPerSec = 75 + gameState.hammerHits * 15;
      gameState.hammerPos += gameState.hammerDir * speedPerSec * dt;

      if (gameState.hammerPos >= 97) { gameState.hammerPos = 97; gameState.hammerDir = -1; }
      if (gameState.hammerPos <= 3)  { gameState.hammerPos = 3;  gameState.hammerDir = 1; }

      const cursor = document.getElementById("hammerCursor");
      if (cursor) cursor.style.left = `${gameState.hammerPos}%`;
      forgeAnimFrame = requestAnimationFrame(anvilLoop);
    }
    forgeAnimFrame = requestAnimationFrame(anvilLoop);
  }
  else if (s.phase === 3) {
    const hasNakago = s.assembled.some(a => a.id === "nakago");
    const hasTsuba  = s.assembled.some(a => a.id === "tsuba");
    const hasTsuka  = s.assembled.some(a => a.id === "tsuka");
    const hasNagasa = s.assembled.some(a => a.id === "nagasa");

    const badgesHTML = [1, 2, 3, 4].map(num => {
      const done = s.assembled.find(a => a.order === num);
      return done
        ? `<span style="padding:6px 12px; border-radius:99px; background:#55f0a4; color:#091510; font-weight:900; font-size:13px;">✓ ${num}. ${done.name}</span>`
        : `<span style="padding:6px 12px; border-radius:99px; background:rgba(255,255,255,0.08); border:1px dashed #64748b; color:#94a3b8; font-size:13px;">${num}. ???</span>`;
    }).join(" <span style='color:#f6c96b;'>➔</span> ");

    screen.innerHTML = `
      <section class="game-panel">
        ${headerHTML}
        <div class="forge-station">
          <div class="stat" style="margin-bottom:16px; border-left:3px solid #ec777f; line-height:1.6;">
            📜 <strong>Énigme du Maître Forgeron Muramasa :</strong><br>
            <em>« Ne plonge jamais l'acier démon dans la graisse ni dans la poussière : seule la larme pure des sommets figera son tranchant.<br>
            Puis bâtis l'arme de l'ombre vers la lumière : commence par l'âme cachée qui s'enfonce dans le bois ; verrouille-la par le bouclier de la main ; habille ensuite l'âme de sa prise tressée ; et libère enfin le fil qui fend le vent. »</em>
          </div>

          <div id="quenchStep" style="${s.quenched ? "display:none;" : "text-align:center;"}">
            <p><strong>1. Choisis le bain de trempe :</strong></p>
            <div class="button-row" style="justify-content:center;">
              <button class="secondary" onclick="quenchBlade('oil')">🛢️ Huile de colza</button>
              <button class="secondary" onclick="quenchBlade('water')">💧 Eau de source</button>
              <button class="secondary" onclick="quenchBlade('sand')">🏜️ Sable fin</button>
            </div>
          </div>

          <div id="assemblyStep" style="${s.quenched ? "" : "opacity:0.35; pointer-events:none;"}">
            <div class="katana-svg-stage">
              <div style="font: 900 18px Orbitron; color:#55f0a4; margin-bottom:10px;">
                SUITE VALIDÉE : ${s.assembled.length} / 4 BONNES RÉPONSES
              </div>

              <svg viewBox="0 0 420 70" style="width:100%; max-width:440px; height:64px; margin:6px auto; display:block;">
                <rect x="20" y="29" width="90" height="12" rx="3" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.2)" stroke-dasharray="3 3"/>
                <rect x="112" y="16" width="10" height="38" rx="3" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.2)" stroke-dasharray="3 3"/>
                <path d="M 122 27 L 370 23 Q 395 24 405 35 L 122 39 Z" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.2)" stroke-dasharray="3 3"/>

                ${hasNakago ? `<rect x="24" y="31" width="84" height="8" rx="2" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.5"/>` : ""}
                ${hasTsuka ? `<rect x="18" y="26" width="94" height="18" rx="4" fill="#7f1d1d" stroke="#f6c96b" stroke-width="2"/>
                              <path d="M 30 26 L 42 44 M 48 26 L 60 44 M 66 26 L 78 44 M 84 26 L 96 44" stroke="#1e1b18" stroke-width="3"/>` : ""}
                ${hasTsuba ? `<rect x="112" y="14" width="10" height="42" rx="4" fill="#f6c96b" stroke="#fff" stroke-width="1.5"/>` : ""}
                ${hasNagasa ? `<path d="M 122 26 L 370 22 Q 396 23 406 35 L 122 39 Z" fill="#e2e8f0" stroke="#ffffff" stroke-width="1.5"/>` : ""}
              </svg>

              <div style="margin-top:10px; display:flex; flex-wrap:wrap; justify-content:center; gap:6px;">
                ${badgesHTML}
              </div>
            </div>

            <div class="forge-grid">
              ${KATANA_PIECES.map(p => {
                const placedItem = s.assembled.find(a => a.id === p.id);
                return `
                  <button type="button"
                          class="forge-part ${placedItem ? "placed" : ""}"
                          id="kpart-${p.id}"
                          ${placedItem ? "disabled" : ""}
                          onclick="assembleKatanaPart('${p.id}')">
                    <span style="font-size:24px;">${p.icon}</span><br>
                    <strong>${p.name} ${placedItem ? `✓ (Étape ${placedItem.order})` : ""}</strong><br>
                    <small style="color:${placedItem ? "#d1fae5" : "#9ba8c9"};">${p.desc}</small>
                  </button>
                `;
              }).join("")}
            </div>
          </div>
        </div>
        <div class="game-message" id="forgeMessage" style="text-align:center;">
          ${s.quenched
            ? (s.assembled.length === 0
                ? "Lame trempée ! Cliquez sur la 1ère pièce de la suite."
                : `✅ Bonne réponse ! Vous avez ${s.assembled.length} / 4 pièces validées. Choisissez la suivante !`)
            : "Déchiffrez le parchemin pour choisir le bain de trempe."}
        </div>
      </section>
    `;
  }
}

function pumpBellows() {
  playSfx("click");
  gameState.temp = Math.min(1050, gameState.temp + 115);
  updateHeatVisuals();
}

function updateHeatVisuals() {
  const t = Math.round(gameState.temp);
  const display = document.getElementById("forgeTempDisplay");
  const cursor = document.getElementById("tempCursor");
  const ingot = document.getElementById("forgeIngot");
  if (!display || !cursor || !ingot) return;

  display.textContent = `${t} °C`;
  const pct = Math.min(98, Math.max(2, ((t - 250) / 800) * 100));
  cursor.style.left = `${pct}%`;

  if (t >= 820 && t <= 900) {
    ingot.style.background = "linear-gradient(90deg, #f97316, #fef08a)";
    ingot.style.boxShadow = "0 0 30px #fde047";
  } else if (t > 900) {
    ingot.style.background = "#ffffff";
    ingot.style.boxShadow = "0 0 35px #ef4444";
  } else {
    ingot.style.background = "linear-gradient(90deg, #451a03, #b45309)";
    ingot.style.boxShadow = "0 0 15px rgba(234,88,12,0.4)";
  }
}

function lockTemperature() {
  const t = Math.round(gameState.temp);
  if (t >= 820 && t <= 900) {
    playSfx("portal");
    gameState.phase = 2;
    renderForgePhase();
  } else if (t < 820) {
    playSfx("hit");
    document.getElementById("forgeMessage").textContent = `❄️ Trop froid (${t}°C) ! Actionne le soufflet plus vite pour atteindre 820°C.`;
  } else {
    playSfx("hit");
    document.getElementById("forgeMessage").textContent = `🔥 Surchauffe (${t}°C) ! Laisse refroidir une seconde avant de verrouiller.`;
  }
}

function strikeAnvil(event) {
  if (event) event.preventDefault();
  if (gameState.phase !== 2) return;

  const pos = gameState.hammerPos;
  if (pos >= 36 && pos <= 64) {
    playSfx("slash");
    gameState.hammerHits++;
    document.getElementById("hammerCount").textContent = `${gameState.hammerHits} / 4`;
    document.getElementById("forgeMessage").textContent = "💥 Coup de maître ! Les étincelles jaillissent et l'acier se densifie !";

    const box = document.getElementById("anvilBox");
    if (box) {
      box.classList.remove("shake");
      void box.offsetWidth;
      box.classList.add("shake");
    }

    if (gameState.hammerHits >= 4) {
      gameState.phase = 3;
      setTimeout(() => renderForgePhase(), 450);
    }
  } else {
    playSfx("hit");
    document.getElementById("forgeMessage").textContent = "❌ Coup décentré ! Attends que le curseur passe dans la zone verte.";
  }
}

function quenchBlade(bath) {
  if (bath === "water") {
    playSfx("portal");
    gameState.quenched = true;
    renderForgePhase();
  } else {
    playSfx("hit");
    document.getElementById("forgeMessage").textContent = "❌ Mauvais bain ! Relis la première phrase de l'énigme de Muramasa.";
  }
}

function assembleKatanaPart(pieceId) {
  const s = gameState;
  const piece = KATANA_PIECES.find(p => p.id === pieceId);
  if (!piece || !s.quenched || s.assembled.some(a => a.id === piece.id)) return;

  const btn = document.getElementById(`kpart-${piece.id}`);

  if (piece.order === -1) {
    playSfx("hit");
    if (btn) {
      btn.style.borderColor = "#ef4444";
      btn.style.background = "rgba(239, 68, 68, 0.25)";
    }
    s.assembled = [];
    setTimeout(() => {
      renderForgePhase();
      document.getElementById("forgeMessage").textContent =
        `❌ ${piece.name} n'appartient pas au corps du sabre ! Suite remise à zéro (0/4) — recommence depuis la 1ère pièce.`;
    }, 350);
    return;
  }

  const expectedOrder = s.assembled.length + 1;
  if (piece.order !== expectedOrder) {
    playSfx("hit");
    if (btn) {
      btn.style.borderColor = "#ef4444";
      btn.style.background = "rgba(239, 68, 68, 0.25)";
    }
    s.assembled = [];
    setTimeout(() => {
      renderForgePhase();
      document.getElementById("forgeMessage").textContent =
        `❌ Mauvais ordre (${piece.name} n'est pas l'Étape ${expectedOrder}) ! Suite remise à zéro (0/4).`;
    }, 350);
    return;
  }

  playSfx("slash");
  s.assembled.push(piece);
  renderForgePhase();

  if (s.assembled.length === 4) {
    document.getElementById("forgeMessage").textContent = "🔥 ASSEMBLAGE PARFAIT (4/4) ! Muramasa s'éveille !";
    setTimeout(() => finishGame("Le katana démon Muramasa est né dans les flammes !"), 750);
  }
}

/* -------------------------------------------------------
   SAMURAI DEEPER KYO : DUEL AU SABRE
------------------------------------------------------- */
const SAMURAI_STANCES = [
  { id: "heavy",   text: "🥷 Posture de l'Ombre : Ton rival lève son sabre à deux mains pour une frappe lourde !" },
  { id: "counter", text: "🛡️ Posture Miroir : Ton rival garde son sabre au fourreau, prêt à contrer une attaque frontale !" },
  { id: "breath",  text: "🌀 Souffle du Dragon : Ton rival recule d'un pas pour concentrer son Ki !" }
];

function renderSamurai() {
  gameState = {
    player: 100,
    enemy: 100,
    ki: 3,
    stance: SAMURAI_STANCES[0]
  };

  screen.innerHTML = `
    <section class="game-panel">
      ${gameHeader("Le duel des samouraïs", "Observe la posture de ton rival, gère tes points de Ki et déclenche l'arcane Suzaku.")}

      <div class="battle-stage" id="battleStage">
        <div class="enemy-intent-banner" id="samuraiStance">${gameState.stance.text}</div>

        <div class="battle-arena">
          <div class="fighter" id="samPlayerCard">
            <div class="eyebrow">KYOSHIRO</div>
            <div class="fighter-icon">⚔️</div>
            <h3>Samouraï</h3>
            <div class="hp-track"><div class="hp-fill player-hp" id="samPlayerHP" style="width:100%"></div></div>
            <p id="samPlayerValue">100 / 100 PV</p>
            <div class="ki-pips" id="samKiPips"></div>
          </div>

          <div class="vs-badge">⚔️</div>

          <div class="fighter" id="samEnemyCard">
            <div class="eyebrow">RIVAL</div>
            <div class="fighter-icon">🥷</div>
            <h3>Sabreur Noir</h3>
            <div class="hp-track"><div class="hp-fill" id="samEnemyHP" style="width:100%"></div></div>
            <p id="samEnemyValue">100 / 100 PV</p>
          </div>
        </div>
      </div>

      <div class="choice-grid">
        <button class="choice" onclick="samuraiAction('slash')">
          <strong>⚔️ Taille Éclair (+1 Ki)</strong>
          <small>Frappe rapide, punit la concentration adverse</small>
        </button>
        <button class="choice" onclick="samuraiAction('parry')">
          <strong>🛡️ Parade & Riposte (+1 Ki)</strong>
          <small>Dévie les frappes lourdes et riposte</small>
        </button>
        <button class="choice" onclick="samuraiAction('feint')">
          <strong>💨 Feinte Brise-Garde (1 Ki)</strong>
          <small>Perce les postures défensives</small>
        </button>
        <button class="choice" id="suzakuBtn" onclick="samuraiAction('suzaku')">
          <strong>🔥 Arcane : Suzaku (3 Ki)</strong>
          <small>Technique ultime dévastatrice (45 dégâts)</small>
        </button>
      </div>

      <div class="duel-log" id="samuraiLog">Les lames s'entrechoquent. Lis la posture de ton adversaire !</div>
    </section>
  `;
  renderKiPips();
}

function renderKiPips() {
  const container = document.getElementById("samKiPips");
  if (!container) return;
  container.innerHTML = Array.from({ length: 5 }, (_, i) =>
    `<span class="ki-pip ${i < gameState.ki ? "active" : ""}"></span>`
  ).join("");
  const btn = document.getElementById("suzakuBtn");
  if (btn) btn.disabled = gameState.ki < 3;
}

function samuraiAction(action) {
  const s = gameState;
  if (s.player <= 0 || s.enemy <= 0) return;

  let dmgToEnemy = 0;
  let dmgToPlayer = 0;
  let msg = "";

  if (action === "suzaku") {
    if (s.ki < 3) return;
    s.ki -= 3;
    dmgToEnemy = 45;
    playSfx("win");
    msg = "🔥 ARCANE SUZAKU ! Un phénix de flammes embrase l'arène et inflige 45 dégâts imparables !";
  } else if (action === "slash") {
    s.ki = Math.min(5, s.ki + 1);
    if (s.stance.id === "breath") {
      dmgToEnemy = 28;
      playSfx("slash");
      msg = "Tu tranches net avant qu'il ne finisse sa respiration (-28 PV) !";
    } else if (s.stance.id === "counter") {
      dmgToEnemy = 5;
      dmgToPlayer = 22;
      playSfx("hit");
      msg = "Piège ! Sa posture miroir dévie ta lame et te blesse (-22 PV) !";
    } else {
      dmgToEnemy = 16;
      dmgToPlayer = 18;
      playSfx("slash");
      msg = "Échange brutal de coups de sabre (-16 PV rival, -18 PV toi).";
    }
  } else if (action === "parry") {
    s.ki = Math.min(5, s.ki + 1);
    if (s.stance.id === "heavy") {
      dmgToEnemy = 30;
      playSfx("slash");
      msg = "Parade parfaite ! Tu dévies sa frappe lourde et contre-attaques (-30 PV) !";
    } else {
      dmgToEnemy = 8;
      dmgToPlayer = 6;
      playSfx("click");
      msg = "Tu restes sur tes gardes et encaisses légèrement (-6 PV).";
    }
  } else if (action === "feint") {
    if (s.ki < 1) {
      document.getElementById("samuraiLog").textContent = "Il te faut au moins 1 Ki pour exécuter une feinte !";
      return;
    }
    s.ki -= 1;
    if (s.stance.id === "counter") {
      dmgToEnemy = 34;
      playSfx("slash");
      msg = "Feinte magistrale ! Tu brises sa garde miroir et frappes au flanc (-34 PV) !";
    } else {
      dmgToEnemy = 18;
      dmgToPlayer = 12;
      playSfx("slash");
      msg = "Ta feinte touche (-18 PV), mais ton rival riposte (-12 PV).";
    }
  }

  s.enemy = Math.max(0, s.enemy - dmgToEnemy);
  if (s.enemy > 0) s.player = Math.max(0, s.player - dmgToPlayer);

  if (dmgToEnemy > 0) triggerCombatFX("samEnemyCard", dmgToEnemy, false, true);
  if (dmgToPlayer > 0 && s.enemy > 0) {
    setTimeout(() => triggerCombatFX("samPlayerCard", dmgToPlayer, false, true), 200);
  }

  document.getElementById("samPlayerHP").style.width = `${s.player}%`;
  document.getElementById("samEnemyHP").style.width = `${s.enemy}%`;
  document.getElementById("samPlayerValue").textContent = `${s.player} / 100 PV`;
  document.getElementById("samEnemyValue").textContent = `${s.enemy} / 100 PV`;
  renderKiPips();

  if (s.enemy <= 0) {
    document.getElementById("samuraiLog").textContent = msg + " Ton rival laisse tomber son sabre !";
    setTimeout(() => finishGame("Victoire au terme du duel !"), 750);
    return;
  }

  if (s.player <= 0) {
    document.getElementById("samuraiLog").textContent = msg + " Tu poses un genou à terre... Retente le duel !";
    const btn = document.createElement("button");
    btn.className = "primary";
    btn.style.marginTop = "12px";
    btn.textContent = "Recommencer le duel";
    btn.onclick = () => startGame("samurai");
    document.querySelector(".game-panel").appendChild(btn);
    return;
  }

  const nextStances = SAMURAI_STANCES.filter(st => st.id !== s.stance.id);
  s.stance = nextStances[Math.floor(Math.random() * nextStances.length)];
  document.getElementById("samuraiStance").textContent = s.stance.text;
  document.getElementById("samuraiLog").textContent = msg;
}

/* -------------------------------------------------------
   PROGRESSION / NAVIGATION
------------------------------------------------------- */
function resetProgress() {
  if (!confirm("Effacer toute la progression et recommencer l'aventure ?")) return;
  completed = [];
  save();
  renderHome();
}

document.getElementById("homeButton").addEventListener("click", renderHome);
renderHome();