// =========================================================
// 1. SYNTHÉTISEUR MAGIQUE (Effets sonores doux sans fichiers)
// =========================================================
let soundEnabled = true;
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playMagicChime(type = 'step') {
  if (!soundEnabled) return;
  try {
    initAudio();
    const now = audioCtx.currentTime;
    const notes =
      type === 'ravenclaw'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5] // Arpège majestueux Serdaigle
        : type === 'victory'
        ? [587.33, 739.99, 880, 1174.66]
        : [659.25, 880]; // Tintement doux au clic

    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);

      gain.gain.setValueAtTime(0.001, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.09, now + i * 0.09 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.65);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.7);
    });
  } catch (e) {
    // Ignore si le navigateur bloque l'audio avant interaction
  }
}

document.getElementById('sound-toggle').addEventListener('click', (e) => {
  soundEnabled = !soundEnabled;
  e.target.textContent = soundEnabled ? '🔊' : '🔇';
  if (soundEnabled) playMagicChime('step');
});

// =========================================================
// 2. PARTICULES ÉTOILÉES EN ARRIÈRE-PLAN
// =========================================================
const canvas = document.getElementById('magic-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let ravenclawMode = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

for (let i = 0; i < 65; i++) {
  particles.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2.2 + 0.6,
    speedY: -(Math.random() * 0.35 + 0.1),
    speedX: (Math.random() - 0.5) * 0.25,
    alpha: Math.random(),
    pulse: Math.random() * 0.02 + 0.008
  });
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach((p) => {
    p.y += p.speedY;
    p.x += p.speedX;
    p.alpha += p.pulse;
    if (p.alpha > 1 || p.alpha < 0.15) p.pulse *= -1;
    if (p.y < -10) {
      p.y = canvas.height + 10;
      p.x = Math.random() * canvas.width;
    }

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = ravenclawMode
      ? `rgba(130, 195, 255, ${p.alpha})`
      : `rgba(245, 212, 115, ${p.alpha})`;
    ctx.fill();
  });
  requestAnimationFrame(animateParticles);
}
animateParticles();

// =========================================================
// 3. SCÉNARIO INTERACTIF POUR EDÉA (5 ÉTAPES)
// =========================================================
const gameState = {
  companion: '',
  companionLabel: '',
  approach: '',
  endingType: 'curious'
};

// === PERSONNALISE TON MESSAGE FINAL ICI ===
const SECRET_CALENDAR_MESSAGE =
  "Bravo Edéa ! Tu as prouvé que tu étais une vraie Serdaigle. Tu peux maintenant ouvrir ta surprise du jour dans le calendrier ! 🎁✨";

