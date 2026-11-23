const app = document.getElementById("app");
const hudChapter = document.getElementById("hudChapter");
const hudClues = document.getElementById("hudClues");

/*
  Logique interne :
  - Acte I : Déplacer au moins 3 objets/papiers sur la table révèle le feuillet glissé dessous.
    Indices : horloge lue 14h20, avance +18 min, délai brume +42 min -> 1444 ; mot caché : RETOUR.
  - Acte II :
    * Cadran horaire : 1444 (14h20 - 18 min = 14h02 ; + 42 min = 14h44).
    * Serrure : RETOUR.
  - Acte III : Confrontation dynamique dans le bassin :
    * William D. doit d'abord repérer ce qui bouge sous l'eau ("lumiere"), puis couper le courant ("vanne") pour faire baisser l'eau et découvrir la dalle, puis inspecter la pierre ("dalle").
    * Examiner la dalle avant que la vanne n'ait fait baisser l'eau est impossible (l'eau recouvre encore la pierre et fait monter l'angoisse).
    * Refermer la vanne avant d'avoir repéré le mécanisme dans le faisceau est hasardeux (il agit à l'aveugle dans les remous, l'angoisse monte, mais l'action peut être retentée).
    * Les boutons sont mélangés à chaque partie et non numérotés.
*/

const BASIN_CHOICES = [
  { id: "lumiere", label: "Balayer la surface de l'eau noire avec le faisceau de la lampe" },
  { id: "vanne", label: "Saisir le volant rouillé de la vanne et tenter de couper le courant" },
  { id: "dalle", label: "Se pencher vers le centre du bassin pour déchiffrer la pierre" },
  { id: "reculer", label: "Coller le dos contre la paroi humide et reprendre son souffle" }
];

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const game = {
  chapter: 0,
  props: [
    { id: "p1", x: 130, y: 105, text: "REGISTRE DE GARDE\nHeure relevée : 14h20\nPendule : +18 min" },
    { id: "p2", x: 345, y: 100, text: "NOTE D'ARTHUR VANCE\nÉcart avant la brume :\n+42 min" },
    { id: "p3", x: 205, y: 225, text: "PLAQUE DE LAITON\nMot frappé : RETOUR\nBord noirci" },
    { id: "p4", x: 390, y: 235, text: "FACTURE (1924)\n40 sacs de gros sel\nFonderie Marsh" },
    { id: "p5", x: 115, y: 255, text: "HORAIRE DE CABOTAGE\nDépart 06h30\nSuspendu (brume)" },
    { id: "p6", x: 455, y: 165, text: "CLÉ TORDUE\nFer oxydé\nNe correspond à rien" },
    { id: "p7", x: 280, y: 175, text: "ADDITION DE L'AUBERGE\nSoupe, pain rassis\nRéglé en espèces" }
  ],
  moved: {},
  tableFound: false,
  calcOk: false,
  calcMsg: "",
  calcErr: false,
  calcHintShown: false,
  keyOk: false,
  keyMsg: "",
  keyErr: false,
  keyHintShown: false,
  dread: 22,
  waterSpotted: false,
  valveClosed: false,
  shuffledChoices: shuffle(BASIN_CHOICES),
  basinLog: "L'eau noire claque contre les marches humides. Dans le noir, tout semble bouger à la fois.",
  confrontDone: false,
  confrontDead: false
};

let dragId = null;
let offset = { x: 0, y: 0 };
let rafId = null;

function stopLoop() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null;
}

function updateHud() {
  const names = {
    0: "ACTE 0 : BRIEFING",
    1: "ACTE I : LA GUÉRITE",
    2: "ACTE II : LA PORTE DE LA CAVE",
    3: "ACTE III : LE BASSIN SOUS LA JETÉE"
  };
  const clueCount =
    (game.tableFound ? 1 : 0) +
    (game.calcOk ? 1 : 0) +
    (game.keyOk ? 1 : 0) +
    (game.confrontDone ? 1 : 0);

  hudChapter.textContent = names[game.chapter] || names[0];
  hudClues.textContent = `PROGRESSION : ${clueCount} / 4`;
}

