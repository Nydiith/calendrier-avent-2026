const app = document.getElementById("app");
let sfxEnabled = true;
let audioCtx = null;
let bakeryAnim = null;
let bakerySpawnTimer = null;
let bakeryClockTimer = null;

// Sauvegarde locale des défis d'Edéa
const savedData = JSON.parse(localStorage.getItem("kuromiEdeaSave") || "{}");
let completedGames = savedData.completed || [];

function saveProgress() {
  localStorage.setItem("kuromiEdeaSave", JSON.stringify({ completed: completedGames }));
  document.getElementById("starCounter").textContent = `⭐ ${completedGames.length} / 2 DÉFIS`;
}

// =========================================================
// 1. SYNTHÉTISEUR AUDIO KAWAII-PUNK
// =========================================================
function playSfx(type = "pop") {
  if (!sfxEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;

    const map = {
      pop: { freqs: [580, 880], dur: 0.12, wave: "sine" },
      good: { freqs: [523, 659, 783], dur: 0.18, wave: "triangle" },
      bad: { freqs: [220, 140], dur: 0.25, wave: "sawtooth" },
      win: { freqs: [523, 659, 783, 1046, 1318], dur: 0.45, wave: "triangle" }
    };
    const p = map[type] || map.pop;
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
  if (sfxEnabled) playSfx("pop");
});

// =========================================================
// 2. CHARGEMENT DES IMAGES PROPRES
// =========================================================
const IMAGE_SOURCES = {
  bg: "assets/fond-theme.avif",
  kuromiFace: "assets/kuromi-face.webp"
};

const CLEAN_IMAGES = {};

function loadCleanImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function preloadAllImages() {
  CLEAN_IMAGES.bg = await loadCleanImage(IMAGE_SOURCES.bg);
  CLEAN_IMAGES.kuromiFace = await loadCleanImage(IMAGE_SOURCES.kuromiFace);

  const heroImg = document.getElementById("heroMascotImg");
  if (heroImg && CLEAN_IMAGES.kuromiFace) {
    heroImg.src = CLEAN_IMAGES.kuromiFace.src;
  }
}

function stopAllTimers() {
  if (bakeryAnim) cancelAnimationFrame(bakeryAnim);
  if (bakerySpawnTimer) clearInterval(bakerySpawnTimer);
  if (bakeryClockTimer) clearInterval(bakeryClockTimer);
  bakeryAnim = null;
  bakerySpawnTimer = null;
  bakeryClockTimer = null;
}

// =========================================================
// 3. MENU PRINCIPAL D'EDÉA
// =========================================================
function renderHome() {
  stopAllTimers();
  saveProgress();

  const mascotSrc = CLEAN_IMAGES.kuromiFace ? CLEAN_IMAGES.kuromiFace.src : IMAGE_SOURCES.kuromiFace;
  const done1 = completedGames.includes("bakery");
  const done2 = completedGames.includes("studio");

  app.innerHTML = `
    <section class="hero-banner">
      <div>
        <span class="hero-tag">💀 EDITION SPÉCIALE POUR EDÉA</span>
        <h1>L'UNIVERS DE KUROMI & FRIENDS</h1>
        <p>Bienvenue dans ton QG Kawaii-Punk ! Aide Kuromi et ses amis dans deux missions tactiles sur mesure.</p>
      </div>
      <div class="hero-mascot-wrap">
        <img id="heroMascotImg" class="hero-mascot" src="${mascotSrc}" alt="Kuromi" />
      </div>
    </section>

    <section class="games-menu-grid">
      <article class="menu-card">
        <div>
          <div class="menu-card-header">
            <span class="menu-card-badge">DÉFI 01 • RÉFLEXES</span>
            <span>${done1 ? "✅ VALIDÉ" : "🧁"}</span>
          </div>
          <h2>La Pâtisserie Punk de Kuromi</h2>
          <p>Kuromi, Cinnamoroll et Badtz-Maru ont passé commande ! Attrape les bons ingrédients en plein vol et évite les pièges roses trop sucrés de My Melody.</p>
        </div>
        <button class="btn-kuromi" onclick="startBakeryGame()">
          ${done1 ? "Rejouer la Pâtisserie" : "Lancer la Pâtisserie 💀"}
        </button>
      </article>

      <article class="menu-card dark-card">
        <div>
          <div class="menu-card-header">
            <span class="menu-card-badge">DÉFI 02 • MODE & POSTER</span>
            <span>${done2 ? "✅ VALIDÉ" : "👗"}</span>
          </div>
          <h2>Atelier Mode & Poster de Kuromi</h2>
          <p>Habille Kuromi avec des tenues kawaii-punk, ajoute-lui une couronne ou des lunettes star, décore son poster et sauvegarde ton œuvre sur la tablette !</p>
        </div>
        <button class="btn-kuromi btn-pink" onclick="startStudioGame()">
          ${done2 ? "Rouvrir mon Atelier" : "Habiller Kuromi ✨"}
        </button>
      </article>
    </section>
  `;
}

