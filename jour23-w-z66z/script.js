document.addEventListener("DOMContentLoaded", () => {
  const sceneBg = document.getElementById("sceneBg");
  const parallaxStage = document.getElementById("parallaxStage");
  const hotspotsLayer = document.getElementById("hotspotsLayer");
  const ambientCanvas = document.getElementById("ambientCanvas");
  const actx = ambientCanvas ? ambientCanvas.getContext("2d") : null;

  const narrativeStrip = document.getElementById("narrativeStrip");
  const worldChapter = document.getElementById("worldChapter");
  const worldName = document.getElementById("worldName");
  const speakerTag = document.getElementById("speakerTag");
  const dialogueText = document.getElementById("dialogueText");
  const primaryActionBtn = document.getElementById("primaryActionBtn");
  const invItems = document.getElementById("invItems");
  const fragmentsTrack = document.getElementById("fragmentsTrack");

  const puzzleModal = document.getElementById("puzzleModal");
  const puzzleKicker = document.getElementById("puzzleKicker");
  const puzzleTitle = document.getElementById("puzzleTitle");
  const puzzleBody = document.getElementById("puzzleBody");
  const puzzleFeedback = document.getElementById("puzzleFeedback");
  const closePuzzleBtn = document.getElementById("closePuzzleBtn");
  const resetBtn = document.getElementById("resetBtn");

  const heroImg = document.getElementById("heroImg");
  const heroFallbackSvg = document.getElementById("heroFallbackSvg");
  if (heroImg && heroFallbackSvg) {
    heroImg.addEventListener("load", () => {
      heroImg.classList.remove("hidden");
      heroFallbackSvg.classList.add("hidden");
    });
    heroImg.addEventListener("error", () => {
      heroImg.classList.add("hidden");
      heroFallbackSvg.classList.remove("hidden");
    });
  }

  // Overlay noir pailleté central pour les transitions narratives
  const transitionOverlay = document.createElement("div");
  transitionOverlay.id = "transitionOverlay";
  transitionOverlay.className = "transition-overlay hidden";
  transitionOverlay.innerHTML = `
    <canvas id="sparkleCanvas" class="sparkle-canvas"></canvas>
    <div class="transition-box">
      <span class="transition-kicker" id="transitionKicker"></span>
      <p class="transition-story" id="transitionStory"></p>
      <button type="button" class="primary-action-btn" id="transitionContinueBtn">Continuer</button>
    </div>
  `;
  document.body.appendChild(transitionOverlay);

  const sparkleCanvas = document.getElementById("sparkleCanvas");
  const sctx = sparkleCanvas ? sparkleCanvas.getContext("2d") : null;
  const transitionKicker = document.getElementById("transitionKicker");
  const transitionStory = document.getElementById("transitionStory");
  const transitionContinueBtn = document.getElementById("transitionContinueBtn");

  let onTransitionContinue = null;

  function showSparkleTransition(kicker, storyText, onDone) {
    if (!transitionOverlay) return;
    transitionKicker.textContent = kicker;
    transitionStory.textContent = storyText;
    onTransitionContinue = onDone;
    transitionOverlay.classList.remove("hidden");
    resizeSparkles();
  }

  function hideSparkleTransition() {
    if (!transitionOverlay) return;
    transitionOverlay.classList.add("hidden");
    const cb = onTransitionContinue;
    onTransitionContinue = null;
    if (typeof cb === "function") cb();
  }

  if (transitionContinueBtn) {
    transitionContinueBtn.addEventListener("click", hideSparkleTransition);
  }

  // Les 6 fioles : id 5 (Fiole Améthyste / violette) est la fiole légère
  const VIALS = [
    { id: 1, label: "Fiole Ambrée", img: "assets/capsule1.jpg" },
    { id: 2, label: "Fiole Rubis", img: "assets/capsule2.jpg" },
    { id: 3, label: "Fiole Saphir", img: "assets/capsule3.jpg" },
    { id: 4, label: "Fiole Émeraude", img: "assets/capsule4.jpg" },
    { id: 5, label: "Fiole Améthyste", img: "assets/capsule5.jpg" },
    { id: 6, label: "Fiole Prisme", img: "assets/capsule6.jpg" }
  ];

  const LIGHT_VIAL_ID = 5;

  const gameState = {
    scene: "intro",
    inventory: [],
    solved: {
      atelier: false,
      sanctuaire: false,
      labo: false,
      nexus: false
    },
    codes: {
      genA: 30,
      genB: 30,
      genC: 30,
      ringOuter: 0,
      ringMid: 0,
      ringInner: 0,
      lightVialId: LIGHT_VIAL_ID
    }
  };

  function getVialById(id) {
    return VIALS.find((v) => v.id === id);
  }

  const SCENES = {
    intro: {
      theme: "theme-intro",
      chapter: "ACTE I",
      name: "L'Assoupissement",
      bg: "assets/intro-reve.jpg",
      speaker: "RÉCIT • LE BUREAU DU SOIR",
      text: "Il est tard, la nuit est déjà bien avancée et tu es installé à ton bureau. Alors que tu es tranquillement sur l'ordinateur, la lumière de l'écran s'embrume doucement tandis que le sommeil te gagne. D'un coup, la pièce se dissout dans une douce chaleur : ton esprit vient de basculer dans un rêve hors du commun.",
      ctaLabel: "Basculer dans le rêve",
      ctaAction: () => {
        showSparkleTransition(
          "PASSAGE • VERS L'ATELIER BLINDÉ",
          "La lueur de l'écran laisse place à un lieu rempli de bizarreries étranges. Tu ouvres les yeux au cœur d'un atelier d'ingénierie où un coffre trône à gauche. Coincé ici, ta seule issue est ce coffre qui retient le premier ancrage de ton réveil.",
          () => applySceneState("atelier")
        );
      },
      hotspots: []
    },

    atelier: {
      theme: "theme-atelier",
      chapter: "MONDE I",
      name: "L'Atelier Blindé",
      bg: "assets/monde1-atelier.jpg",
      speaker: "WILLIAM • L'ATELIER BLINDÉ",
      text: "Devant toi se dresse un coffre blindé alimenté par trois générateurs. Tu dois libérer le Fragment d'Ingénierie et franchir la porte vers le monde suivant. Clique sur le coffre à gauche pour équilibrer son énergie.",
      ctaLabel: "Déverrouiller le coffre d'abord",
      ctaAction: () => {
        if (!gameState.solved.atelier) return;
        showSparkleTransition(
          "PASSAGE • VERS LE SANCTUAIRE",
          "Le coffre se déverrouille dans un grondement sourd. La lueur du Fragment d'Ingénierie s'élève et dissout les parois d'acier. Tu es aspiré dans un tourbillon doré avant d'atterrir sur les dalles d'un sanctuaire ancien. Pense à garder précieusement les repères que tu croises en chemin.",
          () => applySceneState("sanctuaire")
        );
      },
      hotspots: [
        {
          id: "atelier_vault",
          label: "Coffre à générateurs",
          x: 15,
          y: 42,
          solved: () => gameState.solved.atelier,
          onClick: () => openAtelierPuzzle()
        }
      ]
    },

    sanctuaire: {
      theme: "theme-sanctuaire",
      chapter: "MONDE II",
      name: "Le Sanctuaire des Portails",
      bg: "assets/monde2-sanctuaire.jpg",
      speaker: "WILLIAM • LE SANCTUAIRE",
      text: "Tes yeux s'ouvrent sur une lumière dorée qui pose des rayons sur des grimoires anciens. Au centre, un astrolabe garde le Fragment Astral. Consulte le grimoire puis règle les trois anneaux.",
      ctaLabel: "Fragment Astral requis",
      ctaAction: () => {
        if (!gameState.solved.sanctuaire) return;
        showSparkleTransition(
          "PASSAGE • VERS LE LABORATOIRE QUANTIQUE",
          "Les trois anneaux s'emboîtent parfaitement. Dans un lourd silence, une faille s'ouvre au cœur de la salle et t'aspire vers une étendue d'objets de verre et de titane. Plus tu t'enfonces et plus la pièce devient claire : tu distingues une table de laboratoire où reposent six fioles.",
          () => applySceneState("labo")
        );
      },
      hotspots: [
        {
          id: "sanctuaire_grimoire",
          label: "Grimoire du Sanctuaire",
          x: 24,
          y: 57,
          onClick: () => {
            openInfoModal(
              "GRIMOIRE ANCIEN",
              "La loi des trois cercles",
              "« L'anneau extérieur se fixe à un angle droit. L'anneau médian le dépasse d'un demi-droit mais l'anneau intérieur vaut la moitié de l'extérieur. »"
            );
          }
        },
        {
          id: "sanctuaire_astrolabe",
          label: "Astrolabe à anneaux",
          x: 56,
          y: 48,
          solved: () => gameState.solved.sanctuaire,
          onClick: () => openSanctuairePuzzle()
        }
      ]
    },

    labo: {
      theme: "theme-labo",
      chapter: "MONDE III",
      name: "Le Laboratoire Quantique",
      bg: "assets/monde3-labo.jpg",
      speaker: "WILLIAM • LE LABORATOIRE QUANTIQUE",
      text: "Six fioles de couleurs et de formes différentes reposent sur la paillasse. L'une d'elles est plus légère que les autres et dérègle l'équilibre du monde. Utilise la balance puis désigne la bonne fiole.",
      ctaLabel: "Fragment Quantique requis",
      ctaAction: () => {
        if (!gameState.solved.labo) return;
        showSparkleTransition(
          "PASSAGE • VERS LE NEXUS",
          "Maintenant que la fiole légère est isolée, la chambre quantique se met à vibrer. Les trois fragments d'éveil convergent et t'entraînent à travers l'espace vers une passerelle suspendue : le Nexus.",
          () => applySceneState("nexus")
        );
      },
      hotspots: [
        {
          id: "labo_balance",
          label: "Balance des fioles",
          x: 50,
          y: 54,
          solved: () => gameState.solved.labo,
          onClick: () => openLaboPuzzle()
        }
      ]
    },

    nexus: {
      theme: "theme-nexus",
      chapter: "MONDE IV",
      name: "Le Nexus de l'Éveil",
      bg: "assets/monde4-nexus.jpg",
      speaker: "WILLIAM • LE NEXUS",
      text: "Les trois fragments brillent autour du portail final. Tu comprends que pour rouvrir les yeux dans ta chambre, il faut réunir les trois preuves de ta traversée : la puissance totale de l'atelier, l'angle intérieur de l'astrolabe et le numéro de la fiole légère.",
      ctaLabel: "Portail scellé",
      ctaAction: () => {
        if (!gameState.solved.nexus) return;
        showSparkleTransition(
          "PASSAGE • RETOUR À LA RÉALITÉ",
          "Tu assembles les trois fragments au creux de tes mains et un portail s'illumine d'une lumière chaude. Tu ressens une légère sensation de chute : tes paupières se soulèvent, tu te retrouves devant ton bureau et ton ordinateur tandis que les premiers rayons du soleil percent à l'horizon.",
          () => applySceneState("reveil")
        );
      },
      hotspots: [
        {
          id: "nexus_portal",
          label: "Serrure du Nexus",
          x: 50,
          y: 46,
          solved: () => gameState.solved.nexus,
          onClick: () => openNexusPuzzle()
        }
      ]
    },

    reveil: {
      theme: "theme-intro",
      chapter: "ÉPILOGUE",
      name: "Le Réveil",
      bg: "assets/intro-reve.jpg",
      speaker: "WILLIAM • RÉVEIL ACCOMPLI",
      text: "Le rêve s'est refermé. Tu ne sais pas encore tout à fait où s'arrête le rêve et où commence la réalité. Chaque monde a été traversé par la logique et l'observation, et pourtant tu doutes que cette odyssée n'ait été qu'un songe tant les sensations étaient vives. Les rayons du soleil se renforcent et te ramènent doucement à toi.",
      ctaLabel: "Recommencer l'histoire",
      ctaAction: () => resetGame(),
      hotspots: []
    }
  };

  function giveItem(item) {
    if (!gameState.inventory.some((it) => it.id === item.id)) {
      gameState.inventory.push(item);
      renderInventory();
    }
  }

  function renderInventory() {
    if (!invItems) return;
    if (!gameState.inventory.length) {
      invItems.innerHTML = `<span class="inv-empty">Aucun fragment collecté</span>`;
      return;
    }
    invItems.innerHTML = "";
    for (const item of gameState.inventory) {
      const chip = document.createElement("span");
      chip.className = "inv-chip";
      chip.textContent = item.name;
      invItems.appendChild(chip);
    }
  }

  function renderFragments() {
    if (!fragmentsTrack) return;
    const map = {
      steel: gameState.solved.atelier,
      astral: gameState.solved.sanctuaire,
      quantum: gameState.solved.labo
    };
    fragmentsTrack.querySelectorAll(".frag-dot").forEach((dot) => {
      const k = dot.getAttribute("data-frag");
      dot.classList.toggle("active", Boolean(map[k]));
    });
  }

  function setDialogue(speaker, text) {
    if (speakerTag) speakerTag.textContent = speaker;
    if (dialogueText) dialogueText.textContent = text;
  }

  function isWorldUnlocked(key) {
    return (
      (key === "atelier" && gameState.solved.atelier) ||
      (key === "sanctuaire" && gameState.solved.sanctuaire) ||
      (key === "labo" && gameState.solved.labo) ||
      (key === "nexus" && gameState.solved.nexus)
    );
  }

  function applySceneState(key, customDialogue = null) {
    const s = SCENES[key];
    if (!s) return;
    gameState.scene = key;
    document.body.className = s.theme;
    if (sceneBg) {
      sceneBg.src = s.bg;
      sceneBg.alt = s.name;
    }
    if (worldChapter) worldChapter.textContent = s.chapter;
    if (worldName) worldName.textContent = s.name;

    const unlocked = key === "intro" || key === "reveil" || isWorldUnlocked(key);

    if (narrativeStrip) {
      narrativeStrip.classList.toggle("is-compact-cta", isWorldUnlocked(key) && !customDialogue);
    }

    if (customDialogue) {
      setDialogue(customDialogue.speaker, customDialogue.text);
    } else if (isWorldUnlocked(key)) {
      setDialogue("", "");
    } else {
      setDialogue(s.speaker, s.text);
    }

    if (primaryActionBtn) {
      if (key === "atelier" && gameState.solved.atelier) {
        primaryActionBtn.textContent = "Basculer dans un autre monde";
      } else if (key === "sanctuaire" && gameState.solved.sanctuaire) {
        primaryActionBtn.textContent = "Basculer dans un autre monde";
      } else if (key === "labo" && gameState.solved.labo) {
        primaryActionBtn.textContent = "Basculer dans un autre monde";
      } else if (key === "nexus" && gameState.solved.nexus) {
        primaryActionBtn.textContent = "Revenir à la réalité";
      } else {
        primaryActionBtn.textContent = s.ctaLabel;
      }
      primaryActionBtn.disabled = !unlocked;
    }

    renderHotspots(s.hotspots || []);
    renderFragments();
  }

  function renderHotspots(list) {
    if (!hotspotsLayer) return;
    hotspotsLayer.innerHTML = "";
    for (const hs of list) {
      const btn = document.createElement("button");
      btn.type = "button";
      const isSolved = typeof hs.solved === "function" ? hs.solved() : false;
      btn.className = "hotspot-node" + (isSolved ? " solved" : "");
      btn.style.left = `${hs.x}%`;
      btn.style.top = `${hs.y}%`;
      btn.textContent = hs.label;
      btn.addEventListener("click", hs.onClick);
      hotspotsLayer.appendChild(btn);
    }
  }

  function openModal(kicker, title, htmlContent) {
    if (!puzzleModal) return;
    puzzleKicker.textContent = kicker;
    puzzleTitle.textContent = title;
    puzzleBody.innerHTML = htmlContent;
    puzzleFeedback.textContent = "";
    puzzleModal.classList.remove("hidden");
  }

  function closeModal() {
    if (puzzleModal) puzzleModal.classList.add("hidden");
  }

  function openInfoModal(kicker, title, message) {
    openModal(kicker, title, `<p style="margin:0;line-height:1.65;color:var(--muted);">${message}</p>`);
  }

  // Monde 1 : Coffre unique (Alpha = 20, Beta = 40, Gamma = 60 -> somme = 120)
  function openAtelierPuzzle() {
    if (gameState.solved.atelier) {
      openInfoModal(
        "COFFRE BLINDÉ",
        "Déjà déverrouillé",
        "Le Fragment d'Ingénierie a déjà été extrait. Utilise le bouton en bas pour basculer dans un autre monde."
      );
      return;
    }

    openModal(
      "MONDE I • ÉQUILIBRE ÉNERGÉTIQUE",
      "Déverrouiller le coffre",
      `
        <p style="margin:0 0 12px;font-size:13px;line-height:1.55;color:var(--muted);">
          Note gravée sur le coffre : la charge totale doit atteindre <strong>120 MW</strong>.
          <strong>Bêta</strong> vaut le double d'<strong>Alpha</strong>, et <strong>Gamma</strong> vaut la somme d'<strong>Alpha</strong> et de <strong>Bêta</strong>.
        </p>
        <div class="reactor-grid">
          <div class="reactor-bank">
            <label for="rA">Générateur Alpha</label>
            <div class="reactor-val" id="vA">${gameState.codes.genA} MW</div>
            <input id="rA" type="range" min="10" max="80" step="10" value="${gameState.codes.genA}" />
          </div>
          <div class="reactor-bank">
            <label for="rB">Générateur Bêta</label>
            <div class="reactor-val" id="vB">${gameState.codes.genB} MW</div>
            <input id="rB" type="range" min="10" max="80" step="10" value="${gameState.codes.genB}" />
          </div>
          <div class="reactor-bank">
            <label for="rC">Générateur Gamma</label>
            <div class="reactor-val" id="vC">${gameState.codes.genC} MW</div>
            <input id="rC" type="range" min="10" max="80" step="10" value="${gameState.codes.genC}" />
          </div>
        </div>
        <div class="action-row">
          <button type="button" class="primary-action-btn" id="checkAtelierBtn">Engager le verrou</button>
        </div>
      `
    );

    const rA = document.getElementById("rA");
    const rB = document.getElementById("rB");
    const rC = document.getElementById("rC");

    const syncLabels = () => {
      gameState.codes.genA = Number(rA.value);
      gameState.codes.genB = Number(rB.value);
      gameState.codes.genC = Number(rC.value);
      document.getElementById("vA").textContent = `${gameState.codes.genA} MW`;
      document.getElementById("vB").textContent = `${gameState.codes.genB} MW`;
      document.getElementById("vC").textContent = `${gameState.codes.genC} MW`;
    };

    rA.addEventListener("input", syncLabels);
    rB.addEventListener("input", syncLabels);
    rC.addEventListener("input", syncLabels);

    document.getElementById("checkAtelierBtn").addEventListener("click", () => {
      const a = gameState.codes.genA;
      const b = gameState.codes.genB;
      const c = gameState.codes.genC;
      const total = a + b + c;

      if (total === 120 && b === a * 2 && c === a + b) {
        gameState.solved.atelier = true;
        giveItem({ id: "frag_steel", name: "Fragment d'Ingénierie" });
        closeModal();
        applySceneState("atelier");
      } else {
        puzzleFeedback.textContent = `Total actuel : ${total} MW. Vérifie les relations entre Alpha, Bêta et Gamma.`;
      }
    });
  }

  // Monde 2 : Astrolabe (cibles déduites via le grimoire : 90° / 135° / 45°)
  function openSanctuairePuzzle() {
    if (gameState.solved.sanctuaire) {
      openInfoModal(
        "ASTROLABE CÉLESTE",
        "Alignement validé",
        "Le Fragment Astral est déjà récupéré. Utilise le bouton en bas pour basculer dans un autre monde."
      );
      return;
    }

    function drawAstrolabe() {
      const { ringOuter, ringMid, ringInner } = gameState.codes;
      openModal(
        "MONDE II • ASTROLABE",
        "Régler les trois anneaux",
        `
          <p style="margin:0 0 12px;font-size:13px;line-height:1.55;color:var(--muted);">
            Déduis la position de chaque anneau à partir du grimoire (chaque clic ajoute <strong>45°</strong>).
          </p>
          <div class="astrolabe-stage">
            <div class="astrolabe-wheel">
              <div class="ring-layer ring-outer" style="--deg:${ringOuter}deg"><span class="ring-marker"></span></div>
              <div class="ring-layer ring-mid" style="--deg:${ringMid}deg"><span class="ring-marker"></span></div>
              <div class="ring-layer ring-inner" style="--deg:${ringInner}deg"><span class="ring-marker"></span></div>
            </div>
            <div class="ring-controls">
              <button type="button" class="ghost-btn" id="rotOuter">Extérieur : ${ringOuter}°</button>
              <button type="button" class="ghost-btn" id="rotMid">Médian : ${ringMid}°</button>
              <button type="button" class="ghost-btn" id="rotInner">Intérieur : ${ringInner}°</button>
            </div>
            <button type="button" class="primary-action-btn" id="checkAstroBtn">Vérifier l'alignement</button>
          </div>
        `
      );

      document.getElementById("rotOuter").addEventListener("click", () => {
        gameState.codes.ringOuter = (gameState.codes.ringOuter + 45) % 360;
        drawAstrolabe();
      });
      document.getElementById("rotMid").addEventListener("click", () => {
        gameState.codes.ringMid = (gameState.codes.ringMid + 45) % 360;
        drawAstrolabe();
      });
      document.getElementById("rotInner").addEventListener("click", () => {
        gameState.codes.ringInner = (gameState.codes.ringInner + 45) % 360;
        drawAstrolabe();
      });

      document.getElementById("checkAstroBtn").addEventListener("click", () => {
        const o = gameState.codes.ringOuter;
        const m = gameState.codes.ringMid;
        const i = gameState.codes.ringInner;

        if (o === 90 && m === 135 && i === 45) {
          gameState.solved.sanctuaire = true;
          giveItem({ id: "frag_astral", name: "Fragment Astral" });
          closeModal();
          applySceneState("sanctuaire");
        } else {
          puzzleFeedback.textContent = "L'astrolabe vibre sans s'ouvrir : relis la loi des trois cercles dans le grimoire.";
        }
      });
    }

    drawAstrolabe();
  }

  // Monde 3 : Balance des 6 fioles illustrées (fiole 5 = Fiole Améthyste plus légère)
  function openLaboPuzzle() {
    if (gameState.solved.labo) {
      openInfoModal(
        "BALANCE DES FIOLES",
        "Fiole légère identifiée",
        "Le Fragment Quantique est déjà récupéré. Utilise le bouton en bas pour basculer dans un autre monde."
      );
      return;
    }

    const leftPan = [];
    const rightPan = [];
    let weighingsLeft = 3;
    let hasWeighedOnce = false;
    let selectedVialId = null;

    function getWeight(id) {
      return id === gameState.codes.lightVialId ? 9 : 10;
    }

    function renderVialBadge(id) {
      const v = getVialById(id);
      if (!v) return "";
      return `
        <span class="vial-chip">
          <img src="${v.img}" alt="${v.label}" />
          <span>${v.label}</span>
        </span>
      `;
    }

    function renderScale() {
      openModal(
        "MONDE III • PESÉE QUANTIQUE",
        "Trouver la fiole la plus légère",
        `
          <p style="margin:0 0 12px;font-size:13px;line-height:1.55;color:var(--muted);">
            Pesées restantes : <strong id="weighCount">${weighingsLeft}</strong>. Place des fioles sur les plateaux et clique sur <strong>Peser</strong> avant de désigner la fiole la plus légère.
          </p>
          <div class="scale-tray-row">
            <div class="scale-pan" id="leftPan">
              ${leftPan.length ? leftPan.map(renderVialBadge).join("") : `<span class="inv-empty">Plateau gauche</span>`}
            </div>
            <div class="scale-vs">BAL</div>
            <div class="scale-pan" id="rightPan">
              ${rightPan.length ? rightPan.map(renderVialBadge).join("") : `<span class="inv-empty">Plateau droit</span>`}
            </div>
          </div>
          <div class="vial-pool">
            ${VIALS.map(
              (v) => `
                <button type="button" class="vial-card ${selectedVialId === v.id ? "is-selected" : ""}" data-vid="${v.id}">
                  <img src="${v.img}" alt="${v.label}" />
                  <span>${v.label}</span>
                </button>
              `
            ).join("")}
          </div>
          <div class="action-row">
            <button type="button" class="ghost-btn" id="toLeftBtn">Vers Gauche</button>
            <button type="button" class="ghost-btn" id="toRightBtn">Vers Droite</button>
            <button type="button" class="ghost-btn" id="clearPansBtn">Vider plateaux</button>
            <button type="button" class="ghost-btn" id="weighBtn">Peser</button>
            <button type="button" class="primary-action-btn" id="confirmLightBtn">Désigner la plus légère</button>
          </div>
        `
      );

      document.querySelectorAll(".vial-card").forEach((card) => {
        card.addEventListener("click", () => {
          selectedVialId = Number(card.getAttribute("data-vid"));
          renderScale();
        });
      });

      document.getElementById("toLeftBtn").addEventListener("click", () => {
        if (!selectedVialId) return;
        const iR = rightPan.indexOf(selectedVialId);
        if (iR >= 0) rightPan.splice(iR, 1);
        if (!leftPan.includes(selectedVialId)) leftPan.push(selectedVialId);
        renderScale();
      });

      document.getElementById("toRightBtn").addEventListener("click", () => {
        if (!selectedVialId) return;
        const iL = leftPan.indexOf(selectedVialId);
        if (iL >= 0) leftPan.splice(iL, 1);
        if (!rightPan.includes(selectedVialId)) rightPan.push(selectedVialId);
        renderScale();
      });

      document.getElementById("clearPansBtn").addEventListener("click", () => {
        leftPan.length = 0;
        rightPan.length = 0;
        renderScale();
      });

      document.getElementById("weighBtn").addEventListener("click", () => {
        if (!leftPan.length || !rightPan.length) {
          puzzleFeedback.textContent = "Ajoute au moins une fiole sur chaque plateau avant de peser.";
          return;
        }
        if (weighingsLeft <= 0) {
          puzzleFeedback.textContent = "Tu as utilisé tes 3 pesées : désigne la fiole la plus légère.";
          return;
        }
        weighingsLeft--;
        hasWeighedOnce = true;
        const wL = leftPan.reduce((s, id) => s + getWeight(id), 0);
        const wR = rightPan.reduce((s, id) => s + getWeight(id), 0);
        const countEl = document.getElementById("weighCount");
        if (countEl) countEl.textContent = String(weighingsLeft);

        if (wL < wR) {
          puzzleFeedback.textContent = "Le plateau GAUCHE est plus léger.";
        } else if (wR < wL) {
          puzzleFeedback.textContent = "Le plateau DROIT est plus léger.";
        } else {
          puzzleFeedback.textContent = "Les deux plateaux ont la même masse.";
        }
      });

      document.getElementById("confirmLightBtn").addEventListener("click", () => {
        if (!hasWeighedOnce) {
          puzzleFeedback.textContent = "Effectue d'abord au moins une pesée sur la balance.";
          return;
        }
        if (!selectedVialId) {
          puzzleFeedback.textContent = "Clique d'abord sur une fiole pour la sélectionner.";
          return;
        }
        const chosenVial = getVialById(selectedVialId);
        if (selectedVialId === gameState.codes.lightVialId) {
          gameState.solved.labo = true;
          giveItem({ id: "frag_quantum", name: "Fragment Quantique" });
          closeModal();
          applySceneState("labo");
        } else {
          puzzleFeedback.textContent = `La ${chosenVial.label} n'est pas la plus légère.`;
        }
      });
    }

    renderScale();
  }

  // Monde 4 : Nexus final (120 MW, 45°, numéro 5 pour la Fiole Améthyste)
  function openNexusPuzzle() {
    if (gameState.solved.nexus) {
      openInfoModal(
        "SERRURE DU NEXUS",
        "Portail ouvert",
        "Les trois fragments sont assemblés. Clique sur « Revenir à la réalité » en bas pour déclencher le passage."
      );
      return;
    }

    openModal(
      "MONDE IV • CONVERGENCE",
      "Ouvrir le portail du réveil",
      `
        <p style="margin:0 0 12px;font-size:13px;line-height:1.55;color:var(--muted);">
          Renseigne la puissance totale du coffre de l'atelier, l'angle de l'anneau intérieur de l'astrolabe, et le numéro de la fiole légère (de 1 à 6).
        </p>
        <div class="nexus-inputs">
          <div class="nexus-field">
            <label for="nxAtelier">Puissance totale (MW)</label>
            <input id="nxAtelier" type="number" placeholder="MW" />
          </div>
          <div class="nexus-field">
            <label for="nxAstro">Anneau intérieur (°)</label>
            <input id="nxAstro" type="number" placeholder="degrés" />
          </div>
          <div class="nexus-field">
            <label for="nxVial">Fiole légère (1-6)</label>
            <input id="nxVial" type="number" min="1" max="6" placeholder="1 à 6" />
          </div>
        </div>
        <div class="action-row">
          <button type="button" class="primary-action-btn" id="unlockNexusBtn">Déverrouiller le portail</button>
        </div>
      `
    );

    document.getElementById("unlockNexusBtn").addEventListener("click", () => {
      const a = Number(document.getElementById("nxAtelier").value);
      const b = Number(document.getElementById("nxAstro").value);
      const c = Number(document.getElementById("nxVial").value);

      if (a === 120 && b === 45 && c === gameState.codes.lightVialId) {
        gameState.solved.nexus = true;
        closeModal();
        applySceneState("nexus");
      } else {
        puzzleFeedback.textContent = "Au moins une valeur ne correspond pas à ce que tu as résolu.";
      }
    });
  }

  function resetGame() {
    closeModal();
    if (transitionOverlay) transitionOverlay.classList.add("hidden");
    onTransitionContinue = null;
    gameState.inventory = [];
    gameState.solved = { atelier: false, sanctuaire: false, labo: false, nexus: false };
    gameState.codes.genA = 30;
    gameState.codes.genB = 30;
    gameState.codes.genC = 30;
    gameState.codes.ringOuter = 0;
    gameState.codes.ringMid = 0;
    gameState.codes.ringInner = 0;
    gameState.codes.lightVialId = LIGHT_VIAL_ID;
    renderInventory();
    applySceneState("intro");
  }

  if (closePuzzleBtn) closePuzzleBtn.addEventListener("click", closeModal);
  if (puzzleModal) {
    puzzleModal.addEventListener("click", (e) => {
      if (e.target === puzzleModal) closeModal();
    });
  }
  if (primaryActionBtn) {
    primaryActionBtn.addEventListener("click", () => {
      const s = SCENES[gameState.scene];
      if (s && typeof s.ctaAction === "function") s.ctaAction();
    });
  }
  if (resetBtn) resetBtn.addEventListener("click", resetGame);

  window.addEventListener("pointermove", (e) => {
    if (!parallaxStage) return;
    const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * -18;
    const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * -14;
    parallaxStage.style.setProperty("--px", `${nx.toFixed(1)}px`);
    parallaxStage.style.setProperty("--py", `${ny.toFixed(1)}px`);
  });

  const sparkles = Array.from({ length: 75 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.8 + Math.random() * 2.4,
    phase: Math.random() * Math.PI * 2,
    speed: 0.015 + Math.random() * 0.025,
    vy: -0.00015 - Math.random() * 0.00025
  }));

  function resizeSparkles() {
    if (!sparkleCanvas) return;
    sparkleCanvas.width = window.innerWidth;
    sparkleCanvas.height = window.innerHeight;
  }

  function stepSparkles() {
    if (sparkleCanvas && sctx && !transitionOverlay.classList.contains("hidden")) {
      const w = sparkleCanvas.width;
      const h = sparkleCanvas.height;
      sctx.fillStyle = "rgba(5, 4, 6, 0.28)";
      sctx.fillRect(0, 0, w, h);

      for (const sp of sparkles) {
        sp.phase += sp.speed;
        sp.y += sp.vy;
        if (sp.y < 0) sp.y = 1;
        const alpha = 0.2 + 0.8 * Math.abs(Math.sin(sp.phase));
        sctx.fillStyle = `rgba(245, 210, 140, ${alpha.toFixed(3)})`;
        sctx.beginPath();
        sctx.arc(sp.x * w, sp.y * h, sp.r, 0, Math.PI * 2);
        sctx.fill();
      }
    }
    requestAnimationFrame(stepSparkles);
  }

  const motes = Array.from({ length: 42 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1 + Math.random() * 2.2,
    vx: (Math.random() - 0.5) * 0.00018,
    vy: -0.00012 - Math.random() * 0.00022,
    alpha: 0.15 + Math.random() * 0.45
  }));

  function resizeAmbient() {
    if (!ambientCanvas) return;
    ambientCanvas.width = window.innerWidth;
    ambientCanvas.height = window.innerHeight;
  }

  function stepAmbient() {
    if (ambientCanvas && actx) {
      const w = ambientCanvas.width;
      const h = ambientCanvas.height;
      actx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < 0) m.y = 1;
        if (m.x < 0) m.x = 1;
        if (m.x > 1) m.x = 0;

        actx.fillStyle = `rgba(247, 239, 228, ${m.alpha})`;
        actx.beginPath();
        actx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        actx.fill();
      }
    }
    requestAnimationFrame(stepAmbient);
  }

  window.addEventListener("resize", () => {
    resizeAmbient();
    resizeSparkles();
  });
  resizeAmbient();
  resizeSparkles();
  stepAmbient();
  stepSparkles();
  renderInventory();
  applySceneState("intro");
});