function renderChapter0() {
  stopLoop();
  updateHud();

  app.innerHTML = `
    <section class="card">
      <img class="cover-img" src="assets/blackwood-cover.jpg" alt="Jetée brumeuse de Blackwood Cove" />
      <span class="tag">MANDAT // ASSURANCE MARITIME KESTREL & FILS</span>
      <h2>Blackwood Cove — Ce qui reste sous la brume</h2>

      <div class="thought-quote">
        « Sur la route côtière, le panneau de Blackwood Cove était à moitié rongé par le sel et le lichen. À l'auberge, personne n'a voulu me servir à dîner : ils m'ont tous demandé pourquoi j'étais venu réveiller la jetée Est — et pendant une seconde, j'ai eu l'impression que la serveuse attendait exactement cette question avant même que je m'assoie. »
      </div>

      <div class="synopsis-box">
        <h3>Synopsis</h3>
        <p>
          Coincé entre des falaises de schiste et une anse étroite, Blackwood Cove vit d'ordinaire de la pêche côtière et des vestiges de l'ancienne fonderie Marsh. Mais depuis trois semaines, les habitants décrivent un dérèglement tenace : dès que le crépuscule tombe, une brume épaisse et tiède envahit le port à contre-vent, comme poussée depuis le large alors que les drapeaux claquent vers l'océan.
        </p>
        <p style="margin-bottom:0;">
          Les marins se plaignent de filets remontés en lambeaux et couverts d'un dépôt gras à l'odeur d'ozone et de cuivre ; les horlogers et commerçants constatent que les pendules de la ville avancent ou retardent sans cause mécanique ; et dans les maisons proches de la fonderie, des habitants signalent des chocs sourds sous les planchers à marée basse.
        </p>
      </div>

      <p>
        Tu es <strong>William D.</strong>, célèbre enquêteur-archiviste envoyé à Blackwood Cove après l'arrêt soudain des expéditions de poisson salé et de minerai. La compagnie Kestrel veut comprendre pourquoi la jetée Est a été désertée et pourquoi le dernier rapport du commissaire s'est arrêté net sur le nom du gardien, <strong>Arthur Vance</strong>.
      </p>

      <p style="margin-bottom:0;">
        <strong>Objectif :</strong> Fouille la guérite d'Arthur Vance sur la jetée Est, trie les papiers utiles et recoupe les indices pour ouvrir la porte de la cave, puis descend jusqu'au bassin sous la jetée pour affronter ce qui s'agite dans l'eau noire.
      </p>

      <div class="row">
        <button class="btn" onclick="goChapter(1)">ENTRER DANS LA GUÉRITE</button>
      </div>
    </section>
  `;
}

