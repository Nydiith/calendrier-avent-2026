const app = document.getElementById("quizApp");
const progressBadge = document.getElementById("qProgressBadge");
const scoreBadge = document.getElementById("qScoreBadge");

const SVG_ART = {
  clowBook: `
    <svg width="86" height="86" viewBox="0 0 90 90">
      <rect x="20" y="16" width="50" height="58" rx="6" fill="#7c3aed" stroke="#161321" stroke-width="3.5"/>
      <rect x="27" y="16" width="43" height="58" rx="4" fill="#fffdf9" stroke="#161321" stroke-width="3"/>
      <circle cx="49" cy="45" r="13" fill="#facc15" stroke="#161321" stroke-width="3"/>
      <polygon points="49,35 52,42 59,42 53,47 55,54 49,50 43,54 45,47 39,42 46,42" fill="#ec4899"/>
    </svg>`,
  staff: `
    <svg width="86" height="86" viewBox="0 0 90 90">
      <line x1="24" y1="68" x2="64" y2="24" stroke="#92400e" stroke-width="8" stroke-linecap="round"/>
      <circle cx="66" cy="22" r="10" fill="#38bdf8" stroke="#161321" stroke-width="3.5"/>
    </svg>`,
  compass: `
    <svg width="86" height="86" viewBox="0 0 90 90">
      <circle cx="45" cy="45" r="25" fill="#fef3c7" stroke="#161321" stroke-width="3.5"/>
      <polygon points="45,25 51,45 45,65 39,45" fill="#ef4444" stroke="#161321" stroke-width="2.5"/>
      <circle cx="45" cy="45" r="4" fill="#161321"/>
    </svg>`,
  hourglass: `
    <svg width="86" height="86" viewBox="0 0 90 90">
      <rect x="26" y="18" width="38" height="7" rx="3" fill="#161321"/>
      <rect x="26" y="65" width="38" height="7" rx="3" fill="#161321"/>
      <polygon points="30,25 60,25 45,45" fill="#fde047" stroke="#161321" stroke-width="3"/>
      <polygon points="30,65 60,65 45,45" fill="#f472b6" stroke="#161321" stroke-width="3"/>
    </svg>`
};