// =========================================================
// 4. JEU 1 : LA PÂTISSERIE PUNK DE KUROMI (TACTILE)
// =========================================================
const INGREDIENTS = [
  { id: "cupcake", icon: "🧁", label: "Cupcake Skull" },
  { id: "rakkyo",  icon: "🧄", label: "Rakkyo Doré" },
  { id: "cookie",  icon: "🍪", label: "Biscuit Noir" },
  { id: "cloud",   icon: "☁️", label: "Nuage Cinnamoroll" },
  { id: "star",    icon: "⚡", label: "Éclair Badtz" }
];

const CUSTOMERS = [
  { name: "Kuromi",      emoji: "😈" },
  { name: "Cinnamoroll", emoji: "🐶" },
  { name: "Badtz-Maru",  emoji: "🐧" }
];

let bakeryState = {};

function startBakeryGame() {
  stopAllTimers();
  playSfx("pop");

  bakeryState = {
    ordersCompleted: 0,
    targetOrders: 4,
    timeLeft: 45,
    currentCustomer: CUSTOMERS[0],
    order: [],
    treats: [],
    running: false
  };

  app.innerHTML = `
    <section class="game-panel">
      <div class="game-header">
        <h2>🧁 La Pâtisserie Punk de Kuromi</h2>
        <button class="btn-kuromi btn-white" onclick="renderHome()">← Menu</button>
      </div>

      <div class="bakery-hud">
        <div class="order-ticket">
          <div id="customerEmoji" style="font-size:42px; width:64px; height:64px; display:grid; place-items:center; background:#ddd6fe; border-radius:50%; border:2.5px solid #f472b6;">😈</div>
          <div>
            <div style="font-size:15px; font-weight:700; color:#f472b6;" id="customerName">Commande de Kuromi :</div>
            <div class="order-items-list" id="orderList"></div>
          </div>
        </div>

        <div class="bakery-stats">
          <div>Commandes servies : <span id="ordersScore">0 / 4</span></div>
          <div>Temps restant : <span id="bakeryTimer">45 s</span></div>
        </div>
      </div>

      <div class="bakery-arena" id="bakeryArena">
        <div class="rules-modal-overlay" id="bakeryRulesModal">
          <div class="rules-modal-card">
            <h3>💀 Règles de la Pâtisserie</h3>
            <ul>
              <li>Regarde la <strong>commande du client</strong> en haut à gauche.</li>
              <li><strong>Touche uniquement</strong> les ingrédients demandés qui tombent dans le ciel.</li>
              <li>Évite les <strong>rubans roses (🎀)</strong> de My Melody : ils font perdre <strong>2 secondes</strong> !</li>
            </ul>
            <button class="btn-kuromi btn-pink" style="font-size:18px; padding:14px 30px;" onclick="beginBakeryAction()">
              Démarrer ▶
            </button>
          </div>
        </div>
      </div>

      <div class="banner-message" id="bakeryMsg">
        Lis les règles ci-dessus puis clique sur « Démarrer ▶ » pour lancer le chrono !
      </div>
    </section>
  `;

  generateNewOrder();
}