const scenes = {
  intro: {
    step: 0,
    chapter: 'Prologue • Voie 9 ¾',
    emblem: '✉️',
    title: 'Une Lettre pour Edéa',
    paragraphs: [
      "Par un beau matin d'hiver, un flocon de neige vient se poser sur ta fenêtre alors qu'une chouette blanche frappe doucement à la vitre.",
      "Dans son bec se trouve une enveloppe en parchemin épais, scellée d'un cachet de cire pourpre : <strong>« Pour Edéa, élève invitée à Poudlard pour les fêtes d'hiver »</strong>.",
      "Direction la gare! Elle est bondée de monde, mais très vite tu trouves ton chemin.",
      "Le Poudlard Express s'apprête à partir ! Es-tu prête à franchir le mur de la voie 9 ¾ ?"
      
    ],
    choices: [
      { icon: '🚂', text: 'Monter à bord du Poudlard Express !', next: 'step1' }
    ]
  },

  // ÉTAPE 1 : Choix du compagnon / objet
  step1: {
    step: 1,
    chapter: 'Étape 1 sur 5 • Les Bagages',
    emblem: '🧳',
    title: 'Un seul compagnon de voyage',
    paragraphs: [
      "La vapeur du train enveloppe le quai. Tu ressens un mélange d'exitation et d'impatience. Tu t'apprètes à monter quand un affiche attire ton regard.",
      "'Un seul trésor magique à bord!' Zut! Tu ne peux glisser qu'un seul trésor magique dans ton sac.",
      "Lequel choisis-tu pour t'accompagner dans cette aventure ?"
    ],
    choices: [
      {
        icon: '🦉',
        text: 'Une petite chouette harfang très malicieuse',
        action: () => {
          gameState.companion = 'chouette';
          gameState.companionLabel = 'ta petite chouette harfang';
        },
        next: 'step2_q1'
      },
      {
        icon: '🪶',
        text: 'Une plume enchantée qui écrit des indices toute seule',
        action: () => {
          gameState.companion = 'plume';
          gameState.companionLabel = 'ta plume enchantée';
        },
        next: 'step2_q1'
      },
      {
        icon: '🐸',
        text: 'Une boîte de Chocogrenouilles porte-bonheur',
        action: () => {
          gameState.companion = 'choco';
          gameState.companionLabel = 'ta dernière Chocogrenouille';
        },
        next: 'step2_q1'
      }
    ]
  },

  // ÉTAPE 2A : Choixpeau question 1
  step2_q1: {
    step: 2,
    chapter: 'Étape 2 sur 5 • Le Choixpeau Magique',
    emblem: '🧙‍♂️',
    title: 'La Cérémonie de Répartition',
    paragraphs: [
      "Te voilà arrivée à Poudlard! Le château est magnifique, tes yeux brillent devant tous ces objets animés qui bougent dans tous les sens pour fêter votre venue.", 
      "Tu arrives dans la Grande Salle entourée des autres élèves. Des milliers de bougies flottent sous un ciel étoilé enchanté.",
      "Le célèbre <strong>Choixpeau Magique</strong> est posé sur un majestueux tabouret.",
      "Lorsque l'on t'appelle, tu t'avances vers lui et on te le pose sur la tête. Sa voix malicieuse résonne dans ton esprit :",
      "<em>« Hmm… Edéa… Voyons voir ce qu'il y a là-dedans. Si tu découvrais une porte secrète dans le château, que ferais-tu en premier ? »</em>"
    ],
    choices: [
      { icon: '🧩', text: "Chercher l'énigme cachée pour l'ouvrir", next: 'step2_q2' },
      { icon: '🔭', text: "Observer les indices autour avant d'agir", next: 'step2_q2' },
      { icon: '✨', text: 'Tenter un sortilège de détection magique', next: 'step2_q2' }
    ]
  },

  // ÉTAPE 2B : Choixpeau question 2 -> Répartition garantie à Serdaigle !
  step2_q2: {
    step: 2,
    chapter: 'Étape 2 sur 5 • Le Choixpeau Magique',
    emblem: '🎩',
    title: 'La décision du Choixpeau',
    paragraphs: [
      "Le Choixpeau remue sur ton front : <em>« Intéressant… très intéressant ! Une dernière question : quel cours as-tu le plus hâte de suivre à Poudlard ? »</em>"
    ],
    choices: [
      { icon: '🪄', text: 'Les Sortilèges et illusions lumineuses', next: 'step2_result' },
      { icon: '🐉', text: 'Les Soins aux Créatures Magiques', next: 'step2_result' },
      { icon: '🧪', text: 'Les Potions secrètes et mystèrieuses', next: 'step2_result' }
    ]
  },

  // Révélation Serdaigle
  step2_result: {
    step: 2,
    chapter: 'Étape 2 sur 5 • Ta Maison',
    emblem: '🦅',
    title: 'La décision est prise !',
    isRavenclawReveal: true,
    paragraphs: [
      "Le Choixpeau marque un silence, puis un sourire se dessine dans ses plis :",
      "<em>« Oh, oui ! Un esprit vif, de la curiosité, de l'imagination et un cœur en or… Il n'y a aucun doute possible pour toi, Edéa… »</em>"
    ],
    choices: [
      { icon: '💙', text: 'Rejoindre la table de Serdaigle !', next: 'step3' }
    ]
  },

  // ÉTAPE 3 : Mystère dans la tour Serdaigle
  step3: {
    step: 3,
    chapter: 'Étape 3 sur 5 • La Tour Ouest',
    emblem: '🗝️',
    title: 'Le Voleur de la Tour Serdaigle',
    paragraphs: [
      "Tu montes tout en haut de la tour Ouest. Devant la porte de ta salle commune, l'aigle de bronze te laisse passer après une courte énigme.",
      "Mais à l'intérieur, panique ! Un petit <strong>Niffleur chapardeur</strong> vient de filer par la fenêtre avec la <strong>Clé Étoilée</strong> qui ouvre le coffre des fêtes de Serdaigle !",
      "Comment pars-tu à sa poursuite ?"
    ],
    choices: [
      {
        icon: '🐾',
        text: 'Suivre ses petites traces de pattes vers la bibliothèque',
        action: () => { gameState.approach = 'tracks'; },
        next: 'step4'
      },
      {
        icon: '🪄',
        text: 'Lancer le sort « Specialis Revelio », un enchantement qui permet de révéler des secrets, avec ta baguette',
        action: () => { gameState.approach = 'spell'; },
        next: 'step4'
      },
      {
        icon: '👻',
        text: 'Demander conseil à la Dame Grise, le fantôme de la tour de Serdaigle',
        action: () => { gameState.approach = 'ghost'; },
        next: 'step4'
      }
    ]
  },

  // ÉTAPE 4 : Face au Niffleur
  step4: {
    step: 4,
    chapter: 'Étape 4 sur 5 • La Bibliothèque',
    emblem: '📚',
    title: 'Face au Niffleur malicieux',
    getParagraphs: () => {
      const introMap = {
        tracks: "Grâce aux minuscules empreintes dorées sur le tapis, tu repères le Niffleur caché derrière une pile de vieux grimoires.",
        spell: "Un halo bleu jaillit de ta baguette et révèle une traînée magique menant tout droit derrière une pile de vieux grimoires.",
        ghost: "La Dame Grise te sourit avec bienveillance et te désigne du doigt une pile de vieux grimoires au fond de la salle."
      };
      return [
        introMap[gameState.approach],
        "La petite boule de poils noirs serre la Clé Étoilée contre son ventre en te regardant avec ses grands yeux brillants. Il ne veut pas la lâcher !",
        "Mais il faut récuperer cette clé pour ouvrir le coffre de Serdaigle à la soirée de Noël! ",
        "Quelle stratégie choisis-tu ?"
      ];
    },
    getChoices: () => [
      {
        icon: '✨',
        text: 'Créer une fausse pièce en or brillante, grâce à un sort illusion, pour l’échanger contre la clé',
        action: () => { gameState.endingType = 'illusion'; },
        next: 'step5'
      },
      {
        icon: '💛',
        text: `Lui proposer ${gameState.companionLabel} pour le rassurer`,
        action: () => { gameState.endingType = 'heart'; },
        next: 'step5'
      },
      {
        icon: '🪶',
        text: 'Lui chatouiller doucement le ventre pour le faire rire et lui faire lâcher la clé',
        action: () => { gameState.endingType = 'clever'; },
        next: 'step5'
      }
    ]
  },

  // ÉTAPE 5 : Fin personnalisée + Cadeau
  step5: {
    step: 5,
    chapter: 'Étape 5 sur 5 • Dénouement',
    emblem: '🏆',
    isEnding: true,
    getTitle: () => {
      if (gameState.endingType === 'illusion') return "L'Illusionniste de Serdaigle";
      if (gameState.endingType === 'heart') return "L'Amie des Créatures Magiques";
      return "L'Exploratrice Astucieuse";
    },
    getParagraphs: () => {
      if (gameState.endingType === 'illusion') {
        return [
          "D'un geste précis de ta baguette, tu fais apparaître une pièce d'or étincelante flottant dans les airs !",
          "Émerveillé, le Niffleur lâche aussitôt la Clé Étoilée pour attraper la pièce brillante. Tu récupères la clé et toute la maison Serdaigle t'applaudit !",
          "La fête de Noël de Poudlard peut démarrer et tout le monde profite de ce merveilleux moment grâce à toi!"
        ];
      }
      if (gameState.endingType === 'heart') {
        return [
          `Avec beaucoup de douceur, tu t'approches avec ${gameState.companionLabel}. Le Niffleur renifle, se détend et te tend la Clé Étoilée en échange d'un câlin !`,
          "De retour dans la tour Ouest, toute la maison Serdaigle célèbre ta gentillesse et ton sang-froid !",
          "La fête de Noël de Poudlard peut démarrer et tout le monde profite de ce merveilleux moment grâce à toi!"
        ];
      }
      return [
        "Tu glisses ta main tout doucement et chatouilles le ventre du Niffleur. Il éclate d'un petit rire couinant et libère la Clé Étoilée de ses pattes en roulant sur le tapis !",
        "Tu ramènes la clé triomphalement sous les acclamations des élèves de Serdaigle !",
        "La fête de Noël de Poudlard peut démarrer et tout le monde profite de ce merveilleux moment grâce à toi!"
      ];
    },
    choices: [
      { icon: '🔄', text: 'Tu peux rejouer pour tester de nouveaux choix', next: 'restart' }
    ]
  }
};

