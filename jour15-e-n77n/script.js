document.addEventListener("DOMContentLoaded", () => {
  const launchScreen = document.getElementById("launchScreen");
  const spaceApp = document.getElementById("spaceApp");
  const launchBtn = document.getElementById("launchBtn");
  const launchStatus = document.getElementById("launchStatus");
  const chartOverlay = document.getElementById("chartOverlay");

  const WORLDS = {
    rings: {
      key: "rings",
      label: "ANNEAUX DE KRONOS",
      title: "Planète à Anneaux",
      orbitImg: "assets/planet-c4.jpg",
      surfaceImg: "assets/sol-anneaux.jpg",
      orbitDesc: "La planète à anneaux brille dans l'espace. Pose-toi à sa surface ou lance son mot mêlé.",
      surfaceDesc: "L'atterrissage a été un peu secoué ! Retrouve les 10 pièces du vaisseau dans le mot mêlé.",
      game: {
        id: "wordsearch",
        name: "Pièces du Vaisseau (Mot Mêlé)",
        preview: "Atterrissage secoué : retrouve 10 pièces du vaisseau !",
        summary: "Grille aléatoire à chaque partie avec 10 mots de pièces du vaisseau.",
        rules: "Glisse le clic ou le doigt sur les lettres pour entourer chacun des 10 mots cachés."
      }
    },
    ice: {
      key: "ice",
      label: "PLANÈTE DE GLACE",
      title: "Planète Bleue (Glace)",
      orbitImg: "assets/planete-bleue.jpg",
      surfaceImg: "assets/sol-glace.jpg",
      orbitDesc: "Un monde bleu glacé t'attend. Pose-toi sur la glace ou joue au jeu des gemmes.",
      surfaceDesc: "Sur la surface glacée, aligne 3 gemmes identiques ou plus pour récolter 20 gemmes.",
      game: {
        id: "gems",
        name: "Gemmes de Glace (3+)",
        preview: "Aligne 3 gemmes ou plus et récolte 20 gemmes !",
        summary: "Glisse ou clique entre deux gemmes voisines pour aligner 3 symboles ou plus.",
        rules: "Échange deux gemmes côte à côte pour aligner au moins 3 symboles identiques. Objectif : 20 gemmes."
      }
    },
    sand: {
      key: "sand",
      label: "PLANÈTE JAUNE",
      title: "Planète Désertique Jaune",
      orbitImg: "assets/planete-chaude.jpg",
      surfaceImg: "assets/sol-chaud.jpg",
      orbitDesc: "Un désert chaud s'étend sous l'orbite. Pose-toi sur le sable ou lance la course des dunes.",
      surfaceDesc: "Sur les dunes chaudes, le temps est compté et la vitesse augmente !",
      game: {
        id: "dunes",
        name: "Course des Dunes",
        preview: "Ramasse les soleils d'or, évite les rochers (45s & vitesse croissante) !",
        summary: "Un défi de 45 secondes où la vitesse monte progressivement.",
        rules: "Attrape les soleils dorés (+10 pts) et évite les rochers pendant 45 secondes."
      }
    },
    jupiter: {
      key: "jupiter",
      label: "JUPITER",
      title: "Planète Tempête (Jupiter)",
      orbitImg: "assets/planete-tempete.jpg",
      surfaceImg: "assets/sol-jupiter.jpg",
      orbitDesc: "Les bandes nuageuses de Jupiter tourbillonnent. Teste tes connaissances en Vrai ou Faux.",
      surfaceDesc: "Au cœur de Jupiter : 10 questions Vrai ou Faux tirées au sort parmi 30 questions.",
      game: {
        id: "jupiterQuiz",
        name: "Quiz Jupiter — Vrai ou Faux",
        preview: "10 questions Vrai ou Faux tirées au sort avec explications !",
        summary: "Réponds Vrai ou Faux et découvre l'explication lorsque c'est faux.",
        rules: "Réponds à 10 questions tirées au sort sur Jupiter. Les explications s'affichent après chaque réponse."
      }
    },
    sun: {
      key: "sun",
      label: "SOLEIL (HÉLIOS)",
      title: "Étoile Solaire",
      orbitImg: "assets/star-d2.jpg",
      surfaceImg: "",
      orbitDesc: "Face à l'étoile, choisis Soleil ou Lune et gagne 3 manches au morpion contre l'ordinateur !",
      surfaceDesc: "",
      game: {
        id: "morpion",
        name: "Morpion Soleil vs Lune",
        preview: "Choisis Soleil ou Lune et gagne en 3 parties gagnantes !",
        summary: "Affronte l'ordinateur en 3 manches gagnantes avec des pions Soleil et Lune.",
        rules: "Choisis ton pion (Soleil ou Lune). Le premier à gagner 3 manches remporte le défi !"
      }
    }
  };

  const JUPITER_QUESTIONS = [
    { q: "Jupiter est la 5e planète du Système solaire en partant du Soleil.", ans: true, exp: "" },
    { q: "On peut faire entrer environ 50 Terres dans Jupiter.", ans: false, exp: "Faux : en volume, on peut faire entrer environ 1 300 Terres dans Jupiter !" },
    { q: "Jupiter est une planète tellurique avec un sol rocheux solide comme Mars.", ans: false, exp: "Faux : Jupiter est une géante gazeuse composée surtout d'hydrogène et d'hélium, sans surface solide." },
    { q: "C'est la ceinture de Kuiper qui sépare Mars et Jupiter.", ans: false, exp: "Faux : c'est la ceinture principale d'astéroïdes qui se trouve entre Mars et Jupiter." },
    { q: "La Grande Tache rouge est un gigantesque anticyclone observable depuis des siècles.", ans: true, exp: "" },
    { q: "Une journée sur Jupiter dure environ 24 heures comme sur Terre.", ans: false, exp: "Faux : un jour sur Jupiter dure un peu moins de 10 heures." },
    { q: "Jupiter possède des anneaux, mais ils sont fins et sombres.", ans: true, exp: "" },
    { q: "Jupiter est la planète la plus chaude du Système solaire.", ans: false, exp: "Faux : c'est Vénus la plus chaude à cause de son effet de serre extrême." },
    { q: "Les bandes claires et sombres de Jupiter sont des zones et ceintures nuageuses poussées par des vents.", ans: true, exp: "" },
    { q: "L'atmosphère de Jupiter est formée surtout d'hydrogène et d'hélium.", ans: true, exp: "" },
    { q: "Jupiter n'a qu'une seule lune comme la Terre.", ans: false, exp: "Faux : Jupiter possède des dizaines de lunes connues." },
    { q: "Io, Europe, Ganymède et Callisto sont appelées les lunes galiléennes.", ans: true, exp: "" },
    { q: "Ganymède est plus petite que notre Lune.", ans: false, exp: "Faux : Ganymède est la plus grande lune du Système solaire, plus grande même que Mercure." },
    { q: "Europe cache un vaste océan d'eau liquide sous sa croûte de glace.", ans: true, exp: "" },
    { q: "Io est un monde glacé et très calme géologiquement.", ans: false, exp: "Faux : Io est l'astre le plus volcanique du Système solaire." },
    { q: "La sonde Juno est en orbite autour de Jupiter.", ans: true, exp: "" },
    { q: "Aucune sonde spatiale n'a jamais visité Jupiter.", ans: false, exp: "Faux : plusieurs sondes (Voyager, Galileo, Juno...) ont déjà exploré Jupiter." },
    { q: "La gravité au sommet des nuages de Jupiter est environ 2,5 fois plus forte que sur Terre.", ans: true, exp: "" },
    { q: "Jupiter a une masse presque égale à celle du Soleil.", ans: false, exp: "Faux : le Soleil est environ 1 000 fois plus massif que Jupiter." },
    { q: "Sous forte pression interne, l'hydrogène peut se comporter comme de l'hydrogène métallique.", ans: true, exp: "" },
    { q: "Jupiter possède de puissantes aurores polaires.", ans: true, exp: "" },
    { q: "Une année sur Jupiter dure moins d'une année terrestre.", ans: false, exp: "Faux : une année jovienne dure près de 12 années terrestres." },
    { q: "Les vents dans les courants-jets de Jupiter peuvent atteindre plusieurs centaines de km/h.", ans: true, exp: "" },
    { q: "Jupiter brille par sa propre lumière comme une étoile.", ans: false, exp: "Faux : elle brille surtout en reflétant la lumière du Soleil." },
    { q: "Jupiter possède un champ magnétique gigantesque, bien plus puissant que celui de la Terre.", ans: true, exp: "" },
    { q: "La Grande Tache rouge est une montagne posée sur un sol solide.", ans: false, exp: "Faux : c'est un gigantesque tourbillon atmosphérique." },
    { q: "Jupiter est la planète la plus proche du Soleil.", ans: false, exp: "Faux : la plus proche du Soleil est Mercure ; Jupiter est la 5e." },
    { q: "Les nuages colorés de Jupiter forment des bandes parallèles à son équateur.", ans: true, exp: "" },
    { q: "Europe a une surface brûlante couverte de lave en fusion.", ans: false, exp: "Faux : Europe est recouverte d'une croûte de glace d'eau striée de fractures." },
    { q: "Jupiter est la planète la plus massive du Système solaire.", ans: true, exp: "" },
    // 10 questions supplémentaires
    { q: "Galilée a découvert les quatre plus grandes lunes de Jupiter en 1610.", ans: true, exp: "" },
    { q: "La Grande Tache rouge est en train de rétrécir par rapport aux observations anciennes.", ans: true, exp: "" },
    { q: "Les anneaux de Jupiter sont composés surtout de gros blocs de glace brillants comme ceux de Saturne.", ans: false, exp: "Faux : ils sont surtout faits de poussières sombres et rocheuses, bien moins réfléchissants." },
    { q: "Callisto est la lune galiléenne la plus éloignée de Jupiter.", ans: true, exp: "" },
    { q: "Jupiter a un axe de rotation très incliné, couché à plus de 80 degrés.", ans: false, exp: "Faux : son inclinaison est faible (environ 3°), contrairement à Uranus." },
    { q: "La sonde Galileo a largué une sonde atmosphérique dans Jupiter en 1995.", ans: true, exp: "" },
    { q: "Jupiter possède des ceintures de radiations très intenses autour d'elle.", ans: true, exp: "" },
    { q: "On peut observer Jupiter à l'œil nu dans le ciel nocturne.", ans: true, exp: "" },
    { q: "La masse de Jupiter est inférieure à la somme de toutes les autres planètes réunies.", ans: false, exp: "Faux : Jupiter est environ 2,5 fois plus massive que toutes les autres planètes ensemble." },
    { q: "Les nuages blancs élevés de Jupiter contiennent des cristaux d'ammoniac.", ans: true, exp: "" }
  ];
  
  // Probabilités réduites : le trou noir reste rare, et les astéroïdes ne se déclenchent pas à chaque arrivée
  const BLACK_HOLE_CHANCE = 0.06;
  const ASTEROID_TRAVEL_CHANCE = 0.16;
  const ASTEROID_LANDING_CHANCE = 0.18;

  const state = {
    currentKey: "rings",
    landed: false,
    isTransitioning: false
  };

  const alertBanner = document.getElementById("alertBanner");
  const alertText = document.getElementById("alertText");
  const layerNebula = document.getElementById("layerNebula");
  const layerOrbit = document.getElementById("layerOrbit");
  const orbitImg = document.getElementById("orbitImg");
  const layerSurface = document.getElementById("layerSurface");
  const surfaceImg = document.getElementById("surfaceImg");
  const layerCanopy = document.getElementById("layerCanopy");
  const hudAltitude = document.getElementById("hudAltitude");
  const hudDest = document.getElementById("hudDest");
  const podKicker = document.getElementById("podKicker");
  const podTitle = document.getElementById("podTitle");
  const podDesc = document.getElementById("podDesc");
  const landBtn = document.getElementById("landBtn");
  const openGamePreviewBtn = document.getElementById("openGamePreviewBtn");

  const starsCanvas = document.getElementById("starsCanvas");
  const sctx = starsCanvas ? starsCanvas.getContext("2d") : null;
  const stars = Array.from({ length: 100 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.7 + Math.random() * 1.4,
    a: 0.3 + Math.random() * 0.65
  }));

  function resizeStars() {
    if (!starsCanvas) return;
    starsCanvas.width = window.innerWidth;
    starsCanvas.height = window.innerHeight;
  }

  function drawStars() {
    if (!starsCanvas || !sctx) return;
    const w = starsCanvas.width;
    const h = starsCanvas.height;
    sctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      sctx.fillStyle = `rgba(248, 250, 252, ${s.a * (state.landed ? 0.3 : 1)})`;
      sctx.beginPath();
      sctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      sctx.fill();
    }
    requestAnimationFrame(drawStars);
  }

  function currentWorld() {
    return WORLDS[state.currentKey] || WORLDS.rings;
  }

  // Bannière d'information sans vibration automatique (utilisée pour les événements calmes / trou noir)
  function showBannerNotice(msg, isDanger = false) {
    if (!alertBanner || !alertText) return;
    alertText.textContent = msg;
    alertBanner.classList.toggle("is-vortex", isDanger);
    alertBanner.classList.remove("hidden");

    clearTimeout(showBannerNotice._timer);
    showBannerNotice._timer = setTimeout(() => {
      alertBanner.classList.add("hidden");
      alertBanner.classList.remove("is-vortex");
    }, 3400);
  }

  // Vibration + tremblement réservés uniquement aux astéroïdes
  function triggerAsteroidAlert(msg = "Attention, traversée d'une ceinture d'astéroïdes !") {
    if (!alertBanner || !alertText || !spaceApp) return;
    alertText.textContent = msg;
    alertBanner.classList.remove("hidden", "is-vortex");

    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try { navigator.vibrate([90, 45, 90]); } catch (_) {}
    }

    spaceApp.classList.remove("asteroid-shaking");
    void spaceApp.offsetWidth;
    spaceApp.classList.add("asteroid-shaking");

    clearTimeout(showBannerNotice._timer);
    showBannerNotice._timer = setTimeout(() => {
      alertBanner.classList.add("hidden");
      spaceApp.classList.remove("asteroid-shaking");
    }, 3200);
  }

  // Animation "tourbillon de lavabo" quand le vaisseau est aspiré par un trou noir
  function playBlackHoleWhirlpool(destTitle, onDone) {
    if (!spaceApp) {
      if (typeof onDone === "function") onDone();
      return;
    }

    showBannerNotice(`🌀 Trou noir ! Aspiration en tourbillon vers ${destTitle}...`, true);

    spaceApp.classList.remove("whirlpool-drain");
    void spaceApp.offsetWidth;
    spaceApp.classList.add("whirlpool-drain");

    setTimeout(() => {
      spaceApp.classList.remove("whirlpool-drain");
      if (typeof onDone === "function") onDone();
    }, 1450);
  }

  function renderView() {
    const w = currentWorld();
    const hasSurface = Boolean(w.surfaceImg);

    if (hudDest) hudDest.textContent = w.label;
    if (landBtn) landBtn.disabled = !hasSurface;
    if (openGamePreviewBtn && w.game) {
      openGamePreviewBtn.textContent = `MINI-JEU : ${w.game.name.toUpperCase()}`;
    }

    if (state.landed && hasSurface) {
      if (hudAltitude) hudAltitude.textContent = "SURFACE";
      if (landBtn) landBtn.textContent = "REMONTER";
      if (podKicker) podKicker.textContent = `SUR LA PLANÈTE • ${w.label}`;
      if (podTitle) podTitle.textContent = `${w.title} — Sol`;
      if (podDesc) podDesc.textContent = w.surfaceDesc;

      if (layerNebula) layerNebula.classList.add("dimmed");
      if (layerOrbit) layerOrbit.classList.add("is-hidden");
      if (surfaceImg) {
        surfaceImg.src = w.surfaceImg;
        surfaceImg.alt = `${w.title} — paysage`;
      }
      if (layerSurface) layerSurface.classList.remove("is-hidden");
      if (layerCanopy) layerCanopy.classList.add("on-ground");
    } else {
      state.landed = false;
      if (hudAltitude) hudAltitude.textContent = "ORBITE";
      if (landBtn) landBtn.textContent = hasSurface ? "SE POSER" : "ORBITE UNIQUEMENT";
      if (podKicker) podKicker.textContent = `ORBITE • ${w.label}`;
      if (podTitle) podTitle.textContent = w.title;
      if (podDesc) podDesc.textContent = w.orbitDesc;

      if (layerNebula) layerNebula.classList.remove("dimmed");
      if (layerSurface) layerSurface.classList.add("is-hidden");
      if (layerCanopy) layerCanopy.classList.remove("on-ground");

      if (w.orbitImg && orbitImg) {
        orbitImg.src = w.orbitImg;
        orbitImg.alt = w.title;
        if (layerOrbit) layerOrbit.classList.remove("is-hidden");
      }
    }
  }

  function travelToDestination(requestedKey) {
    if (!WORLDS[requestedKey] || state.isTransitioning) return;
    state.isTransitioning = true;

    let finalKey = requestedKey;
    let caughtInBlackHole = false;

    if (Math.random() < BLACK_HOLE_CHANCE) {
      const others = Object.keys(WORLDS).filter((k) => k !== requestedKey);
      finalKey = others[Math.floor(Math.random() * others.length)];
      caughtInBlackHole = true;
    }

    const applyArrival = () => {
      state.currentKey = finalKey;
      state.landed = false;
      renderView();
      state.isTransitioning = false;

      if (caughtInBlackHole) {
        showBannerNotice(`🌀 Aspirée par le siphon spatial ! Tu arrives près de ${WORLDS[finalKey].title}.`, true);
      } else if (Math.random() < ASTEROID_TRAVEL_CHANCE) {
        triggerAsteroidAlert("Attention, traversée d'une ceinture d'astéroïdes !");
      }
    };

    if (caughtInBlackHole) {
      playBlackHoleWhirlpool(WORLDS[finalKey].title, applyArrival);
    } else {
      if (layerOrbit) layerOrbit.classList.add("is-hidden");
      if (layerSurface) layerSurface.classList.add("is-hidden");
      setTimeout(applyArrival, 320);
    }
  }

  function completeLaunch() {
    if (launchScreen) launchScreen.classList.add("hidden");
    if (spaceApp) spaceApp.classList.remove("hidden");
    resizeStars();
    renderView();
    if (chartOverlay) chartOverlay.classList.remove("hidden");
  }

  if (launchBtn) {
    launchBtn.addEventListener("click", () => {
      launchBtn.disabled = true;
      if (launchStatus) launchStatus.textContent = "DÉCOLLAGE EN COURS...";
      if (launchScreen) launchScreen.classList.add("launching");
      setTimeout(completeLaunch, 400);
    });
  }

  const relaunchBtn = document.getElementById("relaunchBtn");
  if (relaunchBtn) {
    relaunchBtn.addEventListener("click", () => {
      if (launchScreen) launchScreen.classList.remove("hidden", "launching");
      if (launchBtn) launchBtn.disabled = false;
      if (launchStatus) launchStatus.textContent = "MOTEURS EN VEILLE";
      if (spaceApp) spaceApp.classList.add("hidden");
    });
  }

  if (landBtn) {
    landBtn.addEventListener("click", () => {
      const w = currentWorld();
      if (!w.surfaceImg) return;
      const goingDown = !state.landed;
      setTimeout(() => {
        state.landed = goingDown;
        renderView();
        // Pas de vibration systématique à l'arrivée : uniquement si un astéroïde surgit
        if (goingDown && Math.random() < ASTEROID_LANDING_CHANCE) {
          triggerAsteroidAlert("Attention, ceinture d'astéroïdes à l'approche !");
        }
      }, 280);
    });
  }

  const triggerAlertBtn = document.getElementById("triggerAlertBtn");
  if (triggerAlertBtn) {
    triggerAlertBtn.addEventListener("click", () => {
      triggerAsteroidAlert("Attention, traversée d'une ceinture d'astéroïdes, procédure d'urgence activée !");
    });
  }

  const openChartBtn = document.getElementById("openChartBtn");
  const quickMapBtn = document.getElementById("quickMapBtn");
  const closeChartBtn = document.getElementById("closeChartBtn");
  if (openChartBtn && chartOverlay) openChartBtn.addEventListener("click", () => chartOverlay.classList.remove("hidden"));
  if (quickMapBtn && chartOverlay) quickMapBtn.addEventListener("click", () => chartOverlay.classList.remove("hidden"));
  if (closeChartBtn && chartOverlay) closeChartBtn.addEventListener("click", () => chartOverlay.classList.add("hidden"));

  document.querySelectorAll(".map-planet").forEach((node) => {
    node.addEventListener("click", () => {
      const target = node.getAttribute("data-target");
      if (chartOverlay) chartOverlay.classList.add("hidden");
      travelToDestination(target);
    });
  });

  /* Aperçu -> Règles -> Mini-jeu */
  const previewOverlay = document.getElementById("previewOverlay");
  const arcadeOverlay = document.getElementById("arcadeOverlay");
  const rulesScreen = document.getElementById("rulesScreen");
  const gameContainer = document.getElementById("gameContainer");
  const arcadeHud = document.getElementById("arcadeHud");

  let activeCleanup = null;

  function stopCurrentGame() {
    if (typeof activeCleanup === "function") {
      activeCleanup();
      activeCleanup = null;
    }
  }

  if (openGamePreviewBtn && previewOverlay) {
    openGamePreviewBtn.addEventListener("click", () => {
      const g = currentWorld().game;
      if (!g) return;
      document.getElementById("previewTag").textContent = currentWorld().label;
      document.getElementById("previewTitle").textContent = g.name;
      document.getElementById("previewArtwork").textContent = g.preview;
      document.getElementById("previewSummary").textContent = g.summary;
      previewOverlay.classList.remove("hidden");
    });
  }

  const closePreviewBtn = document.getElementById("closePreviewBtn");
  if (closePreviewBtn && previewOverlay) {
    closePreviewBtn.addEventListener("click", () => previewOverlay.classList.add("hidden"));
  }

  const enterGameBtn = document.getElementById("enterGameBtn");
  if (enterGameBtn && arcadeOverlay) {
    enterGameBtn.addEventListener("click", () => {
      const g = currentWorld().game;
      if (!g) return;
      if (previewOverlay) previewOverlay.classList.add("hidden");
      document.getElementById("arcadeTitle").textContent = g.name;
      document.getElementById("rulesText").textContent = g.rules;
      if (arcadeHud) arcadeHud.innerHTML = "";
      if (rulesScreen) rulesScreen.classList.remove("hidden");
      if (gameContainer) {
        gameContainer.classList.add("hidden");
        gameContainer.innerHTML = "";
      }
      arcadeOverlay.classList.remove("hidden");
    });
  }

  const quitArcadeBtn = document.getElementById("quitArcadeBtn");
  if (quitArcadeBtn) {
    quitArcadeBtn.addEventListener("click", () => {
      stopCurrentGame();
      if (arcadeOverlay) arcadeOverlay.classList.add("hidden");
    });
  }

  const startArcadeBtn = document.getElementById("startArcadeBtn");
  if (startArcadeBtn) {
    startArcadeBtn.addEventListener("click", () => {
      stopCurrentGame();
      if (rulesScreen) rulesScreen.classList.add("hidden");
      if (gameContainer) {
        gameContainer.classList.remove("hidden");
        gameContainer.innerHTML = "";
      }

      const id = currentWorld().game.id;
      if (id === "gems") initIceGemsGame();
      else if (id === "wordsearch") initWordSearchGame();
      else if (id === "jupiterQuiz") initJupiterQuizGame();
      else if (id === "morpion") initMorpionGame();
      else initDunesGame();
    });
  }

  function initIceGemsGame() {
    const size = 6;
    const target = 20;
    const gems = [
      { id: 0, icon: "❄️", label: "Glace" },
      { id: 1, icon: "💎", label: "Diamant" },
      { id: 2, icon: "🔶", label: "Ambre" },
      { id: 3, icon: "🔮", label: "Cristal" }
    ];

    let collected = 0;
    let selected = null;
    let dragStart = null;
    let matchedSet = new Set();
    let busy = false;
    let grid = [];

    const randId = () => Math.floor(Math.random() * gems.length);
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));

    function findMatches(g) {
      const found = new Set();
      for (let r = 0; r < size; r++) {
        let n = 1;
        for (let c = 1; c <= size; c++) {
          if (c < size && g[r][c] !== null && g[r][c] === g[r][c - 1]) n++;
          else {
            if (n >= 3) for (let k = c - n; k < c; k++) found.add(`${r},${k}`);
            n = 1;
          }
        }
      }
      for (let c = 0; c < size; c++) {
        let n = 1;
        for (let r = 1; r <= size; r++) {
          if (r < size && g[r][c] !== null && g[r][c] === g[r - 1][c]) n++;
          else {
            if (n >= 3) for (let k = r - n; k < r; k++) found.add(`${k},${c}`);
            n = 1;
          }
        }
      }
      return found;
    }

    function makeCleanGrid() {
      let g;
      do {
        g = Array.from({ length: size }, () => Array.from({ length: size }, randId));
      } while (findMatches(g).size > 0);
      return g;
    }

    function dropGems() {
      for (let c = 0; c < size; c++) {
        let spot = size - 1;
        for (let r = size - 1; r >= 0; r--) {
          if (grid[r][c] !== null) {
            grid[spot][c] = grid[r][c];
            if (spot !== r) grid[r][c] = null;
            spot--;
          }
        }
        for (let r = spot; r >= 0; r--) {
          grid[r][c] = randId();
        }
      }
    }

    async function resolveBoard() {
      busy = true;
      while (true) {
        const m = findMatches(grid);
        if (m.size === 0) break;

        matchedSet = m;
        renderBoard("Alignement trouvé ! Suppression...");
        await wait(320);

        m.forEach((key) => {
          const [r, c] = key.split(",").map(Number);
          if (grid[r][c] === 0) collected++;
          grid[r][c] = null;
        });
        matchedSet = new Set();
        renderBoard("Les gemmes du dessus tombent...");
        await wait(240);

        dropGems();
        renderBoard();
        await wait(220);
      }
      busy = false;
      renderBoard();
    }

    async function swapCells(a, b) {
      if (busy || !a || !b) return;
      if (Math.abs(a.r - b.r) + Math.abs(a.c - b.c) !== 1) return;

      const tmp = grid[b.r][b.c];
      grid[b.r][b.c] = grid[a.r][a.c];
      grid[a.r][a.c] = tmp;

      if (findMatches(grid).size > 0) {
        await resolveBoard();
      } else {
        grid[a.r][a.c] = grid[b.r][b.c];
        grid[b.r][b.c] = tmp;
        renderBoard("Aucun alignement de 3+ ici.");
      }
    }

    function renderBoard(statusMsg = "Glisse ou clique 2 cases voisines pour aligner 3+ gemmes.") {
      gameContainer.innerHTML = "";
      arcadeHud.innerHTML = `<span>GLACE ❄️ : ${Math.min(collected, target)} / ${target}</span>`;

      if (collected >= target) {
        gameContainer.innerHTML = `
          <div style="text-align:center;padding:20px;">
            <h3 style="color:#fde047;font-family:Orbitron,sans-serif;">Bravo ! 20 gemmes de glace récoltées !</h3>
            <button class="launch-btn small" id="retryGems">REJOUER</button>
          </div>`;
        document.getElementById("retryGems").addEventListener("click", initIceGemsGame);
        return;
      }

      const msg = document.createElement("p");
      msg.style.cssText = "margin:0 0 10px;text-align:center;color:#bae6fd;font-size:13px;";
      msg.textContent = statusMsg;
      gameContainer.appendChild(msg);

      const board = document.createElement("div");
      board.className = "gem-grid";

      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const val = grid[r][c];
          const btn = document.createElement("button");
          btn.type = "button";
          const isSel = selected && selected.r === r && selected.c === c;
          const isMatched = matchedSet.has(`${r},${c}`);

          btn.className =
            `gem-cell gem-${val ?? "empty"}` +
            (isSel ? " selected" : "") +
            (isMatched ? " matched" : "");
          btn.textContent = val === null ? "" : gems[val].icon;
          btn.dataset.r = String(r);
          btn.dataset.c = String(c);

          btn.addEventListener("pointerdown", (e) => {
            if (busy) return;
            e.preventDefault();
            dragStart = { r, c };
            if (!selected) {
              selected = { r, c };
              renderBoard();
            } else if (selected.r === r && selected.c === c) {
              selected = null;
              renderBoard();
            } else if (Math.abs(selected.r - r) + Math.abs(selected.c - c) === 1) {
              const first = selected;
              selected = null;
              dragStart = null;
              swapCells(first, { r, c });
            } else {
              selected = { r, c };
              renderBoard();
            }
          });

          btn.addEventListener("click", (e) => e.preventDefault());
          board.appendChild(btn);
        }
      }

      const onPointerUp = (e) => {
        if (!dragStart || busy) {
          dragStart = null;
          return;
        }
        const el = document.elementFromPoint(e.clientX, e.clientY);
        const cellBtn = el ? el.closest(".gem-cell") : null;
        if (cellBtn) {
          const end = { r: Number(cellBtn.dataset.r), c: Number(cellBtn.dataset.c) };
          if (end.r !== dragStart.r || end.c !== dragStart.c) {
            const start = dragStart;
            selected = null;
            dragStart = null;
            swapCells(start, end);
            return;
          }
        }
        dragStart = null;
      };

      window.addEventListener("pointerup", onPointerUp, { once: true });
      gameContainer.appendChild(board);
    }

    grid = makeCleanGrid();
    renderBoard();
  }

  function initWordSearchGame() {
    const words = [
      "REACTEUR", "BOUCLIER", "VERRIERE", "CAPTEUR", "MOTEUR",
      "SONDE", "RADAR", "COQUE", "ANTENNE", "PILOTE"
    ];
    const size = 10;
    const found = new Set();
    const foundCoords = new Set();
    let pickedCells = [];
    let isDragging = false;
    let activePointerId = null;
    let board = [];

    function buildRandomBoard() {
      const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      const empty = "\0";
      board = Array.from({ length: size }, () => Array(size).fill(empty));
      const dirs = [[0, 1], [1, 0], [1, 1]];

      for (const word of words) {
        let placed = false;
        for (let attempt = 0; attempt < 120 && !placed; attempt++) {
          const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
          const maxR = dr === 1 ? size - word.length : size - 1;
          const maxC = dc === 1 ? size - word.length : size - 1;
          if (maxR < 0 || maxC < 0) continue;

          const startR = Math.floor(Math.random() * (maxR + 1));
          const startC = Math.floor(Math.random() * (maxC + 1));

          let ok = true;
          for (let i = 0; i < word.length; i++) {
            const rr = startR + dr * i;
            const cc = startC + dc * i;
            if (board[rr][cc] !== empty && board[rr][cc] !== word[i]) {
              ok = false;
              break;
            }
          }

          if (ok) {
            for (let i = 0; i < word.length; i++) {
              const rr = startR + dr * i;
              const cc = startC + dc * i;
              board[rr][cc] = word[i];
            }
            placed = true;
          }
        }
      }

      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (board[r][c] === empty) {
            board[r][c] = letters[Math.floor(Math.random() * letters.length)];
          }
        }
      }
    }

    function evaluatePicked() {
      if (pickedCells.length < 2) return;
      const str = pickedCells.map((p) => board[p.r][p.c]).join("");
      const rev = str.split("").reverse().join("");
      const match = words.find((w) => w === str || w === rev);
      if (match && !found.has(match)) {
        found.add(match);
        pickedCells.forEach((p) => foundCoords.add(`${p.r},${p.c}`));
      }
    }

    function addCellToSelection(r, c) {
      if (!pickedCells.some((p) => p.r === r && p.c === c)) {
        pickedCells.push({ r, c });
      }
    }

    function getCellFromPoint(clientX, clientY) {
      const el = document.elementFromPoint(clientX, clientY);
      const cellBtn = el ? el.closest(".ws-cell") : null;
      if (!cellBtn) return null;
      return { r: Number(cellBtn.dataset.r), c: Number(cellBtn.dataset.c) };
    }

    function render() {
      arcadeHud.innerHTML = `<span>TROUVÉS : ${found.size} / ${words.length}</span>`;
      gameContainer.innerHTML = "";

      const layout = document.createElement("div");
      layout.className = "wordsearch-layout";

      const gridEl = document.createElement("div");
      gridEl.className = "ws-grid";

      const refreshClasses = () => {
        gridEl.querySelectorAll(".ws-cell").forEach((cellBtn) => {
          const r = Number(cellBtn.dataset.r);
          const c = Number(cellBtn.dataset.c);
          const key = `${r},${c}`;
          const isPicked = pickedCells.some((p) => p.r === r && p.c === c);
          const isFound = foundCoords.has(key);
          cellBtn.className =
            "ws-cell" +
            (isFound ? " found" : "") +
            (isPicked ? " picked" : "");
        });
      };

      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const btn = document.createElement("button");
          btn.type = "button";
          const key = `${r},${c}`;
          const isPicked = pickedCells.some((p) => p.r === r && p.c === c);
          const isFound = foundCoords.has(key);
          btn.className =
            "ws-cell" +
            (isFound ? " found" : "") +
            (isPicked ? " picked" : "");
          btn.textContent = board[r][c];
          btn.dataset.r = String(r);
          btn.dataset.c = String(c);

          btn.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            isDragging = true;
            activePointerId = e.pointerId;
            pickedCells = [{ r, c }];
            if (gridEl.setPointerCapture) {
              try { gridEl.setPointerCapture(e.pointerId); } catch (_) {}
            }
            refreshClasses();
          });

          gridEl.appendChild(btn);
        }
      }

      gridEl.addEventListener("pointermove", (e) => {
        if (!isDragging) return;
        if (activePointerId !== null && e.pointerId !== activePointerId) return;
        e.preventDefault();
        const pos = getCellFromPoint(e.clientX, e.clientY);
        if (pos) {
          addCellToSelection(pos.r, pos.c);
          refreshClasses();
        }
      });

      const endSelection = (e) => {
        if (!isDragging) return;
        if (activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
        isDragging = false;
        activePointerId = null;
        if (typeof e.clientX === "number" && typeof e.clientY === "number") {
          const pos = getCellFromPoint(e.clientX, e.clientY);
          if (pos) addCellToSelection(pos.r, pos.c);
        }
        evaluatePicked();
        pickedCells = [];
        render();
      };

      gridEl.addEventListener("pointerup", endSelection);
      gridEl.addEventListener("pointercancel", endSelection);

      const side = document.createElement("div");
      side.innerHTML = `<p style="margin:0 0 8px;color:#cbd5e1;font-size:13px;">Pièces à retrouver :</p>`;
      const listEl = document.createElement("div");
      listEl.className = "ws-words";
      for (const w of words) {
        const pill = document.createElement("span");
        pill.className = "ws-word-pill" + (found.has(w) ? " done" : "");
        pill.textContent = w;
        listEl.appendChild(pill);
      }
      side.appendChild(listEl);

      if (found.size === words.length) {
        const winBox = document.createElement("div");
        winBox.style.marginTop = "14px";
        winBox.innerHTML = `<strong style="color:#86efac;">Bravo ! Toutes les pièces du vaisseau sont retrouvées !</strong>`;
        side.appendChild(winBox);
      }

      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "hud-btn";
      resetBtn.style.marginTop = "14px";
      resetBtn.textContent = "NOUVELLE GRILLE";
      resetBtn.addEventListener("click", initWordSearchGame);
      side.appendChild(resetBtn);

      layout.appendChild(gridEl);
      layout.appendChild(side);
      gameContainer.appendChild(layout);
    }

    buildRandomBoard();
    render();
  }

  function initJupiterQuizGame() {
    const pool = [...JUPITER_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 10);
    let idx = 0;
    let score = 0;
    let answered = false;
    let lastExp = "";

    function renderQuestion() {
      arcadeHud.innerHTML = `<span>QUESTION : ${Math.min(idx + 1, 10)} / 10</span><span>SCORE : ${score}</span>`;
      gameContainer.innerHTML = "";

      if (idx >= pool.length) {
        gameContainer.innerHTML = `
          <div class="starwalk-card">
            <h3 style="font-family:Orbitron,sans-serif;color:#fde047;">Quiz Jupiter terminé !</h3>
            <p class="sw-question">Tu as obtenu ${score} / 10.</p>
            <button class="launch-btn small" id="replayQuizBtn">REJOUER (10 NOUVELLES QUESTIONS)</button>
          </div>`;
        document.getElementById("replayQuizBtn").addEventListener("click", initJupiterQuizGame);
        return;
      }

      const item = pool[idx];
      const card = document.createElement("div");
      card.className = "starwalk-card";
      card.innerHTML = `
        <div class="chart-eyebrow">JUPITER • VRAI OU FAUX</div>
        <p class="sw-question">${item.q}</p>
        <div class="sw-choices">
          <button class="sw-btn true-btn" id="btnTrue" type="button">VRAI</button>
          <button class="sw-btn false-btn" id="btnFalse" type="button">FAUX</button>
        </div>
        ${answered ? `<div class="sw-explain">${lastExp || "Bonne réponse !"}</div><div class="center-actions"><button class="launch-btn small" id="nextQBtn" type="button">SUIVANT</button></div>` : ""}
      `;
      gameContainer.appendChild(card);

      if (!answered) {
        const submitChoice = (choice) => {
          answered = true;
          const isRight = choice === item.ans;
          if (isRight) score++;
          if (!item.ans) {
            lastExp = item.exp;
          } else if (!isRight) {
            lastExp = "Faux : cette affirmation est en réalité VRAIE.";
          } else {
            lastExp = "Vrai !";
          }
          renderQuestion();
        };
        document.getElementById("btnTrue").addEventListener("click", () => submitChoice(true));
        document.getElementById("btnFalse").addEventListener("click", () => submitChoice(false));
      } else {
        document.getElementById("nextQBtn").addEventListener("click", () => {
          idx++;
          answered = false;
          lastExp = "";
          renderQuestion();
        });
      }
    }

    renderQuestion();
  }