function renderChapter1() {
  stopLoop();
  updateHud();

  const movedCount = Object.keys(game.moved).length;
  game.tableFound = movedCount >= 3;

  app.innerHTML = `
    <section class="card">
      <span class="tag">ACTE I — LA GUÉRITE DU VEILLEUR</span>
      <h2>L'odeur de sel humide et la table encombrée</h2>
      <p>
        La porte de la guérite grince en s'ouvrant sur une pièce exiguë où le vent s'infiltre entre les planches disjointes. Sur la table de chêne noirci, la flamme basse de ta lampe projette des ombres longues parmi un fouillis de papiers, de ferraille et de notes éparses.
      </p>
      <p>
        En t'approchant, tu remarques un détail infime : l'encre d'une ligne fraîchement tracée sur un feuillet semble presque sèche malgré l'humidité épaisse de la pièce, comme si quelqu'un venait de la poser un instant avant ton arrivée.
      </p>
      <div class="thought-quote">
        « Arthur Vance a laissé ses affaires en plan, mais tout n'a pas d'importance ici : des factures de sel, un horaire de cabotage, une vieille clé tordue... Il faut écarter ce qui encombre la table pour voir ce qui se cache dessous. »
      </div>

      <div class="grid-2">
        <div class="table-stage" id="tableStage">
          <div class="hidden-note">
            <strong>FEUILLET GLISSÉ SOUS LA TABLE</strong>
            Relevé horloge : 14h20<br>
            Écart pendule : +18 min<br>
            Délai brume : +42 min<br>
            Mot gravé : RETOUR
          </div>
          ${game.props
            .map(
              (p) => `
                <div class="movable" data-id="${p.id}" style="left:${p.x}px; top:${p.y}px;">
                  ${p.text.replace(/\n/g, "<br>")}
                </div>
              `
            )
            .join("")}
        </div>

        <div>
          <div class="info-box">Éléments écartés : <strong id="movedCounter">${movedCount} / ${game.props.length}</strong></div>
          <div class="info-box" id="searchStatusBox">
            ${
              game.tableFound
                ? "Un feuillet apparaît sous la surface de la table. Prends le temps de relever les indications utiles avant d'avancer."
                : "Fais glisser au moins trois objets ou papiers pour dégager ce qui a été glissé sous la table."
            }
          </div>
          <div id="act1ResolutionSlot">
            ${
              game.tableFound
                ? `
                  <div class="narrative-resolution">
                    <h4>Ce que révèlent ces feuillets</h4>
                    <p>
                      Une fois les factures et papiers sans intérêt poussés sur le côté, le feuillet caché apparaît sous l'humidité. Les chiffres d'horloge et un mot gravé se détachent nettement sur le papier jauni.
                    </p>
                    <p style="margin-bottom:0; font-style:italic;">
                      « Pendant une seconde, en fixant ce papier, j'ai eu l'impression de reconnaître la cadence de ces notes avant même de les avoir lues jusqu'au bout. »
                    </p>
                  </div>
                `
                : ""
            }
          </div>
          <div class="row">
            <button class="btn-secondary" onclick="goChapter(0)">BRIEFING</button>
            <button class="btn" id="toChapter2Btn" ${game.tableFound ? "" : "disabled"} onclick="goChapter(2)">
              AVANCER VERS LA PORTE DE LA CAVE
            </button>
          </div>
        </div>
      </div>
    </section>
  `;

  bindDrag();
}

function refreshChapter1State() {
  const movedCount = Object.keys(game.moved).length;
  game.tableFound = movedCount >= 3;
  updateHud();

  const counterEl = document.getElementById("movedCounter");
  const statusBox = document.getElementById("searchStatusBox");
  const btn = document.getElementById("toChapter2Btn");
  const slot = document.getElementById("act1ResolutionSlot");

  if (counterEl) counterEl.textContent = `${movedCount} / ${game.props.length}`;
  if (btn) btn.disabled = !game.tableFound;
  if (statusBox) {
    statusBox.innerHTML = game.tableFound
      ? "Un feuillet apparaît sous la surface de la table. Prends le temps de relever les indications utiles avant d'avancer."
      : "Fais glisser au moins trois objets ou papiers pour dégager ce qui a été glissé sous la table.";
  }
  if (slot && game.tableFound && !slot.innerHTML.trim()) {
    slot.innerHTML = `
      <div class="narrative-resolution">
        <h4>Ce que révèlent ces feuillets</h4>
        <p>
          Une fois les factures et papiers sans intérêt poussés sur le côté, le feuillet caché apparaît sous l'humidité. Les chiffres d'horloge et un mot gravé se détachent nettement sur le papier jauni.
        </p>
        <p style="margin-bottom:0; font-style:italic;">
          « Pendant une seconde, en fixant ce papier, j'ai eu l'impression de reconnaître la cadence de ces notes avant même de les avoir lues jusqu'au bout. »
        </p>
      </div>
    `;
  }
}