function beginBakeryAction() {
  playSfx("good");
  const modal = document.getElementById("bakeryRulesModal");
  if (modal) modal.remove();
  document.getElementById("bakeryMsg").textContent = "Tape uniquement sur les ingrédients demandés dans la commande ! Évite les rubans roses pièges (🎀) !";
  bakeryState.running = true;
  startBakeryLoop();
}

function generateNewOrder() {
  const s = bakeryState;
  const cust = CUSTOMERS[s.ordersCompleted % CUSTOMERS.length];
  s.currentCustomer = cust;

  const emojiEl = document.getElementById("customerEmoji");
  if (emojiEl) emojiEl.textContent = cust.emoji;
  document.getElementById("customerName").textContent = `Commande de ${cust.name} :`;

  const shuffled = [...INGREDIENTS].sort(() => Math.random() - 0.5);
  const count = s.ordersCompleted >= 2 ? 3 : 2;
  s.order = shuffled.slice(0, count).map(item => ({
    ...item,
    needed: 2,
    collected: 0
  }));

  renderOrderUI();
}

function renderOrderUI() {
  const list = document.getElementById("orderList");
  if (!list) return;
  list.innerHTML = bakeryState.order.map(item => {
    const isDone = item.collected >= item.needed;
    return `
      <span class="order-chip ${isDone ? "done" : ""}">
        <span class="chip-emoji">${item.icon}</span>
        <span>${item.collected} / ${item.needed}</span>
      </span>
    `;
  }).join("");
}

function startBakeryLoop() {
  const arena = document.getElementById("bakeryArena");

  bakerySpawnTimer = setInterval(() => {
    if (!bakeryState.running) return;
    spawnTreat(arena);
  }, 620);

  bakeryClockTimer = setInterval(() => {
    if (!bakeryState.running) return;
    bakeryState.timeLeft--;
    const tEl = document.getElementById("bakeryTimer");
    if (tEl) tEl.textContent = `${bakeryState.timeLeft} s`;

    if (bakeryState.timeLeft <= 0) {
      endBakery(false);
    }
  }, 1000);

  let last = performance.now();
  function frame(now) {
    if (!bakeryState.running) return;
    const dt = (now - last) / 1000;
    last = now;

    bakeryState.treats.forEach(t => {
      t.y += t.vy * dt;
      t.x += Math.sin(t.y * 0.03 + t.phase) * 35 * dt;
      t.el.style.left = `${t.x}px`;
      t.el.style.top = `${t.y}px`;
    });

    bakeryState.treats = bakeryState.treats.filter(t => {
      if (t.y > 450) {
        t.el.remove();
        return false;
      }
      return true;
    });

    bakeryAnim = requestAnimationFrame(frame);
  }
  bakeryAnim = requestAnimationFrame(frame);
}

function spawnTreat(arena) {
  if (!arena) return;
  const rect = arena.getBoundingClientRect();
  const isTrap = Math.random() < 0.24;

  let chosen;
  if (isTrap) {
    chosen = { id: "trap", icon: "🎀" };
  } else if (Math.random() < 0.65 && bakeryState.order.length > 0) {
    const pending = bakeryState.order.filter(o => o.collected < o.needed);
    chosen = pending.length > 0
      ? pending[Math.floor(Math.random() * pending.length)]
      : INGREDIENTS[Math.floor(Math.random() * INGREDIENTS.length)];
  } else {
    chosen = INGREDIENTS[Math.floor(Math.random() * INGREDIENTS.length)];
  }

  const el = document.createElement("button");
  el.type = "button";
  el.className = `falling-treat ${isTrap ? "trap" : ""}`;
  el.textContent = chosen.icon;

  const startX = 45 + Math.random() * Math.max(120, rect.width - 90);
  const treat = {
    id: chosen.id,
    icon: chosen.icon,
    isTrap,
    x: startX,
    y: -30,
    vy: 125 + bakeryState.ordersCompleted * 22 + Math.random() * 45,
    phase: Math.random() * 6,
    el
  };

  el.style.left = `${treat.x}px`;
  el.style.top = `${treat.y}px`;

  el.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    handleTreatTap(treat, arena);
  });

  arena.appendChild(el);
  bakeryState.treats.push(treat);
}