function initMorpionGame() {
    let playerSymbol = "☀️";
    let aiSymbol = "🌙";
    let playerWins = 0;
    let aiWins = 0;
    let roundCount = 0;
    let board = Array(9).fill("");
    let roundOverText = "";
    let aiThinking = false;
    let aiTimerId = null;

    const winLines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];

    function clearAiTimer() {
      if (aiTimerId) {
        clearTimeout(aiTimerId);
        aiTimerId = null;
      }
      aiThinking = false;
    }

    function checkWinner(b) {
      for (const [a, c, d] of winLines) {
        if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
      }
      if (b.every(Boolean)) return "DRAW";
      return null;
    }

    function minimax(b, depth, isMaximizing) {
      const winner = checkWinner(b);
      if (winner === aiSymbol) return 10 - depth;
      if (winner === playerSymbol) return depth - 10;
      if (winner === "DRAW") return 0;

      if (isMaximizing) {
        let best = -Infinity;
        for (let i = 0; i < 9; i++) {
          if (b[i] !== "") continue;
          b[i] = aiSymbol;
          const score = minimax(b, depth + 1, false);
          b[i] = "";
          if (score > best) best = score;
        }
        return best;
      } else {
        let best = Infinity;
        for (let i = 0; i < 9; i++) {
          if (b[i] !== "") continue;
          b[i] = playerSymbol;
          const score = minimax(b, depth + 1, true);
          b[i] = "";
          if (score < best) best = score;
        }
        return best;
      }
    }

    function aiMove() {
      const emptyIndices = [];
      for (let i = 0; i < 9; i++) {
        if (board[i] === "") emptyIndices.push(i);
      }
      if (emptyIndices.length === 0) return;

      // Ouverture variée sur grille vide
      if (emptyIndices.length === 9) {
        const openers = [0, 2, 4, 6, 8];
        board[openers[Math.floor(Math.random() * openers.length)]] = aiSymbol;
        return;
      }

      // 25% de chance de jouer un coup aléatoire (rend l'IA battable)
      // Monte à 0.35 pour la rendre encore plus simple, ou baisse à 0.15 pour un peu plus de challenge
      if (Math.random() < 0.20) {
        const randomMove = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
        board[randomMove] = aiSymbol;
        return;
      }

      let bestScore = -Infinity;
      let bestMoves = [];

      for (const i of emptyIndices) {
        board[i] = aiSymbol;
        const score = minimax(board, 0, false);
        board[i] = "";

        if (score > bestScore) {
          bestScore = score;
          bestMoves = [i];
        } else if (score === bestScore) {
          bestMoves.push(i);
        }
      }

      const chosen = bestMoves[Math.floor(Math.random() * bestMoves.length)];
      if (chosen !== undefined) {
        board[chosen] = aiSymbol;
      }
    }

    function finalizeRoundIfNeeded() {
      const res = checkWinner(board);
      if (res === playerSymbol) {
        playerWins++;
        roundOverText = "Tu gagnes cette manche !";
        return true;
      }
      if (res === aiSymbol) {
        aiWins++;
        roundOverText = "L'ordinateur gagne cette manche.";
        return true;
      }
      if (res === "DRAW") {
        roundOverText = "Match nul sur cette grille.";
        return true;
      }
      return false;
    }

    function scheduleAiTurn() {
      aiThinking = true;
      render();
      aiTimerId = setTimeout(() => {
        aiTimerId = null;
        aiMove();
        aiThinking = false;
        finalizeRoundIfNeeded();
        render();
      }, 420);
    }

    function resetBoard() {
      clearAiTimer();
      board = Array(9).fill("");
      roundOverText = "";
      roundCount++;

      // Les manches impaires laissent l'IA commencer une fois sur deux pour pimenter le match
      if (roundCount % 2 === 1 && playerWins < 3 && aiWins < 3) {
        scheduleAiTurn();
      }
    }

    const prevCleanup = activeCleanup;
    activeCleanup = () => {
      clearAiTimer();
      if (typeof prevCleanup === "function") prevCleanup();
    };

    function render() {
      arcadeHud.innerHTML = `<span>TOI (${playerSymbol}) : ${playerWins}</span><span>ORDI (${aiSymbol}) : ${aiWins}</span>`;
      gameContainer.innerHTML = "";

      const wrap = document.createElement("div");
      wrap.className = "ttt-wrap";

      if (playerWins >= 3 || aiWins >= 3) {
        clearAiTimer();
        const wonMatch = playerWins >= 3;
        wrap.innerHTML = `
          <h3 style="font-family:Orbitron,sans-serif;color:#fde047;">${wonMatch ? "Victoire en 3 manches gagnantes !" : "L'ordinateur gagne la manche finale !"}</h3>
          <p style="color:#cbd5e1;">Score : ${playerWins} à ${aiWins}</p>
          <button class="launch-btn small" id="restartMorpionAll">NOUVEAU MATCH</button>
        `;
        gameContainer.appendChild(wrap);
        document.getElementById("restartMorpionAll").addEventListener("click", () => {
          clearAiTimer();
          initMorpionGame();
        });
        return;
      }

      const chooseDiv = document.createElement("div");
      chooseDiv.className = "ttt-choose";
      chooseDiv.innerHTML = `
        <button class="hud-btn" id="pickSun">JOUER ☀️</button>
        <button class="hud-btn" id="pickMoon">JOUER 🌙</button>
      `;
      wrap.appendChild(chooseDiv);

      const turnHint = document.createElement("p");
      turnHint.style.cssText = "margin:0 0 8px;color:#bae6fd;font-size:13px;min-height:18px;";
      if (roundOverText) {
        turnHint.textContent = "";
      } else if (aiThinking) {
        turnHint.textContent = `L'ordinateur (${aiSymbol}) calcule son coup...`;
      } else {
        turnHint.textContent = `À ton tour (${playerSymbol}) !`;
      }
      wrap.appendChild(turnHint);

      const gridDiv = document.createElement("div");
      gridDiv.className = "ttt-board";

      board.forEach((val, i) => {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = "ttt-cell";
        cell.textContent = val;
        cell.disabled = Boolean(val || roundOverText || aiThinking);

        cell.addEventListener("click", () => {
          if (val || roundOverText || aiThinking) return;

          board[i] = playerSymbol;
          if (finalizeRoundIfNeeded()) {
            render();
            return;
          }

          scheduleAiTurn();
        });

        gridDiv.appendChild(cell);
      });
      wrap.appendChild(gridDiv);

      if (roundOverText) {
        const msg = document.createElement("p");
        msg.style.color = "#fde047";
        msg.textContent = roundOverText;
        wrap.appendChild(msg);

        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "launch-btn small";
        nextBtn.textContent = "MANCHE SUIVANTE";
        nextBtn.addEventListener("click", () => {
          resetBoard();
          render();
        });
        wrap.appendChild(nextBtn);
      }

      gameContainer.appendChild(wrap);

      document.getElementById("pickSun").addEventListener("click", () => {
        playerSymbol = "☀️";
        aiSymbol = "🌙";
        roundCount = -1;
        resetBoard();
        render();
      });
      document.getElementById("pickMoon").addEventListener("click", () => {
        playerSymbol = "🌙";
        aiSymbol = "☀️";
        roundCount = -1;
        resetBoard();
        render();
      });
    }

    render();
  }

  function initDunesGame() {
    arcadeHud.innerHTML = `
      <span id="dTime">TEMPS : 45s</span>
      <span id="dSpeed">VITESSE : x1.0</span>
      <span id="dScore">SCORE : 0</span>
      <span id="dLives">VIES : 3</span>
    `;

    const canvas = document.createElement("canvas");
    canvas.width = 740;
    canvas.height = 380;
    canvas.style.width = "100%";
    canvas.style.height = "auto";
    canvas.style.display = "block";
    canvas.style.borderRadius = "12px";
    gameContainer.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    let running = true;
    let shipX = canvas.width / 2;
    const shipY = canvas.height - 46;
    let score = 0;
    let lives = 3;
    let timeLeft = 45;
    let speedMult = 1;
    let spawnTick = 0;
    const items = [];

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const rel = ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width;
      shipX = Math.max(26, Math.min(canvas.width - 26, rel));
    };
    const onTouch = (e) => {
      if (e.touches && e.touches[0]) onMove(e.touches[0]);
    };
    const onKey = (e) => {
      if (e.key === "ArrowLeft") shipX = Math.max(26, shipX - 24);
      if (e.key === "ArrowRight") shipX = Math.min(canvas.width - 26, shipX + 24);
    };

    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("keydown", onKey);

    const timerId = setInterval(() => {
      if (!running) return;
      timeLeft--;
      const elapsed = 45 - timeLeft;
      speedMult = Number((1 + Math.floor(elapsed / 5) * 0.18).toFixed(1));
      document.getElementById("dTime").textContent = `TEMPS : ${Math.max(0, timeLeft)}s`;
      document.getElementById("dSpeed").textContent = `VITESSE : x${speedMult.toFixed(1)}`;
      if (timeLeft <= 0) endGame(true);
    }, 1000);

    let rafId = null;

    function endGame(won) {
      running = false;
      clearInterval(timerId);
      cancelAnimationFrame(rafId);
      gameContainer.innerHTML = `
        <div style="text-align:center;padding:22px;">
          <h3 style="font-family:Orbitron,sans-serif;color:#fde047;">${won ? "Bravo, tu as tenu les 45 secondes !" : "Partie terminée !"}</h3>
          <p style="color:#cbd5e1;">Score final : ${score} points</p>
          <button class="launch-btn small" id="retryDunes">REJOUER</button>
        </div>`;
      document.getElementById("retryDunes").addEventListener("click", () => {
        stopCurrentGame();
        gameContainer.innerHTML = "";
        initDunesGame();
      });
    }

    function frame(now = 0) {
      if (!running) return;
      ctx.fillStyle = "#2b1306";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      spawnTick++;
      const interval = Math.max(12, Math.round(24 / speedMult));
      if (spawnTick % interval === 0) {
        items.push({
          x: 34 + Math.random() * (canvas.width - 68),
          y: -18,
          r: 14,
          good: Math.random() < 0.58,
          vy: (2.8 + Math.random() * 2) * speedMult
        });
      }

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.vy;

        if (it.good) {
          const glow = ctx.createRadialGradient(it.x, it.y, 2, it.x, it.y, it.r + 9);
          glow.addColorStop(0, "rgba(254, 240, 138, 0.95)");
          glow.addColorStop(0.55, "rgba(251, 191, 36, 0.45)");
          glow.addColorStop(1, "rgba(251, 191, 36, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(it.x, it.y, it.r + 9, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#fef08a";
          ctx.lineWidth = 2.5;
          for (let ray = 0; ray < 8; ray++) {
            const ang = (Math.PI * 2 * ray) / 8 + now * 0.002;
            ctx.beginPath();
            ctx.moveTo(it.x + Math.cos(ang) * (it.r - 1), it.y + Math.sin(ang) * (it.r - 1));
            ctx.lineTo(it.x + Math.cos(ang) * (it.r + 6), it.y + Math.sin(ang) * (it.r + 6));
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.arc(it.x, it.y, it.r - 2, 0, Math.PI * 2);
          ctx.fillStyle = "#fde047";
          ctx.fill();
          ctx.strokeStyle = "#fffbeb";
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          const spikes = 7;
          ctx.beginPath();
          for (let k = 0; k < spikes; k++) {
            const ang = (Math.PI * 2 * k) / spikes;
            const factor = k % 2 === 0 ? 1.15 : 0.78;
            const px = it.x + Math.cos(ang) * it.r * factor;
            const py = it.y + Math.sin(ang) * it.r * factor;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fillStyle = "#3f2318";
          ctx.fill();
          ctx.strokeStyle = "#fb7185";
          ctx.lineWidth = 2.2;
          ctx.stroke();

          ctx.strokeStyle = "rgba(253, 164, 175, 0.55)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(it.x - 5, it.y - 3);
          ctx.lineTo(it.x + 2, it.y + 1);
          ctx.lineTo(it.x + 6, it.y + 7);
          ctx.stroke();
        }

        if (Math.hypot(it.x - shipX, it.y - shipY) < it.r + 18) {
          if (it.good) {
            score += 10;
            document.getElementById("dScore").textContent = `SCORE : ${score}`;
          } else {
            lives--;
            document.getElementById("dLives").textContent = `VIES : ${lives}`;
            if (lives <= 0) {
              endGame(false);
              return;
            }
          }
          items.splice(i, 1);
          continue;
        }
        if (it.y > canvas.height + 24) items.splice(i, 1);
      }

      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(shipX, shipY - 18);
      ctx.lineTo(shipX + 18, shipY + 12);
      ctx.lineTo(shipX - 18, shipY + 12);
      ctx.closePath();
      ctx.fill();

      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);

    activeCleanup = () => {
      running = false;
      clearInterval(timerId);
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKey);
    };
  }

  window.addEventListener("resize", resizeStars);
  resizeStars();
  drawStars();
});