function bindDrag() {
  const stage = document.getElementById("tableStage");
  if (!stage) return;

  stage.querySelectorAll(".movable").forEach((el) => {
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const id = el.getAttribute("data-id");
      const p = game.props.find((item) => item.id === id);
      if (!p) return;

      const rect = stage.getBoundingClientRect();
      dragId = id;
      offset = {
        x: e.clientX - rect.left - p.x,
        y: e.clientY - rect.top - p.y
      };
      el.setPointerCapture(e.pointerId);
      game.moved[id] = true;
      refreshChapter1State();
    });

    el.addEventListener("pointermove", (e) => {
      if (dragId !== el.getAttribute("data-id") || game.chapter !== 1) return;
      const rect = stage.getBoundingClientRect();
      const p = game.props.find((item) => item.id === dragId);
      if (!p) return;

      p.x = Math.max(65, Math.min(rect.width - 65, e.clientX - rect.left - offset.x));
      p.y = Math.max(40, Math.min(rect.height - 40, e.clientY - rect.top - offset.y));

      el.style.left = `${p.x}px`;
      el.style.top = `${p.y}px`;
      game.moved[p.id] = true;
      refreshChapter1State();
    });

    el.addEventListener("pointerup", () => {
      dragId = null;
      refreshChapter1State();
    });
  });
}