// =========================================================
// 4. MOTEUR D'AFFICHAGE & EFFET MACHINE À ÉCRIRE
// =========================================================
const cardEl = document.getElementById('parchment-card');
const emblemEl = document.getElementById('scene-emblem');
const titleEl = document.getElementById('scene-title');
const textEl = document.getElementById('story-text');
const choicesEl = document.getElementById('choices-container');
const hintEl = document.getElementById('tap-hint');
const progressHeader = document.getElementById('progress-header');
const chapterLabel = document.getElementById('chapter-label');

let typingTimer = null;
let isTyping = false;
let fullHtmlBuffer = '';

function updateProgress(step, chapterText) {
  if (step === 0) {
    progressHeader.classList.remove('visible');
    return;
  }
  progressHeader.classList.add('visible');
  chapterLabel.textContent = chapterText;
  document.querySelectorAll('.step-dot').forEach((dot) => {
    const dotStep = Number(dot.dataset.step);
    dot.classList.toggle('active', dotStep <= step);
  });
}

function finishTypingImmediately() {
  if (!isTyping) return;
  clearInterval(typingTimer);
  isTyping = false;
  textEl.innerHTML = fullHtmlBuffer;
  hintEl.classList.add('hidden');
  choicesEl.classList.add('visible');
}

cardEl.addEventListener('click', (e) => {
  if (e.target.closest('button')) return;
  finishTypingImmediately();
});