const RAW_QUESTIONS = [
  {
    type: "visual",
    manga: "Cardcaptor Sakura",
    prompt: "Quel objet magique Sakura trouve-t-elle en premier dans la bibliothèque de son père et ouvre-t-elle par accident ?",
    hint: "Il possède une couverture étoilée et renferme des cartes magiques.",
    options: [
      { label: "Le Livre de Clow", svg: SVG_ART.clowBook, isCorrect: true },
      { label: "Un bâton de sorcier", svg: SVG_ART.staff, isCorrect: false },
      { label: "Une boussole", svg: SVG_ART.compass, isCorrect: false },
      { label: "Un sablier", svg: SVG_ART.hourglass, isCorrect: false }
    ],
    explain: "C'est le Livre de Clow qui libère les cartes lorsque Sakura le lit à voix haute."
  },
  {
    type: "qcm",
    manga: "My Hero Academia",
    prompt: "Quel pouvoir se transmet de génération en génération jusqu'à Izuku, et quelle particularité rend son utilisation si dangereuse pour son corps au début ?",
    hint: "Il accumule de l'énergie et demande une grande maîtrise physique pour ne pas se blesser.",
    options: [
      { text: "One For All — il stocke de l'énergie et brise les os s'il n'est pas maîtrisé", isCorrect: true },
      { text: "All For One — il vole les Alters mais affaiblit le cœur", isCorrect: false },
      { text: "Full Cowling — il transforme le corps en métal", isCorrect: false },
      { text: "Blackwhip — il projette des lames de glace", isCorrect: false }
    ],
    explain: "One For All accumule de l'énergie et blesse le corps d'Izuku tant qu'il ne dose pas sa puissance."
  },
  {
    type: "text",
    manga: "One Piece (Début)",
    prompt: "Quel objet précieux Shanks le Roux confie-t-il à Luffy avant de reprendre la mer ?",
    hint: "Il est tressé et Luffy ne s'en sépare jamais (deux mots).",
    accepted: ["chapeau de paille", "un chapeau de paille", "chapeau"],
    explain: "Shanks confie son chapeau de paille à Luffy avec la promesse de le lui rendre devenu grand pirate."
  },
  {
    type: "qcm",
    manga: "La Petite Faiseuse de Livres",
    prompt: "Quel matériau Maïn (Myne) tente-t-elle d'utiliser au tout début pour fabriquer du papier dans la forêt ?",
    hint: "Elle cherche des fibres végétales autour de son village.",
    options: [
      { text: "Des tablettes d'argile", isCorrect: false },
      { text: "De l'écorce d'arbre et de la sève", isCorrect: true },
      { text: "Des plumes d'oiseau", isCorrect: false },
      { text: "Du cuir tanné", isCorrect: false }
    ],
    explain: "Maïn commence par tester l'écorce et la sève pour fabriquer ses premières feuilles."
  },
  {
    type: "qcm",
    manga: "Fairy Tail",
    prompt: "Dans Fairy Tail, quel est le point commun entre Natsu, Gajeel et Wendy ?",
    hint: "Leur magie est liée à une ancienne race de créatures légendaires.",
    options: [
      { text: "Ce sont des Chasseurs de Dragons", isCorrect: true },
      { text: "Ils viennent tous de la même ville natale", isCorrect: false },
      { text: "Ils utilisent tous des armes en métal", isCorrect: false },
      { text: "Ils font partie du Conseil Magique", isCorrect: false }
    ],
    explain: "Natsu, Gajeel et Wendy sont tous des Chasseurs de Dragons (Dragon Slayers)."
  },
  {
    type: "qcm",
    manga: "Dr. Stone",
    prompt: "Quel élément chimique Senku cherche-t-il en priorité avec Chrome pour fabriquer de l'acier et des aimants ?",
    hint: "Indispensable pour le générateur et l'âge du fer.",
    options: [
      { text: "Le fer et la magnétite", isCorrect: true },
      { text: "L'or", isCorrect: false },
      { text: "Le mercure", isCorrect: false },
      { text: "L'uranium", isCorrect: false }
    ],
    explain: "Le fer et la magnétite permettent de lancer l'âge du fer au Royaume de la Science."
  },
  {
    type: "text",
    manga: "Switch Girl!!",
    prompt: "Quel est le prénom du garçon calme à lunettes qui emménage à côté de chez Nika ?",
    hint: "Son prénom commence par A (six lettres).",
    accepted: ["arata", "arata kamiyama"],
    explain: "C'est Arata, le voisin qui découvre le mode « Off » de Nika."
  },
  {
    type: "qcm",
    manga: "Cardcaptor Sakura",
    prompt: "Quel est le titre de Kérobero lorsqu'il retrouve sa véritable forme, et à quel élément magique est-il associé ?",
    hint: "Il est lié à l'astre du jour et à l'un des quatre éléments.",
    options: [
      { text: "Gardien du Sceau — associé au Feu et au Soleil", isCorrect: true },
      { text: "Protecteur des Étoiles — associé à la Lune et à l'Eau", isCorrect: false },
      { text: "Messager des Clow — associé au Vent et à la Terre", isCorrect: false },
      { text: "Juge des Cartes — associé à la Lumière et à la Glace", isCorrect: false }
    ],
    explain: "Kérobero est le Gardien du Sceau, associé au Feu et au Soleil."
  },
  {
    type: "qcm",
    manga: "Dr. Stone",
    prompt: "Quelle invention de communication Senku met-il au point avec l'aide de Chrome et de ses amis au village d'Ishigami ?",
    hint: "Elle permet de s'entendre à distance grâce à des câbles et un courant électrique.",
    options: [
      { text: "Un téléphone portable", isCorrect: false },
      { text: "Un téléphone à câble", isCorrect: true },
      { text: "Une télévision couleur", isCorrect: false },
      { text: "Un radar satellite", isCorrect: false }
    ],
    explain: "La fabrication du téléphone marque une étape clé pour le Royaume de la Science."
  },
  {
    type: "qcm",
    manga: "One Piece (Début)",
    prompt: "Au début de One Piece, Luffy rencontre Zoro puis fait équipe avec Nami : lequel des deux rejoint officiellement l'équipage en premier, et quel est l'objectif de Zoro ?",
    hint: "Nami n'intègre officiellement l'équipage qu'un peu plus tard.",
    options: [
      { text: "Zoro — devenir le meilleur sabreur du monde", isCorrect: true },
      { text: "Nami — devenir la meilleure sabreuse d'East Blue", isCorrect: false },
      { text: "Zoro — dessiner la carte complète du monde", isCorrect: false },
      { text: "Nami — trouver le One Piece avant Baggy", isCorrect: false }
    ],
    explain: "Zoro rejoint officiellement l'équipage en premier avec l'ambition de devenir le meilleur sabreur du monde."
  },
  {
    type: "text",
    manga: "Fairy Tail",
    prompt: "Quel est le nom du chat bleu ailé qui accompagne toujours Natsu ?",
    hint: "Un mot anglais qui signifie « heureux ».",
    accepted: ["happy"],
    explain: "C'est Happy, le compagnon ailé de Natsu."
  },
  {
    type: "qcm",
    manga: "My Hero Academia",
    prompt: "Pendant la préparation du spectacle de la classe 1-A au festival culturel de Yuei (U.A.), quel est le rôle de Denki Kaminari sur scène ?",
    hint: "Il joue d'un instrument à cordes.",
    options: [
      { text: "Guitariste", isCorrect: true },
      { text: "Chanteur principal", isCorrect: false },
      { text: "Chauffeur de salle au micro", isCorrect: false },
      { text: "Technicien lumière", isCorrect: false }
    ],
    explain: "Denki joue le rôle de guitariste lors du concert de la classe 1-A."
  }
];

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