function renderChapter2() {
  stopLoop();
  updateHud();

  const bothUnlocked = game.calcOk && game.keyOk;

  app.innerHTML = `
    <section class="card">
      <span class="tag">ACTE II — LA PORTE DE LA CAVE</span>
      <h2>Le métal froid et les deux mécanismes de condamnation</h2>
      <p>
        Au fond de la pièce, derrière un rideau de toile humide, une porte blindée condamne l'escalier qui descend sous la jetée. Un cadran à chiffres et une serrure à lettres sont scellés dans le chambranle.
      </p>
      <p>
        En approchant l'oreille du métal, tu entends le tic-tac régulier d'un mécanisme interne — sauf qu'à intervalles irréguliers, l'impulsion semble marquer un temps d'arrêt imperceptible, comme si la mesure hésitait sur elle-même.
      </p>
      <div class="thought-quote">
        « L'air froid remonte par les fentes du seuil. Pour faire reculer les verrous, il faut croiser les relevés d'horloge de la guérite et retrouver le bon mot parmi ce que j'ai fouillé. »
      </div>

      <div class="grid-2">
        <div>
          <div class="info-box">
            <strong>Cadran horaire :</strong><br>
            Détermine l'heure à laquelle la brume s'est levée à partir des notes relevées sur la table, puis saisis-la sur 4 chiffres.
          </div>
          <div class="row" style="margin-top:0;">
            <input type="text" class="input" id="calcField" placeholder="4 chiffres..." ${game.calcOk ? "disabled" : ""} onkeydown="if(event.key==='Enter') checkCalc()" />
            <button class="btn" ${game.calcOk ? "disabled" : ""} onclick="checkCalc()">VALIDER</button>
          </div>
          <div class="row" style="margin-top:8px;">
            <button class="btn-secondary" style="padding:6px 10px; font-size:11px;" onclick="toggleCalcHint()">INDICE</button>
          </div>
          ${game.calcHintShown ? `<div class="msg">L'avance de la pendule a faussé l'heure lue ; corrige d'abord l'heure réelle avant d'ajouter l'écart.</div>` : ""}
          ${game.calcMsg ? `<div class="msg ${game.calcErr ? "err" : ""}">${game.calcMsg}</div>` : ""}
        </div>

        <div>
          <div class="info-box">
            <strong>Serrure à lettres :</strong><br>
            Saisis le mot relevé sur la table pour libérer le second pêne.
          </div>
          <div class="row" style="margin-top:0;">
            <input type="text" class="input" id="keyField" placeholder="Mot..." ${game.keyOk ? "disabled" : ""} onkeydown="if(event.key==='Enter') checkKey()" />
            <button class="btn" ${game.keyOk ? "disabled" : ""} onclick="checkKey()">ACTIONNER</button>
          </div>
          <div class="row" style="margin-top:8px;">
            <button class="btn-secondary" style="padding:6px 10px; font-size:11px;" onclick="toggleKeyHint()">INDICE</button>
          </div>
          ${game.keyHintShown ? `<div class="msg">Écarte les papiers sans lien avec l'enquête (factures, tickets, clé tordue) et concentre-toi sur les pièces gravées ou cachées.</div>` : ""}
          ${game.keyMsg ? `<div class="msg ${game.keyErr ? "err" : ""}">${game.keyMsg}</div>` : ""}
        </div>
      </div>

      ${
        bothUnlocked
          ? `
            <div class="narrative-resolution">
              <h4>La porte cède sur ses gonds rouillés</h4>
              <p>
                Le dernier pêne s'efface avec un grondement sourd. La porte s'entrouvre sur un escalier de pierre taillée qui s'enfonce dans l'obscurité, d'où monte une odeur d'eau saumâtre et de métal mouillé.
              </p>
              <p style="margin-bottom:0; font-style:italic;">
                « Vance descendait ici seul. S'il a laissé ce passage, c'est qu'il savait ce qui remuait sous la jetée. »
              </p>
            </div>
          `
          : ""
      }

      <div class="row">
        <button class="btn-secondary" onclick="goChapter(1)">RETOUR GUÉRITE</button>
        <button class="btn" ${bothUnlocked ? "" : "disabled"} onclick="goChapter(3)">DESCENDRE AU BASSIN</button>
      </div>
    </section>
  `;
}

function toggleCalcHint() {
  game.calcHintShown = !game.calcHintShown;
  renderChapter2();
}

function toggleKeyHint() {
  game.keyHintShown = !game.keyHintShown;
  renderChapter2();
}

function checkCalc() {
  const el = document.getElementById("calcField");
  const val = (el ? el.value : "").replace(/\D/g, "").trim();
  if (val === "1444") {
    game.calcOk = true;
    game.calcErr = false;
    game.calcMsg = "Le cadran horaire se bloque avec un déclic net et libère le premier verrou.";
  } else {
    game.calcErr = true;
    game.calcMsg = "Le cadran résiste. Revérifie les relevés et l'écart notés sur la table.";
  }
  renderChapter2();
}

function checkKey() {
  const el = document.getElementById("keyField");
  const val = (el ? el.value : "").trim().toUpperCase();
  if (val === "RETOUR") {
    game.keyOk = true;
    game.keyErr = false;
    game.keyMsg = "La serrure tourne à vide : le second verrou est levé.";
  } else {
    game.keyErr = true;
    game.keyMsg = "La serrure ne réagit pas à ce mot.";
  }
  renderChapter2();
}

function renderChapter3() {
  updateHud();

  app.innerHTML = `
    <section class="card">
      <span class="tag">ACTE III — LA DESCENTE & LE BASSIN SOUS LA JETÉE</span>
      <h2>Marche après marche dans la gorge humide</h2>
      <p>
        Tu pousses la porte de la cave et poses le pied sur la première marche de pierre glissante. Derrière toi, le claquement métallique du battant résonne dans le conduit étroit. À mesure que tu descends, l'air se charge d'une odeur âcre d'ozone brûlé, de cuivre oxydé et de vase marine stagnante qui te prend à la gorge.
      </p>
      <p>
        Plus bas, des grondements sourds montent du fond comme des coups de bélier étouffés sous des tonnes d'eau, suivis de sifflements humides et de clapotis lourds qui ne ressemblent en rien au ressac normal de la crique.
      </p>
      <div class="thought-quote">
        « Chaque marche m'enfonce un peu plus sous la jetée. Dans cette odeur de fer mouillé et d'algues pourries, mon esprit s'emballe déjà : je l'imagine tapie au fond, longue, articulée, les flancs couverts de plaques sombres, attendant qu'une lampe balaye la surface pour bondir. »
      </div>

      <div class="grid-2">
        <div class="canvas-box">
          <canvas id="sceneCanvas" width="520" height="300"></canvas>
          <div style="display:flex; justify-content:space-between; font-family:'IBM Plex Mono', monospace; font-size:11px; margin-top:8px;">
            <span>ANGOISSE</span>
            <span>${game.dread}%</span>
          </div>
          <div class="meter-bar">
            <div class="meter-fill" style="width:${game.dread}%"></div>
          </div>
        </div>

        <div>
          ${
            game.confrontDead
              ? `
                <div class="msg err">Le souffle te manque, la pénombre se referme sur tes tempes et la peur prend le dessus avant que tu aies pu reprendre le contrôle.</div>
                <div class="row">
                  <button class="btn" onclick="resetConfront()">REPRENDRE LA DESCENTE</button>
                </div>
              `
              : game.confrontDone
              ? `
                <div class="msg">${game.basinLog}</div>
                <div class="row">
                  <button class="btn-secondary" onclick="resetAll()">RECOMMENCER L'ENQUÊTE</button>
                </div>
              `
              : `
                ${game.shuffledChoices
                  .map((c) => `<button class="choice" onclick="handleBasinChoice('${c.id}')">${c.label}</button>`)
                  .join("")}
                <div class="msg">${game.basinLog}</div>
              `
          }
        </div>
      </div>

      ${game.confrontDone ? renderTwist() : ""}
    </section>
  `;

  runCanvas();
}

function handleBasinChoice(choiceId) {
  if (choiceId === "lumiere") {
    game.waterSpotted = true;
    game.dread = Math.max(12, game.dread - 8);
    game.basinLog =
      "Le faisceau tranche l'eau noire : des filaments sombres ondoient et se dérobent sous la surface, tandis qu'à ta gauche brille le volant rouillé d'une vanne de dérivation.";
  } else if (choiceId === "reculer") {
    game.dread = Math.max(12, game.dread - 6);
    game.basinLog =
      "Tu cales tes épaules contre la pierre froide et expires lentement. Ton pouls redescend un peu dans l'odeur de vase, mais l'eau continue de battre contre les marches.";
  } else if (choiceId === "vanne") {
    if (!game.waterSpotted) {
      game.dread = Math.min(100, game.dread + 25);
      game.basinLog =
        "Tu cherches la commande à tâtons dans le noir pendant qu'une vague claque contre tes bottes : agir sans y voir fait monter la tension.";
    } else if (!game.valveClosed) {
      game.valveClosed = true;
      game.dread = Math.max(12, game.dread - 12);
      game.basinLog =
        "Tu fais pivoter le volant rouillé à bout de bras. Dans un grand fracas de ferraille et d'eau qui se retire, le tourbillon s'effondre et découvre une large dalle de pierre au centre du bassin.";
    } else {
      game.basinLog = "La vanne est déjà refermée ; l'eau ne tourbillonne plus.";
    }
  } else if (choiceId === "dalle") {
    if (!game.valveClosed) {
      game.dread = Math.min(100, game.dread + 30);
      game.basinLog =
        "Tu te penches trop près de l'eau agitée alors que la pierre est encore submergée : un remous brutal te gifle au visage et fait bondir ton angoisse.";
    } else {
      game.confrontDone = true;
      game.basinLog =
        "Le faisceau frappe la pierre humide : le silence tombe d'un coup, brutal, laissant place à une révélation qui fait vaciller tes certitudes.";
    }
  }

  if (game.dread >= 100) {
    game.confrontDead = true;
  }

  renderChapter3();
}

function resetConfront() {
  game.dread = 22;
  game.waterSpotted = false;
  game.valveClosed = false;
  game.shuffledChoices = shuffle(BASIN_CHOICES);
  game.confrontDead = false;
  game.confrontDone = false;
  game.basinLog = "L'eau noire claque contre les marches humides. Dans le noir, tout semble bouger à la fois.";
  renderChapter3();
}

function renderTwist() {
  return `
    <section class="twist-box">
      <div class="tag" style="color:#5c4312; margin-bottom:6px;">BASCULEMENT FINAL</div>
      <h3>Le grondement s'éteint, le monstre s'efface, et la pierre porte ta signature</h3>
      <p>
        Lorsque la vanne cesse de brasser l'eau, il n'y a ni rugissement abyssal ni mâchoire tapie dans les profondeurs. Sous la lumière crue de ta lampe, les « filaments » qui fouettaient l'eau ne sont que de vieux câbles d'acier et des touffes d'algues prises dans le courant de dérivation, et la masse sombre au centre n'est qu'un bloc de schiste recouvert de limon.
      </p>
      <p>
        Le véritable choc surgit quand tu abaisses le faisceau sur la dalle mise à nu. Les rainures creusées dans la pierre ne portent ni la trace d'une bête ni le délire d'Arthur Vance : elles gravent l'heure relevée, le mot RETOUR et le protocole d'un visiteur venu clore le dossier de Blackwood Cove. Tout en bas, gravée dans la roche humide avec la même rigueur que tes propres annotations, figure ta signature — William D. — datée d'aujourd'hui.
      </p>
      <p style="margin-bottom:0; font-style:italic;">
        « L'encre sèche sur le papier humide, l'aiguille qui hésitait, cette impression de déjà-lu dès l'auberge... Je n'étais pas venu arracher la ville à un monstre des abysses. Chaque fois que William D. suit ces repères jusqu'au bassin, il referme lui-même le repli qui maintient Blackwood Cove hors du temps et des cartes. »
      </p>
    </section>
  `;
}

function runCanvas() {
  stopLoop();
  const canvas = document.getElementById("sceneCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  function draw(t) {
    const time = t * 0.002;
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#06080d";
    ctx.fillRect(0, 0, w, h);

    const agitation = game.valveClosed ? 0.25 : 1;
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";

    for (let i = 0; i < 6; i++) {
      const bx = w * 0.25 + (i * (w * 0.5)) / 5;
      const sway = Math.sin(time + i) * (4 + game.dread * 0.12) * agitation;
      ctx.beginPath();
      ctx.moveTo(bx, h * 0.92);
      ctx.bezierCurveTo(bx + sway * 0.5, h * 0.65, bx - sway, h * 0.42, bx + sway, h * 0.25);
      ctx.stroke();
    }

    const cy = h * 0.48 + Math.sin(time * 1.4) * (5 * agitation);
    ctx.fillStyle = "#0b0f17";
    ctx.beginPath();
    ctx.ellipse(w / 2, cy, 60, 38, 0, 0, Math.PI * 2);
    ctx.fill();

    const eyeAlpha = game.confrontDone
      ? 0.08
      : Math.min(0.9, 0.22 + game.dread / 145);
    ctx.fillStyle = `rgba(197, 155, 67, ${eyeAlpha})`;
    ctx.beginPath();
    ctx.ellipse(w / 2 - 16, cy - 3, 7, 3.5, -0.1, 0, Math.PI * 2);
    ctx.ellipse(w / 2 + 16, cy - 3, 7, 3.5, 0.1, 0, Math.PI * 2);
    ctx.fill();

    rafId = requestAnimationFrame(draw);
  }

  rafId = requestAnimationFrame(draw);
}

function goChapter(num) {
  game.chapter = num;
  if (num === 0) renderChapter0();
  else if (num === 1) renderChapter1();
  else if (num === 2) renderChapter2();
  else if (num === 3) renderChapter3();
}

function resetAll() {
  game.chapter = 0;
  game.moved = {};
  game.tableFound = false;
  game.calcOk = false;
  game.calcMsg = "";
  game.calcErr = false;
  game.calcHintShown = false;
  game.keyOk = false;
  game.keyMsg = "";
  game.keyErr = false;
  game.keyHintShown = false;
  game.dread = 22;
  game.waterSpotted = false;
  game.valveClosed = false;
  game.shuffledChoices = shuffle(BASIN_CHOICES);
  game.confrontDone = false;
  game.confrontDead = false;
  game.basinLog = "L'eau noire claque contre les marches humides. Dans le noir, tout semble bouger à la fois.";
  renderChapter0();
}

renderChapter0();