function renderScene(sceneKey) {
  if (sceneKey === 'restart') {
    ravenclawMode = false;
    document.body.classList.remove('ravenclaw-theme');
    renderScene('intro');
    return;
  }

  const scene = scenes[sceneKey];
  cardEl.classList.add('fade-out');

  setTimeout(() => {
    // Mise à jour thème Serdaigle
    if (scene.isRavenclawReveal) {
      ravenclawMode = true;
      document.body.classList.add('ravenclaw-theme');
      playMagicChime('ravenclaw');
    } else if (scene.isEnding) {
      playMagicChime('victory');
    } else if (sceneKey !== 'intro') {
      playMagicChime('step');
    }

    updateProgress(scene.step, scene.chapter);
    emblemEl.textContent = scene.emblem;
    titleEl.textContent = scene.getTitle ? scene.getTitle() : scene.title;

    const paragraphs = scene.getParagraphs ? scene.getParagraphs() : scene.paragraphs;
    let html = paragraphs.map((p) => `<p>${p}</p>`).join('');

    if (scene.isRavenclawReveal) {
      html += `
        <div class="ravenclaw-banner">
          <h2>🦅 SERDAIGLE ! 🦅</h2>
          <p style="margin:0; font-size:1rem;">« Esprit vif, sagesse et créativité »</p>
        </div>
      `;
    }

    if (scene.isEnding) {
      html += `
        <div class="secret-gift-box">
          <h3>🎁 Message du Calendrier de l'Avent</h3>
          <p style="margin:0; font-weight:600; color:#1b2d5b;">${SECRET_CALENDAR_MESSAGE}</p>
        </div>
      `;
    }

    // Préparation des boutons
    choicesEl.classList.remove('visible');
    choicesEl.innerHTML = '';
    const choices = scene.getChoices ? scene.getChoices() : scene.choices;

    choices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.innerHTML = `<span class="choice-icon">${choice.icon}</span><span>${choice.text}</span>`;
      btn.addEventListener('click', () => {
        if (choice.action) choice.action();
        renderScene(choice.next);
      });
      choicesEl.appendChild(btn);
    });

    cardEl.classList.remove('fade-out');

    // Effet apparition progressive par mots
    fullHtmlBuffer = html;
    textEl.innerHTML = '';
    hintEl.classList.remove('hidden');
    isTyping = true;

    const tokens = html.match(/(<[^>]+>|[^<\s]+|\s+)/g) || [];
    let idx = 0;

    typingTimer = setInterval(() => {
      if (idx >= tokens.length) {
        finishTypingImmediately();
        return;
      }
      // Ajoute plusieurs tokens d'un coup si ce sont des balises HTML
      let chunk = tokens[idx++];
      while (chunk.startsWith('<') && idx < tokens.length) {
        chunk += tokens[idx++];
      }
      textEl.innerHTML += chunk;
    }, 32);
  }, 320);
}

// Lancement initial
renderScene('intro');