function handleTreatTap(treat, arena) {
  if (!bakeryState.running) return;

  treat.el.remove();
  bakeryState.treats = bakeryState.treats.filter(t => t !== treat);

  if (treat.isTrap) {
    playSfx("bad");
    showArenaPop(arena, treat.x, treat.y, "🎀 Piège ! -2s", "#fb7185");
    bakeryState.timeLeft = Math.max(1, bakeryState.timeLeft - 2);
    document.getElementById("bakeryMsg").textContent = "Oh non ! Un ruban trop rose de My Melody (-2 secondes) !";
    return;
  }

  const targetItem = bakeryState.order.find(o => o.id === treat.id && o.collected < o.needed);
  if (targetItem) {
    playSfx("good");
    targetItem.collected++;
    renderOrderUI();
    showArenaPop(arena, treat.x, treat.y, `${treat.icon} +1 !`, "#86efac");

    if (bakeryState.order.every(o => o.collected >= o.needed)) {
      bakeryState.ordersCompleted++;
      document.getElementById("ordersScore").textContent = `${bakeryState.ordersCompleted} / ${bakeryState.targetOrders}`;

      if (bakeryState.ordersCompleted >= bakeryState.targetOrders) {
        endBakery(true);
      } else {
        document.getElementById("bakeryMsg").textContent = `✨ Commande servie ! Voici le client suivant !`;
        generateNewOrder();
      }
    }
  } else {
    playSfx("pop");
    showArenaPop(arena, treat.x, treat.y, "Pas dans la liste !", "#fde047");
  }
}

function showArenaPop(arena, x, y, text, color) {
  const pop = document.createElement("div");
  pop.className = "treat-pop";
  pop.textContent = text;
  pop.style.left = `${x}px`;
  pop.style.top = `${y}px`;
  pop.style.color = color;
  arena.appendChild(pop);
  setTimeout(() => pop.remove(), 650);
}

function endBakery(win) {
  bakeryState.running = false;
  stopAllTimers();
  const arena = document.getElementById("bakeryArena");
  if (arena) arena.innerHTML = "";

  if (win) {
    playSfx("win");
    if (!completedGames.includes("bakery")) completedGames.push("bakery");
    saveProgress();
    document.getElementById("bakeryMsg").innerHTML = `
      🎉 BRAVO EDÉA ! Tu as servi les 4 commandes de Kuromi & Friends !
      <div style="margin-top:10px;">
        <button class="btn-kuromi btn-pink" onclick="renderHome()">Retour au QG ⭐</button>
      </div>
    `;
  } else {
    playSfx("bad");
    document.getElementById("bakeryMsg").innerHTML = `
      ⏰ Temps écoulé ! Tu étais tout près du but !
      <div style="margin-top:10px;">
        <button class="btn-kuromi" onclick="startBakeryGame()">Réessayer 💪</button>
      </div>
    `;
  }
}

// =========================================================
// 5. JEU 2 : ATELIER MODE & POSTER DE KUROMI (TENUES SUR MESURE)
// =========================================================
let studioState = {};

const CUSTOM_OUTFITS = [
  { id: "none",     label: "🖤 Aucune" },
  { id: "lolita",   label: "💜 Robe Lolita" },
  { id: "punk",     label: "🎸 T-Shirt Skull" },
  { id: "princess", label: "👑 Princesse" },
  { id: "overall",  label: "🎀 Salopette" },
  { id: "kimono",   label: "🌸 Kimono Punk" }
];

const FREE_ITEMS = [
  { char: "👑", label: "Couronne", size: 58, x: 244, y: 88 },
  { char: "🎀", label: "Nœud",     size: 56, x: 244, y: 112 },
  { char: "🕶️", label: "Lunettes", size: 62, x: 244, y: 215 },
  { char: "🎸", label: "Guitare",  size: 74, x: 325, y: 315 },
  { char: "🪄", label: "Baguette", size: 62, x: 165, y: 295 },
  { char: "👜", label: "Sac",      size: 56, x: 320, y: 335 },
  { char: "💀", label: "Skull",    size: 52, x: 100, y: 120 },
  { char: "💜", label: "Cœur",     size: 50, x: 385, y: 130 }
];

