// =========================================================
// MOTEUR DU JEU RPG — CHRONIQUES DE PANDARIE
// =========================================================

let state = {
  name: "Axxarielle",
  race: "pandaren",
  heroClass: "moine",
  serenity: 50,
  corruption: 0,
  inventory: [],
  quests: ["Enquêter sur la brèche du Temple du Serpent de Jade."],
  flags: {},
  currentNode: "debut",
  puzzleProgress: []
};

let selectedModalItem = null;

// =========================================================
// 1. GESTION DE L'ÉCRAN DE CRÉATION
// =========================================================
document.querySelectorAll("#race-options .option-card").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#race-options .option-card").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    state.race = btn.dataset.race;
  });
});

document.querySelectorAll("#class-options .option-card").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#class-options .option-card").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    state.heroClass = btn.dataset.class;
  });
});

document.getElementById("start-game-btn").addEventListener("click", () => {
  const inputName = document.getElementById("hero-name").value.trim();
  state.name = inputName || "Axxarielle";

  // Objet de départ bonus selon la classe choisie
  if (state.heroClass === "moine" || state.race === "pandaren") {
    addItem("the_brume");
  }

  document.getElementById("creation-screen").classList.remove("active");
  document.getElementById("game-screen").classList.add("active");

  updateCharacterSheet();
  renderNode("debut");
});

// =========================================================
// 2. MISE À JOUR FICHE PERSO, JAUGES & INVENTAIRE
// =========================================================
function clamp(val) {
  return Math.max(0, Math.min(100, val));
}

function addItem(itemId) {
  if (!state.inventory.includes(itemId) && ITEMS_DB[itemId]) {
    state.inventory.push(itemId);
  }
}

function addQuestLog(text) {
  if (text && !state.quests.includes(text)) {
    state.quests.push(text);
  }
}

function updateCharacterSheet() {
  const raceInfo = RACES_DATA[state.race];
  const classInfo = CLASSES_DATA[state.heroClass];

  document.getElementById("ui-avatar").textContent = raceInfo.icon;
  document.getElementById("ui-hero-name").textContent = state.name;
  document.getElementById("ui-hero-subtitle").textContent = `${classInfo.label} ${raceInfo.label} • Niv. 90`;

  state.serenity = clamp(state.serenity);
  state.corruption = clamp(state.corruption);

  document.getElementById("ui-serenity-val").textContent = `${state.serenity}%`;
  document.getElementById("ui-serenity-bar").style.width = `${state.serenity}%`;

  document.getElementById("ui-corruption-val").textContent = `${state.corruption}%`;
  document.getElementById("ui-corruption-bar").style.width = `${state.corruption}%`;

  // Ambiance visuelle corrompue si la jauge Sha monte fort
  if (state.corruption >= 40) {
    document.body.classList.add("sha-corrupted");
  } else {
    document.body.classList.remove("sha-corrupted");
  }

  // Inventaire
  const invContainer = document.getElementById("ui-inventory-list");
  document.getElementById("ui-inv-count").textContent = `${state.inventory.length} / 8`;
  invContainer.innerHTML = "";

  if (state.inventory.length === 0) {
    invContainer.innerHTML = `<div class="empty-bag">Votre sac est vide pour le moment.</div>`;
  } else {
    state.inventory.forEach((id) => {
      const item = ITEMS_DB[id];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `inv-item-btn ${item.quality}`;
      btn.innerHTML = `<span>${item.icon}</span><span>${item.name}</span>`;
      btn.addEventListener("click", () => openItemModal(item));
      invContainer.appendChild(btn);
    });
  }

  // Journal de quête
  const questEl = document.getElementById("ui-quest-log");
  questEl.innerHTML = state.quests.map((q) => `<li>${q}</li>`).join("");
}

// =========================================================
// 3. MODALE D'INSPECTION & UTILISATION D'OBJET
// =========================================================
const itemModal = document.getElementById("item-modal");

function openItemModal(item) {
  selectedModalItem = item;
  document.getElementById("modal-item-icon").textContent = item.icon;
  const nameEl = document.getElementById("modal-item-name");
  nameEl.textContent = item.name;
  nameEl.className = `quality-${item.quality}`;

  document.getElementById("modal-item-type").textContent = item.type;
  document.getElementById("modal-item-desc").textContent = item.desc;
  document.getElementById("modal-item-flavor").textContent = item.flavor;
  itemModal.classList.remove("hidden");
}

document.getElementById("modal-close-btn").addEventListener("click", () => {
  itemModal.classList.add("hidden");
});

document.getElementById("modal-use-btn").addEventListener("click", () => {
  itemModal.classList.add("hidden");
  if (!selectedModalItem) return;

  const node = STORY_NODES[state.currentNode];
  const handlers = node.useItem || {};
  const action = handlers[selectedModalItem.id];

  if (action) {
    if (action.giveItem) addItem(action.giveItem);
    if (action.serenity) state.serenity += action.serenity;
    if (action.corruption) state.corruption += action.corruption;
    updateCharacterSheet();
    renderNode(action.next || state.currentNode, action.feedback, false);
  } else {
    showFeedback(`Vous examinez [${selectedModalItem.name}], mais cet objet n'a pas d'utilité particulière ici.`, true);
  }
});

function showFeedback(message, isWarning = false) {
  const box = document.getElementById("ui-feedback-box");
  if (!message) {
    box.classList.add("hidden");
    return;
  }
  box.textContent = message;
  box.className = isWarning ? "feedback-box warning" : "feedback-box";
}

