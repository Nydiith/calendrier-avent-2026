// ======================================================
//  PERSONNALISATION
// ======================================================
const FINAL_MESSAGE =
  "Joyeux Noël, Wiwi ! 🎄\nMerci d'avoir joué. Rendez-vous demain pour la suite du calendrier.";

// Pour ajouter une vraie image (optionnel) : crée un dossier "assets",
// mets-y ton image, puis ajoute à la question : image: "assets/mon-image.png"
// Option : focus: "50% 20%" pour choisir la zone zoomée au niveau 1.

// Indices du plus difficile (1) au plus facile (4).
const QUESTIONS = [
  {
    name: "Eren Jäger",
    aliases: ["eren", "eren yeager", "eren jager", "eren jaeger"],
    clues: [
      "Mon regard est ma marque : des yeux verts habités par une rage qui ne s'éteint jamais.",
      "Je vis dans une cité protégée par trois murailles.",
      "J'ai vu ma mère être dévorée le jour où le mur Maria est tombé.",
      "Je peux me transformer en titan, et j'ai fini par déclencher le Grondement."
    ]
  },
  {
    name: "Light Yagami",
    aliases: ["light", "yagami", "kira"],
    clues: [
      "Élève brillant et ennuyé, je ramasse un jour un objet tombé du ciel.",
      "Un dieu de la mort fan de pommes me suit partout.",
      "Mon grand rival est un détective excentrique qui mange énormément de sucreries.",
      "Je me fais appeler Kira."
    ]
  },
  {
    name: "Itachi Uchiha",
    aliases: ["itachi", "uchiha itachi"],
    clues: [
      "Génie précoce, j'ai fait le choix le plus sombre de ma vie.",
      "Mon petit frère n'a vécu que pour me retrouver.",
      "Je porte un long manteau noir à nuages rouges.",
      "Mon Sharingan évolue en Mangekyō, et je suis membre de l'Akatsuki."
    ]
  },
  {
    name: "Sailor Moon",
    aliases: ["usagi", "usagi tsukino", "bunny", "serena", "sailormoon"],
    clues: [
      "Deux couettes très, très longues.",
      "On me connaît pour pleurer facilement et dormir trop longtemps.",
      "Un chat noir à croissant doré m'a révélé mon destin.",
      "Au nom de la Lune, je te châtierai !"
    ]
  },
  {
    name: "Roronoa Zoro",
    aliases: ["zoro", "roronoa"],
    clues: [
      "Trois sabres, dont un que je tiens dans la bouche.",
      "Je me perds même sur un chemin tout droit.",
      "Mon rêve : devenir le plus grand sabreur du monde.",
      "Je suis le premier à avoir rejoint l'équipage de Luffy."
    ]
  },
  {
    name: "Saitama",
    aliases: ["one punch man", "opm"],
    clues: [
      "Je n'ai plus un seul cheveu sur la tête.",
      "Chaque jour : 100 pompes, 100 abdos, 100 squats et 10 km de course.",
      "Au début de ma carrière de héros, on me classe tout en bas de l'échelle.",
      "Mes ennemis tombent d'un seul coup de poing."
    ]
  },
  {
    name: "Killua Zoldyck",
    aliases: ["killua", "kirua", "zoldyck"],
    clues: [
      "Mes cheveux argentés cachent une famille d'assassins.",
      "Je peux produire de l'électricité avec mon propre corps.",
      "J'ai passé l'examen pour devenir Hunter.",
      "Mon meilleur ami s'appelle Gon."
    ]
  },
  {
    name: "Edward Elric",
    aliases: ["edward", "ed", "elric", "ed elric"],
    clues: [
      "J'ai perdu un bras et une jambe pour tenter de ramener quelqu'un.",
      "Ne me dis surtout pas que je suis petit.",
      "Mon frère habite dans une armure vide.",
      "Alchimiste d'État, je cherche la Pierre philosophale."
    ]
  }
];

// ======================================================
//  LOGIQUE DU JEU
// ======================================================
const POINTS = [4, 3, 2, 1]; // points selon le niveau d'indice atteint
const MAX_LEVEL = 4;

const $ = (id) => document.getElementById(id);
const el = {
  play: $("play"), end: $("end"), stage: $("stage"), art: $("stageArt"),
  revealName: $("revealName"), clues: $("clues"), form: $("answerForm"),
  input: $("answerInput"), choices: $("choices"), feedback: $("feedback"),
  hint: $("hintBtn"), skip: $("skipBtn"), next: $("nextBtn"),
  progress: $("progress"), score: $("score"),
  finalScore: $("finalScore"), finalTitle: $("finalTitle"),
  finalMessage: $("finalMessage"), restart: $("restartBtn")
};

let order = [];
let index = 0;
let level = 1;
let score = 0;
let finished = false; // la question en cours est-elle terminée ?

const SILHOUETTE_SVG = `
<svg viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="100" cy="85" r="52" fill="#000"/>
  <path d="M10 300 C10 200 50 160 100 160 C150 160 190 200 190 300 Z" fill="#000"/>
  <text x="100" y="105" text-anchor="middle" class="q-mark">?</text>
</svg>`;