let activeQuestions = [];
let currentIdx = 0;
let score = 0;
let answered = false;

function normalizeText(str) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function updateHud() {
  progressBadge.textContent = `Question ${Math.min(currentIdx + 1, activeQuestions.length)} / ${activeQuestions.length}`;
  scoreBadge.textContent = `Score : ${score} / ${activeQuestions.length}`;
}

function startQuizSession() {
  currentIdx = 0;
  score = 0;
  activeQuestions = RAW_QUESTIONS.map((q) => ({
    ...q,
    options: q.options ? shuffleArray(q.options) : undefined
  }));
  renderQuestion();
}

function renderIntro() {
  currentIdx = 0;
  score = 0;
  progressBadge.textContent = `Question 1 / ${RAW_QUESTIONS.length}`;
  scoreBadge.textContent = `Score : 0 / ${RAW_QUESTIONS.length}`;

  app.innerHTML = `
    <section class="quiz-card intro-box">
      <h1>Le Grand Quiz Manga d'Edea</h1>
      <p style="font-size:16px; line-height:1.5; max-width:560px; margin:0 auto;">
        <strong>12 questions</strong> variées (choix multiples, sélection illustrée et saisie libre) avec un ordre des propositions mélangé à chaque partie.<br>
        Un bouton d'indice reste disponible si besoin.
      </p>

      <div class="series-pills">
        <span class="series-pill">My Hero Academia</span>
        <span class="series-pill">La Petite Faiseuse de Livres</span>
        <span class="series-pill">Dr. Stone</span>
        <span class="series-pill">Cardcaptor Sakura</span>
        <span class="series-pill">Fairy Tail</span>
        <span class="series-pill">One Piece</span>
        <span class="series-pill">Switch Girl!!</span>
      </div>

      <button class="btn-action" style="font-size:18px; padding:15px 30px;" onclick="startQuizSession()">
        Commencer le Quiz
      </button>
    </section>
  `;
}