const DECOR_STICKERS = ["🖤", "✨", "🧁", "🦇", "🌙", "⚡", "🌸", "🔮"];

function startStudioGame() {
  stopAllTimers();
  playSfx("pop");

  studioState = {
    bgMode: "sky",
    outfit: "lolita",
    outfitOffset: { x: 0, y: 0, scale: 1 },
    titleText: "EDÉA ♥ KUROMI",
    stickers: [
      { char: "💀", x: 100, y: 120, size: 52 },
      { char: "💜", x: 385, y: 130, size: 50 }
    ],
    selectedIdx: -1, // -2 = tenue sélectionnée
    dragging: false
  };

  app.innerHTML = `
    <section class="game-panel">
      <div class="game-header">
        <h2>👗 Atelier Mode & Poster de Kuromi</h2>
        <button class="btn-kuromi btn-white" onclick="renderHome()">← Menu</button>
      </div>

      <div class="studio-layout">
        <div class="poster-canvas-wrap">
          <canvas id="studioCanvas" width="480" height="480"></canvas>
          <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
            <button class="btn-kuromi btn-white" style="padding:10px 14px; font-size:14px;" onclick="resizeSelected(1)">➕ Agrandir</button>
            <button class="btn-kuromi btn-white" style="padding:10px 14px; font-size:14px;" onclick="resizeSelected(-1)">➖ Réduire</button>
            <button class="btn-kuromi btn-white" style="padding:10px 14px; font-size:14px;" onclick="deleteSelected()">🗑️ Retirer</button>
          </div>
          <div style="font-size:13px; color:#4c1d95; font-weight:700; text-align:center;">
            👆 Clique sur la tenue ou un accessoire pour le déplacer ou ajuster sa taille !
          </div>
        </div>

        <div class="studio-controls">
          <div class="control-block">
            <h4>1. Tenues dessinées sur mesure pour Kuromi :</h4>
            <div class="outfit-grid">
              ${CUSTOM_OUTFITS.map(o => `
                <button class="outfit-btn ${o.id === studioState.outfit ? "active" : ""}" id="out-${o.id}" onclick="selectCustomOutfit('${o.id}')">
                  ${o.label}
                </button>
              `).join("")}
            </div>
          </div>

          <div class="control-block">
            <h4>2. Accessoires (tête, guitare, sac...) :</h4>
            <div class="sticker-palette">
              ${FREE_ITEMS.map((it, idx) => `
                <button class="sticker-btn" title="${it.label}" onclick="addPresetItem(${idx})">${it.char}</button>
              `).join("")}
            </div>
          </div>

          <div class="control-block">
            <h4>3. Décos Kawaii-Punk autour :</h4>
            <div class="sticker-palette">
              ${DECOR_STICKERS.map(ch => `
                <button class="sticker-btn" onclick="addSticker('${ch}', 52, 115, 145)">${ch}</button>
              `).join("")}
            </div>
          </div>

          <div class="control-block">
            <h4>4. Fond & Texte du poster :</h4>
            <div class="bg-swatches" style="margin-bottom:8px;">
              <button class="swatch-btn active" id="bg-sky" onclick="setStudioBg('sky')">☁️ Ciel</button>
              <button class="swatch-btn" id="bg-punk" onclick="setStudioBg('punk')">🏁 Damier</button>
              <button class="swatch-btn" id="bg-violet" onclick="setStudioBg('violet')">💜 Violet</button>
            </div>
            <input type="text" id="posterTextInput" value="EDÉA ♥ KUROMI" maxlength="22"
              style="width:100%; padding:9px 12px; border-radius:10px; border:2.5px solid #14111d; font-family:Fredoka; font-size:15px; font-weight:700;"
              oninput="updatePosterText(this.value)" />
          </div>

          <button class="btn-kuromi btn-pink" onclick="savePosterImage()">
            📸 Enregistrer mon Poster & Valider !
          </button>
        </div>
      </div>
    </section>
  `;

  setupCanvasTouch();
  drawStudioCanvas();
}