function normalize(s) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
}

function distance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[a.length][b.length];
}

function isCorrect(answer, q) {
  const a = normalize(answer);
  if (!a) return false;
  return [q.name, ...(q.aliases || [])].some((n) => {
    const t = normalize(n);
    return a === t || (t.length >= 5 && distance(a, t) <= 1);
  });
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function setFeedback(text, type = "") {
  el.feedback.textContent = text;
  el.feedback.className = "feedback " + type;
}

function startGame() {
  order = shuffle(QUESTIONS);
  index = 0;
  score = 0;
  el.end.hidden = true;
  el.play.hidden = false;
  loadQuestion();
}

function loadQuestion() {
  const q = order[index];
  level = 1;
  finished = false;

  el.stage.classList.remove("revealed");
  el.stage.dataset.level = 1;
  el.revealName.hidden = true;
  el.art.innerHTML = q.image
    ? `<img src="${q.image}" alt="" style="--focus:${q.focus || "50% 25%"}">`
    : SILHOUETTE_SVG;

  el.clues.innerHTML = "";
  addClue(0);

  el.form.hidden = false;
  el.choices.hidden = true;
  el.choices.innerHTML = "";
  el.input.value = "";
  setFeedback("");

  el.hint.hidden = false;
  el.skip.hidden = true;
  el.next.hidden = true;

  updateHud();
  if (!matchMedia("(pointer: coarse)").matches) el.input.focus();
}

function addClue(i) {
  const li = document.createElement("li");
  li.innerHTML = `<span>Indice ${i + 1}</span>`;
  li.append(order[index].clues[i]);
  el.clues.appendChild(li);
}

function updateHud() {
  el.progress.textContent = `Question ${index + 1} / ${order.length}`;
  el.score.textContent = `Score : ${score}`;
}

function nextHint() {
  if (finished || level >= MAX_LEVEL) return;
  level++;
  el.stage.dataset.level = level;
  addClue(level - 1);
  setFeedback("");

  if (level === MAX_LEVEL) {
    // Dernier niveau : choix multiples, très pratique au tactile
    el.hint.hidden = true;
    el.skip.hidden = false;
    el.form.hidden = true;
    showChoices();
  }
}

function showChoices() {
  const q = order[index];
  const others = shuffle(QUESTIONS.filter((x) => x.name !== q.name)).slice(0, 3);
  const options = shuffle([q, ...others]);
  el.choices.innerHTML = "";
  options.forEach((o) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "choice";
    b.textContent = o.name;
    b.addEventListener("click", () => onChoice(b, o));
    el.choices.appendChild(b);
  });
  el.choices.hidden = false;
}

function onChoice(btn, option) {
  if (finished) return;
  if (option.name === order[index].name) {
    btn.classList.add("good");
    win();
  } else {
    btn.classList.add("bad");
    btn.disabled = true;
    setFeedback("Raté, essaie encore !", "bad");
  }
}

function win() {
  const gained = POINTS[level - 1];
  score += gained;
  setFeedback(`Bravo ! +${gained} point${gained > 1 ? "s" : ""} 🎉`, "good");
  endQuestion();
}

function giveUp() {
  if (finished) return;
  setFeedback("C'était lui/elle !", "bad");
  endQuestion();
}

function endQuestion() {
  finished = true;
  el.stage.classList.add("revealed");
  el.revealName.textContent = order[index].name;
  el.revealName.hidden = false;
  el.form.hidden = true;
  el.hint.hidden = true;
  el.skip.hidden = true;
  el.choices.querySelectorAll("button").forEach((b) => {
    b.disabled = true;
    if (b.textContent === order[index].name) b.classList.add("good");
  });
  el.next.textContent = index === order.length - 1 ? "Voir mon score ➜" : "Suite ➜";
  el.next.hidden = false;
  updateHud();
}

function showEnd() {
  const max = order.length * POINTS[0];
  const ratio = score / max;
  el.play.hidden = true;
  el.end.hidden = false;
  el.finalScore.textContent = `${score} / ${max}`;
  el.finalTitle.textContent =
    ratio >= 0.85 ? "Otaku légendaire 🏆" :
    ratio >= 0.6  ? "Vrai connaisseur 🔥" :
    ratio >= 0.35 ? "Padawan du manga 📚" :
                    "Il est temps de binge-watcher 😄";
  el.finalMessage.textContent = FINAL_MESSAGE;
  el.progress.textContent = "Terminé";
}

// ---------- Événements ----------
el.form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (finished) return;
  const value = el.input.value.trim();
  if (!value) return;
  if (isCorrect(value, order[index])) {
    win();
  } else {
    el.input.classList.remove("shake");
    void el.input.offsetWidth; // relance l'animation
    el.input.classList.add("shake");
    setFeedback("Ce n'est pas ça… un indice de plus ?", "bad");
  }
});

el.hint.addEventListener("click", nextHint);
el.skip.addEventListener("click", giveUp);
el.next.addEventListener("click", () => {
  if (index < order.length - 1) {
    index++;
    loadQuestion();
  } else {
    showEnd();
  }
});
el.restart.addEventListener("click", startGame);

startGame();