// =========================================================
// 4. RENDU DES SCÈNES, ÉNIGMES & CHOIX
// =========================================================
function renderNode(nodeId, feedbackMsg = null, isWarning = false) {
  if (nodeId === "restart") {
    state = {
      name: state.name,
      race: state.race,
      heroClass: state.heroClass,
      serenity: 50,
      corruption: 0,
      inventory: [],
      quests: ["Enquêter sur la brèche du Temple du Serpent de Jade."],
      flags: {},
      currentNode: "debut",
      puzzleProgress: []
    };
    document.body.classList.remove("sha-corrupted");
    document.getElementById("game-screen").classList.remove("active");
    document.getElementById("creation-screen").classList.add("active");
    return;
  }

  state.currentNode = nodeId;
  state.puzzleProgress = [];
  const node = STORY_NODES[nodeId];

  document.getElementById("ui-act-label").textContent = node.act;
  document.getElementById("ui-scene-title").textContent = node.title;
  showFeedback(feedbackMsg, isWarning);

  // Texte narratif
  const paragraphs = node.text(state);
  let html = paragraphs.map((p) => `<p>${p}</p>`).join("");

  if (node.isEnding) {
    if (node.isCorruptedEnding) document.body.classList.add("sha-corrupted");
    html += `
      <div class="ending-card">
        <h2>${node.endingTitle}</h2>
        <p><strong>Bilan final :</strong> Sérénité ${state.serenity}% • Corruption Sha ${state.corruption}%</p>
        <div class="calendar-reward">
          <strong>🎁 Surprise du Calendrier de l'Avent :</strong><br/>
          ${SECRET_CALENDAR_REWARD}
        </div>
      </div>
    `;
  }

  document.getElementById("ui-story-text").innerHTML = html;

  // Gestion d'énigme interactive (si présente sur le lieu)
  const puzzleBox = document.getElementById("ui-puzzle-box");
  const puzzleData = node.puzzle ? node.puzzle(state) : null;

  if (puzzleData) {
    puzzleBox.classList.remove("hidden");
    puzzleBox.innerHTML = `
      <h3>${puzzleData.title}</h3>
      <p>${puzzleData.prompt}</p>
      <div class="rune-buttons" id="puzzle-btns"></div>
      <div class="rune-sequence-display" id="puzzle-seq">Séquence actuelle : (aucune)</div>
    `;

    const btnWrap = document.getElementById("puzzle-btns");
    puzzleData.options.forEach((opt) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "rune-btn";
      b.textContent = opt.label;
      b.addEventListener("click", () => handlePuzzleClick(opt, puzzleData));
      btnWrap.appendChild(b);
    });
  } else {
    puzzleBox.classList.add("hidden");
    puzzleBox.innerHTML = "";
  }

  // Choix narratifs
  const choicesList = document.getElementById("ui-choices-list");
  choicesList.innerHTML = "";

  node.choices.forEach((choice) => {
    if (choice.condition && !choice.condition(state)) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn";
    if (choice.tag && choice.tag.includes("Corruption")) btn.classList.add("sha-tag");
    else if (choice.tag) btn.classList.add("special-tag");

    btn.innerHTML = `
      <span style="flex:1">${choice.text}</span>
      ${choice.tag ? `<span class="tag-pill">${choice.tag}</span>` : ""}
    `;

    btn.addEventListener("click", () => {
      if (choice.effect) {
        if (choice.effect.serenity) state.serenity += choice.effect.serenity;
        if (choice.effect.corruption) state.corruption += choice.effect.corruption;
        if (choice.effect.item) addItem(choice.effect.item);
        if (choice.effect.quest) addQuestLog(choice.effect.quest);
        if (choice.effect.flag) state.flags[choice.effect.flag] = true;
      }
      updateCharacterSheet();
      renderNode(choice.next);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    choicesList.appendChild(btn);
  });

  updateCharacterSheet();
}

function handlePuzzleClick(option, puzzleData) {
  state.puzzleProgress.push(option.id);
  const seqEl = document.getElementById("puzzle-seq");
  seqEl.textContent = `Séquence : ${state.puzzleProgress.join(" ➔ ").toUpperCase()}`;

  const idx = state.puzzleProgress.length - 1;
  if (state.puzzleProgress[idx] !== puzzleData.solution[idx]) {
    state.puzzleProgress = [];
    seqEl.textContent = "❌ Mauvais ordre ! Les statues s'éteignent. Recommencez.";
    return;
  }

  if (state.puzzleProgress.length === puzzleData.solution.length) {
    if (puzzleData.onSolve.item) addItem(puzzleData.onSolve.item);
    if (puzzleData.onSolve.serenity) state.serenity += puzzleData.onSolve.serenity;
    updateCharacterSheet();
    renderNode(state.currentNode, puzzleData.onSolve.feedback, false);
  }
}

// =========================================================
// 5. PARTICULES D'AMBIANCE (BRUME DE JADE / OMBRE SHA)
// =========================================================
const canvas = document.getElementById("ambient-canvas");
const ctx = canvas.getContext("2d");
let motes = [];

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

for (let i = 0; i < 55; i++) {
  motes.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2.4 + 0.8,
    vx: (Math.random() - 0.5) * 0.35,
    vy: -(Math.random() * 0.4 + 0.15),
    a: Math.random()
  });
}

function drawMotes() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const corrupted = document.body.classList.contains("sha-corrupted");
  motes.forEach((m) => {
    m.x += m.vx;
    m.y += m.vy;
    if (m.y < -10) {
      m.y = canvas.height + 10;
      m.x = Math.random() * canvas.width;
    }
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fillStyle = corrupted
      ? `rgba(180, 90, 255, ${m.a * 0.55})`
      : `rgba(0, 215, 160, ${m.a * 0.45})`;
    ctx.fill();
  });
  requestAnimationFrame(drawMotes);
}
drawMotes();