function selectCustomOutfit(id) {
  playSfx("good");
  studioState.outfit = id;
  studioState.outfitOffset = { x: 0, y: 0, scale: 1 };
  studioState.selectedIdx = id === "none" ? -1 : -2;
  CUSTOM_OUTFITS.forEach(o => {
    const btn = document.getElementById(`out-${o.id}`);
    if (btn) btn.classList.toggle("active", o.id === id);
  });
  drawStudioCanvas();
}

function setStudioBg(mode) {
  playSfx("pop");
  studioState.bgMode = mode;
  document.querySelectorAll(".swatch-btn").forEach(b => b.classList.remove("active"));
  document.getElementById(`bg-${mode}`).classList.add("active");
  drawStudioCanvas();
}

function addPresetItem(idx) {
  const it = FREE_ITEMS[idx];
  addSticker(it.char, it.size, it.x, it.y);
}

function addSticker(char, defaultSize = 56, startX = 240, startY = 220) {
  playSfx("good");
  studioState.stickers.push({
    char,
    x: startX + (Math.random() * 16 - 8),
    y: startY + (Math.random() * 16 - 8),
    size: defaultSize
  });
  studioState.selectedIdx = studioState.stickers.length - 1;
  drawStudioCanvas();
}

function resizeSelected(dir) {
  if (studioState.selectedIdx === -2 && studioState.outfit !== "none") {
    playSfx("pop");
    studioState.outfitOffset.scale = Math.max(0.75, Math.min(1.35, studioState.outfitOffset.scale + dir * 0.06));
    drawStudioCanvas();
    return;
  }
  const item = studioState.stickers[studioState.selectedIdx];
  if (!item) return;
  playSfx("pop");
  item.size = Math.max(24, Math.min(180, item.size + dir * 10));
  drawStudioCanvas();
}

function deleteSelected() {
  if (studioState.selectedIdx === -2) {
    selectCustomOutfit("none");
    return;
  }
  if (studioState.selectedIdx < 0 || studioState.stickers.length === 0) return;
  playSfx("bad");
  studioState.stickers.splice(studioState.selectedIdx, 1);
  studioState.selectedIdx = studioState.stickers.length - 1;
  drawStudioCanvas();
}

function updatePosterText(txt) {
  studioState.titleText = txt;
  drawStudioCanvas();
}

function setupCanvasTouch() {
  const canvas = document.getElementById("studioCanvas");

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  canvas.addEventListener("pointerdown", (e) => {
    const pos = getPos(e);
    // 1. Vérifie d'abord les stickers au premier plan
    for (let i = studioState.stickers.length - 1; i >= 0; i--) {
      const st = studioState.stickers[i];
      if (Math.abs(pos.x - st.x) <= st.size * 0.55 && Math.abs(pos.y - st.y) <= st.size * 0.55) {
        const [picked] = studioState.stickers.splice(i, 1);
        studioState.stickers.push(picked);
        studioState.selectedIdx = studioState.stickers.length - 1;
        studioState.dragging = true;
        drawStudioCanvas();
        return;
      }
    }
    // 2. Vérifie si on touche la tenue sur le buste (autour de x=248, y=322)
    const ox = 248 + studioState.outfitOffset.x;
    const oy = 322 + studioState.outfitOffset.y;
    if (studioState.outfit !== "none" && Math.abs(pos.x - ox) <= 68 && Math.abs(pos.y - oy) <= 44) {
      studioState.selectedIdx = -2;
      studioState.dragging = true;
      drawStudioCanvas();
      return;
    }
    studioState.selectedIdx = -1;
    drawStudioCanvas();
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!studioState.dragging) return;
    const pos = getPos(e);
    if (studioState.selectedIdx === -2) {
      studioState.outfitOffset.x = Math.max(-70, Math.min(70, pos.x - 248));
      studioState.outfitOffset.y = Math.max(-50, Math.min(50, pos.y - 322));
      drawStudioCanvas();
      return;
    }
    if (studioState.selectedIdx >= 0) {
      const st = studioState.stickers[studioState.selectedIdx];
      if (st) {
        st.x = Math.max(20, Math.min(460, pos.x));
        st.y = Math.max(20, Math.min(415, pos.y));
        drawStudioCanvas();
      }
    }
  });

  window.addEventListener("pointerup", () => {
    studioState.dragging = false;
  });
}