function renderQuestion() {
  answered = false;
  updateHud();
  const q = activeQuestions[currentIdx];

  const typeLabel =
    q.type === "visual" ? "Choix visuel" :
    q.type === "text"   ? "Réponse libre" :
    "Choix multiples";

  let bodyHtml = "";

  if (q.type === "qcm") {
    bodyHtml = `
      <div class="choices-grid">
        ${q.options.map((opt, idx) => `
          <button class="choice-btn" id="opt-${idx}" onclick="checkChoice(${idx})">${opt.text}</button>
        `).join("")}
      </div>
    `;
  } else if (q.type === "visual") {
    bodyHtml = `
      <div class="visual-grid">
        ${q.options.map((opt, idx) => `
          <button class="visual-card" id="opt-${idx}" onclick="checkChoice(${idx})">
            ${opt.svg}
            <span>${opt.label}</span>
          </button>
        `).join("")}
      </div>
    `;
  } else if (q.type === "text") {
    bodyHtml = `
      <div class="free-input-row">
        <input type="text" class="free-input" id="freeAnswerInput" placeholder="Écris ta réponse ici..." onkeydown="if(event.key==='Enter') checkFreeAnswer()" />
        <button class="btn-action" id="submitFreeBtn" onclick="checkFreeAnswer()">Valider</button>
      </div>
    `;
  }

  app.innerHTML = `
    <section class="quiz-card">
      <div class="q-header">
        <span class="q-type-tag">${typeLabel}</span>
        <span class="q-manga-tag">${q.manga}</span>
      </div>

      <h2 class="q-prompt">${q.prompt}</h2>

      ${bodyHtml}

      <div id="hintArea" style="margin-top:12px; font-weight:700; color:#6d28d9;"></div>
      <div id="feedbackArea"></div>

      <div class="q-footer">
        <button class="btn-action btn-hint" onclick="showHint()">Indice</button>
        <button class="btn-action" id="nextBtn" style="display:none;" onclick="nextQuestion()">
          ${currentIdx < activeQuestions.length - 1 ? "Question suivante" : "Voir mon score"}
        </button>
      </div>
    </section>
  `;
}

function showHint() {
  const q = activeQuestions[currentIdx];
  document.getElementById("hintArea").textContent = `Indice : ${q.hint}`;
}

function finishQuestion(isOk, explanationText) {
  answered = true;
  if (isOk) score++;
  updateHud();

  const fb = document.getElementById("feedbackArea");
  fb.className = `feedback-box ${isOk ? "ok" : "ko"}`;
  fb.innerHTML = `${isOk ? "Bonne réponse. " : "Réponse incorrecte. "}${explanationText}`;

  document.getElementById("nextBtn").style.display = "inline-flex";
}

function checkChoice(idx) {
  if (answered) return;
  const q = activeQuestions[currentIdx];
  const chosen = q.options[idx];
  const isOk = Boolean(chosen.isCorrect);

  q.options.forEach((opt, i) => {
    const btn = document.getElementById(`opt-${i}`);
    btn.disabled = true;
    if (opt.isCorrect) btn.classList.add("correct");
    else if (i === idx && !isOk) btn.classList.add("wrong");
  });

  finishQuestion(isOk, q.explain);
}

function checkFreeAnswer() {
  if (answered) return;
  const input = document.getElementById("freeAnswerInput");
  const clean = normalizeText(input.value);
  if (!clean) return;

  const q = activeQuestions[currentIdx];
  const acceptedClean = q.accepted.map(normalizeText);
  const isOk = acceptedClean.includes(clean);

  input.disabled = true;
  document.getElementById("submitFreeBtn").disabled = true;

  finishQuestion(isOk, q.explain);
}

function nextQuestion() {
  currentIdx++;
  if (currentIdx < activeQuestions.length) {
    renderQuestion();
  } else {
    renderResult();
  }
}

function renderResult() {
  progressBadge.textContent = "Terminé";
  scoreBadge.textContent = `Score : ${score} / ${activeQuestions.length}`;

  let mention = "Beau parcours sur ce quiz.";
  if (score >= 11) mention = "Très solide maîtrise des séries proposées.";
  else if (score >= 8) mention = "Bon score, les bases sont bien là.";
  else if (score >= 5) mention = "Un bon premier essai, tu peux rejouer pour améliorer ton score.";

  app.innerHTML = `
    <section class="quiz-card intro-box">
      <h1>Résultat d'Edea</h1>
      <p style="font-size:24px; font-weight:800; color:#7c3aed; margin:10px 0;">
        ${score} / ${activeQuestions.length} points
      </p>
      <p style="font-size:17px; margin-bottom:22px;">${mention}</p>
      <button class="btn-action" onclick="renderIntro()">Rejouer le Quiz</button>
    </section>
  `;
}

renderIntro();