// Dessin haute précision adapté au buste large et court de kuromi-face.webp
function drawTailoredOutfit(ctx, outfit, offset, isSelected) {
  if (outfit === "none") return;
  ctx.save();
  ctx.translate(248 + offset.x, 322 + offset.y);
  ctx.scale(offset.scale, offset.scale);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = "#2b1b17"; // Marron très foncé assorti aux contours de kuromi-face.webp
  ctx.lineWidth = 4.5;

  if (outfit === "lolita") {
    // Robe Lolita trapèze large & courte (adaptée aux hanches larges de Kuromi)
    ctx.fillStyle = "#8b5cf6";
    ctx.beginPath();
    ctx.moveTo(-36, -30);
    ctx.lineTo(36, -30);
    ctx.quadraticCurveTo(58, 6, 66, 32);
    ctx.quadraticCurveTo(0, 44, -66, 32);
    ctx.quadraticCurveTo(-58, 6, -36, -30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tablier blanc central
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(-18, -28);
    ctx.lineTo(18, -28);
    ctx.lineTo(28, 34);
    ctx.lineTo(-28, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Festons dentelle en bas
    for (let x = -54; x <= 54; x += 18) {
      ctx.beginPath();
      ctx.arc(x, 32, 9, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
    }

    // Nœud rose kawaii au centre
    ctx.fillStyle = "#f472b6";
    ctx.beginPath();
    ctx.ellipse(-9, -6, 9, 6, -0.2, 0, Math.PI * 2);
    ctx.ellipse(9, -6, 9, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -6, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (outfit === "punk") {
    // T-shirt noir large + mini-jupe plissée violette
    ctx.fillStyle = "#191524";
    ctx.beginPath();
    ctx.moveTo(-40, -30);
    ctx.lineTo(40, -30);
    ctx.lineTo(48, 8);
    ctx.lineTo(-48, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Petite tête de mort rose sur le t-shirt
    ctx.fillStyle = "#f472b6";
    ctx.beginPath();
    ctx.arc(0, -12, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-5, -5, 10, 5);
    ctx.fillStyle = "#191524";
    ctx.beginPath();
    ctx.arc(-3.5, -12, 2, 0, Math.PI * 2);
    ctx.arc(3.5, -12, 2, 0, Math.PI * 2);
    ctx.fill();

    // Jupe plissée violette
    ctx.fillStyle = "#a855f7";
    ctx.beginPath();
    ctx.moveTo(-48, 8);
    ctx.lineTo(48, 8);
    ctx.lineTo(60, 34);
    ctx.lineTo(-60, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Plis de la jupe
    ctx.lineWidth = 3;
    [-24, 0, 24].forEach(px => {
      ctx.beginPath();
      ctx.moveTo(px * 0.85, 8);
      ctx.lineTo(px * 1.1, 34);
      ctx.stroke();
    });
  }

  if (outfit === "princess") {
    // Robe boule princesse rose & lavande
    const grad = ctx.createLinearGradient(0, -30, 0, 38);
    grad.addColorStop(0, "#f472b6");
    grad.addColorStop(1, "#ddd6fe");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-36, -30);
    ctx.lineTo(36, -30);
    ctx.bezierCurveTo(72, -4, 76, 26, 64, 36);
    ctx.quadraticCurveTo(0, 46, -64, 36);
    ctx.bezierCurveTo(-76, 26, -72, -4, -36, -30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ceinture dorée + joyau
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-42, -8, 84, 9);
    ctx.strokeRect(-42, -8, 84, 9);
    ctx.fillStyle = "#ec4899";
    ctx.beginPath();
    ctx.arc(0, -3.5, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (outfit === "overall") {
    // T-shirt blanc dessous + Salopette lavande trapue
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-38, -29, 76, 24);
    ctx.strokeRect(-38, -29, 76, 24);

    ctx.fillStyle = "#c4b5fd";
    ctx.beginPath();
    ctx.roundRect(-48, -14, 96, 48, 14);
    ctx.fill();
    ctx.stroke();

    // Bretelles
    ctx.fillRect(-34, -30, 12, 18);
    ctx.strokeRect(-34, -30, 12, 18);
    ctx.fillRect(22, -30, 12, 18);
    ctx.strokeRect(22, -30, 12, 18);

    // Poche centrale avec cœur rose
    ctx.strokeRect(-18, -2, 36, 22);
    ctx.fillStyle = "#f472b6";
    ctx.beginPath();
    ctx.arc(0, 9, 6, 0, Math.PI * 2);
    ctx.fill();

    // Boutons
    ctx.fillStyle = "#191524";
    ctx.beginPath();
    ctx.arc(-28, -9, 3.5, 0, Math.PI * 2);
    ctx.arc(28, -9, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (outfit === "kimono") {
    // Kimono Kawaii-Punk violet foncé avec obi rose
    ctx.fillStyle = "#5b21b6";
    ctx.beginPath();
    ctx.moveTo(-40, -30);
    ctx.lineTo(40, -30);
    ctx.lineTo(56, 34);
    ctx.lineTo(-56, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Col croisé blanc
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-22, -29);
    ctx.lineTo(12, -4);
    ctx.moveTo(22, -29);
    ctx.lineTo(-6, -10);
    ctx.stroke();

    // Large ceinture Obi rose
    ctx.strokeStyle = "#2b1b17";
    ctx.lineWidth = 4;
    ctx.fillStyle = "#f472b6";
    ctx.fillRect(-47, -4, 94, 15);
    ctx.strokeRect(-47, -4, 94, 15);
  }

  if (isSelected) {
    ctx.strokeStyle = "#ec4899";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(-72, -36, 144, 82);
  }

  ctx.restore();
}

function drawStudioCanvas(hideSelectionBox = false) {
  const canvas = document.getElementById("studioCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;

  ctx.clearRect(0, 0, W, H);

  if (studioState.bgMode === "sky" && CLEAN_IMAGES.bg) {
    ctx.drawImage(CLEAN_IMAGES.bg, 0, 0, W, H);
  } else if (studioState.bgMode === "punk") {
    const tile = 48;
    for (let r = 0; r < H / tile; r++) {
      for (let c = 0; c < W / tile; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#191524" : "#ddd6fe";
        ctx.fillRect(c * tile, r * tile, tile, tile);
      }
    }
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#191524");
    grad.addColorStop(1, "#6d28d9");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.strokeStyle = "#14111d";
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, W - 10, H - 10);

  if (CLEAN_IMAGES.kuromiFace) {
    const img = CLEAN_IMAGES.kuromiFace;
    const drawH = 340;
    const drawW = drawH * (img.width / img.height);
    ctx.drawImage(img, (W - drawW) / 2, 62, drawW, drawH);
  }

  // Tenue sur mesure (déplaçable et redimensionnable)
  drawTailoredOutfit(
    ctx,
    studioState.outfit,
    studioState.outfitOffset,
    !hideSelectionBox && studioState.selectedIdx === -2
  );

  // Accessoires & stickers librement déplaçables
  studioState.stickers.forEach((st, idx) => {
    ctx.save();
    ctx.font = `${st.size}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(st.char, st.x, st.y);

    if (!hideSelectionBox && idx === studioState.selectedIdx) {
      ctx.strokeStyle = "#ec4899";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(st.x - st.size * 0.55, st.y - st.size * 0.55, st.size * 1.1, st.size * 1.1);
    }
    ctx.restore();
  });

  if (studioState.titleText.trim()) {
    ctx.save();
    ctx.fillStyle = "#191524";
    ctx.strokeStyle = "#f472b6";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(50, H - 62, W - 100, 42, 21);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 21px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(studioState.titleText, W / 2, H - 41);
    ctx.restore();
  }
}

function savePosterImage() {
  playSfx("win");
  drawStudioCanvas(true);

  const canvas = document.getElementById("studioCanvas");
  const link = document.createElement("a");
  link.download = "poster-kuromi-edea.png";
  link.href = canvas.toDataURL("image/png");
  link.click();

  drawStudioCanvas(false);

  if (!completedGames.includes("studio")) completedGames.push("studio");
  saveProgress();
}

// Lancement
document.getElementById("homeButton").addEventListener("click", renderHome);
preloadAllImages().then(renderHome);