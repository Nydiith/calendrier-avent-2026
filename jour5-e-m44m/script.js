// =========================================================
// 1. SCINTILLEMENT SONORE DOUX À CHAQUE DÉCISION + FANFARE FINALE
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

// Petit scintillement cristallin court (2 micro-étincelles douces)
function playDecisionSparkle() {
  if (!soundEnabled) return;
  try {
    initAudio();
    const now = audioCtx.currentTime;
    const sparkleNotes = [1567.98, 2093.0]; // Sol6 -> Do7 très léger

    sparkleNotes.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';

      const start = now + idx * 0.045;
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.04, start + 0.09);

      gain.gain.setValueAtTime(0.0008, start);
      gain.gain.exponentialRampToValueAtTime(0.024, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + 0.12);
    });
  } catch (e) {
    // Ignore si l'audio n'est pas encore débloqué
  }
}

function playMagicChime(type = 'none') {
  if (!soundEnabled || (type !== 'house' && type !== 'victory')) return;
  try {
    initAudio();
    const now = audioCtx.currentTime;
    const notes =
      type === 'house'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
        : [587.33, 739.99, 880, 1174.66];

    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);

      gain.gain.setValueAtTime(0.001, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.09 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.65);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.7);
    });
  } catch (e) {
    // Ignore si l'audio n'est pas encore débloqué
  }
}

function triggerSparkleEffect() {
  playDecisionSparkle();

  cardEl.classList.remove('sparkle-pulse');
  void cardEl.offsetWidth;
  cardEl.classList.add('sparkle-pulse');

  for (let i = 0; i < 12; i++) {
    particles.push({
      x: canvas.width * (0.35 + Math.random() * 0.3),
      y: canvas.height * (0.35 + Math.random() * 0.3),
      r: Math.random() * 2.6 + 1.2,
      speedY: -(Math.random() * 1.4 + 0.4),
      speedX: (Math.random() - 0.5) * 1.4,
      alpha: 1,
      pulse: -0.025
    });
  }
}

document.getElementById('sound-toggle').addEventListener('click', (e) => {
  soundEnabled = !soundEnabled;
  e.currentTarget.textContent = soundEnabled ? '🔊' : '🔇';
  if (soundEnabled) playDecisionSparkle();
});

// =========================================================
// 2. PARTICULES ÉTOILÉES
// =========================================================
const canvas = document.getElementById('magic-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

for (let i = 0; i < 75; i++) {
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

function getParticleColor(alpha) {
  const house = document.body.dataset.house;
  if (house === 'serdaigle') return `rgba(94, 160, 255, ${alpha})`;
  if (house === 'gryffondor') return `rgba(248, 113, 113, ${alpha})`;
  if (house === 'poufsouffle') return `rgba(250, 204, 21, ${alpha})`;
  if (house === 'serpentard') return `rgba(52, 211, 153, ${alpha})`;
  return `rgba(245, 212, 115, ${alpha})`;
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
    ctx.fillStyle = getParticleColor(p.alpha);
    ctx.fill();
  });
  requestAnimationFrame(animateParticles);
}
animateParticles();

// =========================================================
// 3. ÉTAT DU JEU & CALCUL DES 4 MAISONS (10 CHOIX DE RÉPARTITION)
// =========================================================
const SECRET_CALENDAR_MESSAGE =
  "Bravo Edéa ! Ton parcours à Poudlard est unique et magique ! 🎁✨";

const HOUSES_INFO = {
  serdaigle: {
    id: 'serdaigle',
    badge: '🦅 Serdaigle',
    bannerTitle: '🦅 SERDAIGLE ! 🦅',
    motto: '« Esprit vif, sagesse et créativité »',
    roomName: 'la Tour Ouest'
  },
  gryffondor: {
    id: 'gryffondor',
    badge: '🦁 Gryffondor',
    bannerTitle: '🦁 GRYFFONDOR ! 🦁',
    motto: '« Courage, audace et noblesse de cœur »',
    roomName: 'la Tour des Lions'
  },
  poufsouffle: {
    id: 'poufsouffle',
    badge: '🦡 Poufsouffle',
    bannerTitle: '🦡 POUFSOUFFLE ! 🦡',
    motto: '« Loyauté, patience et entraide »',
    roomName: 'les cuisines et serres dorées'
  },
  serpentard: {
    id: 'serpentard',
    badge: '🐍 Serpentard',
    bannerTitle: '🐍 SERPENTARD ! 🐍',
    motto: '« Ruse, ambition et détermination »',
    roomName: 'les salles d’émeraude'
  }
};

const gameState = {
  inventory: [],
  wandLabel: '—',
  houseKey: null,
  houseBadge: 'En attente',
  scores: {
    serdaigle: 0,
    gryffondor: 0,
    poufsouffle: 0,
    serpentard: 0
  },
  foundHoneyCookie: false,
  endingType: 'curious',
  lastFeedback: ''
};

function addScore(houseScores) {
  Object.entries(houseScores).forEach(([house, pts]) => {
    gameState.scores[house] = (gameState.scores[house] || 0) + pts;
  });
}

function resolveHouse() {
  const entries = Object.entries(gameState.scores);
  entries.sort((a, b) => b[1] - a[1]);
  const winnerKey = entries[0][0];
  gameState.houseKey = winnerKey;
  gameState.houseBadge = HOUSES_INFO[winnerKey].badge;
  document.body.dataset.house = winnerKey;
}

function addItem(itemName) {
  if (!gameState.inventory.includes(itemName)) {
    gameState.inventory.push(itemName);
    updateBagBadge();
  }
}

function updateBagBadge() {
  const countEl = document.getElementById('bag-count');
  if (countEl) countEl.textContent = String(gameState.inventory.length);
}

// =========================================================
// 4. SCÉNARIO INTERACTIF (10 QUESTIONS DE RÉPARTITION + SAC + DÉTOURS)
// =========================================================
const scenes = {
  intro: {
    step: 0,
    chapter: 'Prologue • Voie 9 ¾',
    emblem: '✉️',
    title: 'Une Lettre pour Edéa',
    paragraphs: [
      "Par un matin d'hiver, un flocon de neige se pose sur ta fenêtre alors qu'une chouette blanche frappe doucement à la vitre. Le ciel est clair, froid et chargé d'une électricité joyeuse.",
      "Dans son bec se trouve une enveloppe épaisse scellée de cire : <strong>« Pour Edéa, élève invitée à Poudlard pour les fêtes d'hiver »</strong>.",
      "Direction la gare ! Une dizaine de choix — dont ta baguette et les questions du Choixpeau — détermineront ta Maison à chaque nouvelle partie."
    ],
    choicePrompt: 'Que décides-tu pour lancer ton voyage ?',
    choices: [
      { icon: '🚂', text: 'Franchir le mur de la voie 9 ¾ et monter dans le train', next: 'step1' }
    ]
  },

  step1: {
    step: 1,
    chapter: 'Étape 1 sur 5 • Le Poudlard Express',
    emblem: '🧳',
    title: 'Un seul trésor dans le sac',
    paragraphs: [
      "La vapeur du train enveloppe le quai dans un souffle chaud et doré. Les lanternes s'allument une à une le long des wagons.",
      "Tu ne peux glisser qu'un seul trésor magique dans ton sac avant le départ : il pourra te servir plus tard face aux épreuves du château."
    ],
    choicePrompt: 'Quel trésor glisses-tu dans ton sac ?',
    choices: [
      {
        icon: '🦉',
        text: 'Chouette Harfang (malicieuse et observatrice)',
        action: () => {
          addItem('Chouette Harfang');
          addScore({ serdaigle: 1, gryffondor: 1 });
        },
        next: 'train_exploration'
      },
      {
        icon: '🪶',
        text: 'Plume Enchantée (écrit des indices toute seule)',
        action: () => {
          addItem('Plume Enchantée');
          addScore({ serdaigle: 2, serpentard: 1 });
        },
        next: 'train_exploration'
      },
      {
        icon: '🐸',
        text: 'Chocogrenouille Porte-Bonheur',
        action: () => {
          addItem('Chocogrenouille');
          addScore({ poufsouffle: 2, gryffondor: 1 });
        },
        next: 'train_exploration'
      }
    ]
  },

  train_exploration: {
    step: 1,
    chapter: 'Étape 1 sur 5 • Le Compartiment',
    emblem: '🍬',
    title: 'Le chariot des friandises magiques',
    getParagraphs: () => {
      const base = [
        "Le train file à travers les montagnes enneigées. Dans le couloir, le chariot des friandises tinte doucement pendant que des rires fusent derrière les vitres."
      ];
      if (gameState.foundHoneyCookie) {
        base.push("Un <strong>Biscuit au Miel</strong> doré repose déjà dans ton sac.");
      } else {
        base.push("Tu as encore un instant avant d'arriver au château pour fouiller, tenter une fantaisie ou rejoindre l'accueil.");
      }
      return base;
    },
    choicePrompt: 'Comment occupes-tu la fin du trajet ?',
    getChoices: () => [
      {
        icon: '🍪',
        text: gameState.foundHoneyCookie
          ? 'Vérifier le chariot (tu as déjà pris un Biscuit au Miel)'
          : 'Négocier un Biscuit au Miel avec la sorcière du chariot',
        action: () => {
          if (!gameState.foundHoneyCookie) {
            gameState.foundHoneyCookie = true;
            addItem('Biscuit au Miel');
            addScore({ poufsouffle: 1, serpentard: 1 });
            gameState.lastFeedback = "Tu glisses un Biscuit au Miel dans ton sac à dos !";
          } else {
            gameState.lastFeedback = "La sorcière du chariot te sourit : « Tu as déjà le meilleur biscuit du wagon ! »";
          }
        },
        next: 'train_exploration'
      },
      {
        icon: '🎩',
        text: 'Essayer un chapeau sorcier abandonné sur le porte-bagages (déviation surprise)',
        action: () => addScore({ gryffondor: 1 }),
        next: 'detour_hat_trick'
      },
      {
        icon: '🪄',
        text: 'Passer choisir ta baguette avant d’entrer dans la Grande Salle',
        next: 'wand_choice'
      }
    ]
  },

  detour_hat_trick: {
    step: 1,
    chapter: 'Étape 1 sur 5 • Moment Inattendu',
    emblem: '🤡',
    title: 'Le Chapeau Éternueur',
    paragraphs: [
      "Tu poses un vieux chapeau pointu sur ta tête... et il se met à chanter l'opéra à tue-tête avant d'éternuer une pluie de confettis violets sur tes chaussures !",
      "Heureusement, un tableau voisin applaudit poliment ta prestation."
    ],
    choicePrompt: 'Et maintenant ?',
    choices: [
      { icon: '🎒', text: 'Retourner au compartiment avec les confettis', next: 'train_exploration' },
      { icon: '🪄', text: 'Se secouer et aller choisir sa baguette', next: 'wand_choice' }
    ]
  },

  // --- CHOIX 1 / 10 : LA BAGUETTE (icônes neutres, sans indice de Maison) ---
  wand_choice: {
    step: 2,
    chapter: 'Étape 2 sur 5 • Répartition (1/10)',
    emblem: '🪄',
    title: 'Quelle baguette choisis-tu ?',
    paragraphs: [
      "Avant la répartition, une malle de bois précieux s'ouvre devant toi. Quatre baguettes vibrent doucement à ton approche :",
      "Chaque bois et chaque cœur réagit à une façon différente d'aborder la magie."
    ],
    choicePrompt: 'Quelle baguette choisis-tu entre celles-ci ?',
    choices: [
      {
        icon: '🪄',
        text: 'Bois de saule et plume de phénix — souple, vive et inspirée',
        action: () => {
          gameState.wandLabel = 'Saule & Phénix';
          addScore({ serdaigle: 2, gryffondor: 1 });
        },
        next: 'hat_q2'
      },
      {
        icon: '✨',
        text: 'Bois de houx et cœur de dragon — ardente et intrépide',
        action: () => {
          gameState.wandLabel = 'Houx & Dragon';
          addScore({ gryffondor: 2, serpentard: 1 });
        },
        next: 'hat_q2'
      },
      {
        icon: '🪵',
        text: 'Bois de chêne et crin de licorne — chaleureuse, loyale et stable',
        action: () => {
          gameState.wandLabel = 'Chêne & Licorne';
          addScore({ poufsouffle: 2, serdaigle: 1 });
        },
        next: 'hat_q2'
      },
      {
        icon: '🔮',
        text: 'Bois d’if et ventricule de dragon — fine, rusée et ambitieuse',
        action: () => {
          gameState.wandLabel = 'If & Dragon';
          addScore({ serpentard: 2, serdaigle: 1 });
        },
        next: 'hat_q2'
      }
    ]
  },

  // --- CHOIX 2 / 10 ---
  hat_q2: {
    step: 2,
    chapter: 'Étape 2 sur 5 • Le Choixpeau (2/10)',
    emblem: '🎩',
    title: 'La porte secrète',
    paragraphs: [
      "Dans la Grande Salle illuminée de bougies flottantes, le <strong>Choixpeau Magique</strong> se pose sur ta tête :",
      "<em>« Hmm… Edéa… Si un passage secret se ferme devant toi à la dernière seconde, que fais-tu ? »</em>"
    ],
    choicePrompt: 'Quelle est ta réaction ?',
    choices: [
      { icon: '🧩', text: 'Analyser le mécanisme et trouver la logique cachée', action: () => addScore({ serdaigle: 2 }), next: 'hat_q3' },
      { icon: '⚔️', text: 'Foncer sans hésiter pour tenter de passer avant qu’il ne se referme', action: () => addScore({ gryffondor: 2 }), next: 'hat_q3' },
      { icon: '🤝', text: 'Aider un camarade coincé à passer en sécurité avant toi', action: () => addScore({ poufsouffle: 2 }), next: 'hat_q3' },
      { icon: '🗝️', text: 'Chercher un raccourci ou un levier dissimulé que personne n’a vu', action: () => addScore({ serpentard: 2 }), next: 'hat_q3' }
    ]
  },

  // --- CHOIX 3 / 10 ---
  hat_q3: {
    step: 2,
    chapter: 'Étape 2 sur 5 • Le Choixpeau (3/10)',
    emblem: '🎩',
    title: 'La fierté après l’épreuve',
    paragraphs: [
      "Le Choixpeau frémit doucement : <em>« Qu’est-ce qui te rend la plus fière après une belle réussite ? »</em>"
    ],
    choicePrompt: 'Choisis ce qui te ressemble le plus :',
    choices: [
      { icon: '✨', text: 'Avoir inventé une idée brillante ou résolu un mystère', action: () => addScore({ serdaigle: 2 }), next: 'hat_q4' },
      { icon: '🏆', text: 'Avoir osé relever un défi impressionnant malgré la peur', action: () => addScore({ gryffondor: 2 }), next: 'hat_q4' },
      { icon: '💛', text: 'Avoir fait équipe et partagé la joie avec tout le monde', action: () => addScore({ poufsouffle: 2 }), next: 'hat_q4' },
      { icon: '👑', text: 'Avoir mené ton plan jusqu’au bout avec style et sang-froid', action: () => addScore({ serpentard: 2 }), next: 'hat_q4' }
    ]
  },

  // --- CHOIX 4 / 10 ---
  hat_q4: {
    step: 2,
    chapter: 'Étape 2 sur 5 • Le Choixpeau (4/10)',
    emblem: '🎩',
    title: 'La fiole mystérieuse',
    paragraphs: [
      "Le Choixpeau poursuit : <em>« Tu trouves une fiole lumineuse sans étiquette sur une table de potions. »</em>"
    ],
    choicePrompt: 'Que fais-tu en premier ?',
    choices: [
      { icon: '📖', text: 'Consulter les ouvrages de potions pour identifier ses reflets', action: () => addScore({ serdaigle: 2 }), next: 'hat_q5' },
      { icon: '🔥', text: 'La goûter ou la tester prudemment pour voir quel sort elle libère', action: () => addScore({ gryffondor: 2 }), next: 'hat_q5' },
      { icon: '🛡️', text: 'La mettre de côté pour éviter qu’un autre élève ne s’en serve par accident', action: () => addScore({ poufsouffle: 2 }), next: 'hat_q5' },
      { icon: '🧪', text: 'La garder précieusement : elle pourrait être utile au bon moment', action: () => addScore({ serpentard: 2 }), next: 'hat_q5' }
    ]
  },

  // --- CHOIX 5 / 10 ---
  hat_q5: {
    step: 2,
    chapter: 'Étape 2 sur 5 • Le Choixpeau (5/10)',
    emblem: '🎩',
    title: 'Le lieu préféré du château',
    paragraphs: [
      "Le Choixpeau murmure : <em>« Quel endroit de Poudlard t’attire le plus le soir ? »</em>"
    ],
    choicePrompt: 'Quel lieu choisis-tu ?',
    choices: [
      { icon: '🔭', text: 'La tour d’astronomie ou la bibliothèque silencieuse', action: () => addScore({ serdaigle: 2 }), next: 'hat_q6' },
      { icon: '🔥', text: 'La grande cheminée où l’on raconte des histoires d’aventure', action: () => addScore({ gryffondor: 2 }), next: 'hat_q6' },
      { icon: '🌿', text: 'Les serres chaleureuses ou la salle commune accueillante', action: () => addScore({ poufsouffle: 2 }), next: 'hat_q6' },
      { icon: '🌙', text: 'Les couloirs calmes et secrets baignés de clair de lune', action: () => addScore({ serpentard: 2 }), next: 'hat_q6' }
    ]
  },

  // --- CHOIX 6 / 10 ---
  hat_q6: {
    step: 2,
    chapter: 'Étape 2 sur 5 • Le Choixpeau (6/10)',
    emblem: '🎩',
    title: 'Face à une injustice',
    paragraphs: [
      "Le Choixpeau devient plus grave : <em>« Si un élève est accusé à tort devant tout le monde, comment réagis-tu ? »</em>"
    ],
    choicePrompt: 'Quelle est ta réponse ?',
    choices: [
      { icon: '🕵️', text: 'Réunir les preuves et les faits pour démontrer la vérité', action: () => addScore({ serdaigle: 2 }), next: 'hat_q7' },
      { icon: '📣', text: 'Prendre la parole haut et fort pour le défendre immédiatement', action: () => addScore({ gryffondor: 2 }), next: 'hat_q7' },
      { icon: '🤗', text: 'Rester à ses côtés pour le soutenir et lui montrer qu’il n’est pas seul', action: () => addScore({ poufsouffle: 2 }), next: 'hat_q7' },
      { icon: '♟️', text: 'Observer qui a intérêt à l’accuser et retourner la situation', action: () => addScore({ serpentard: 2 }), next: 'hat_q7' }
    ]
  },

  // --- CHOIX 7 / 10 ---
  hat_q7: {
    step: 2,
    chapter: 'Étape 2 sur 5 • Le Choixpeau (7/10)',
    emblem: '🎩',
    title: 'Le jeu d’échecs ou l’énigme',
    paragraphs: [
      "Le Choixpeau s’amuse : <em>« On te propose un défi de stratégie ou d’adresse. »</em>"
    ],
    choicePrompt: 'Comment préfères-tu gagner ?',
    choices: [
      { icon: '🧠', text: 'En anticipant cinq coups à l’avance grâce à la réflexion', action: () => addScore({ serdaigle: 2 }), next: 'hat_q8' },
      { icon: '⚡', text: 'En tentant un coup audacieux que personne n’attendait', action: () => addScore({ gryffondor: 2 }), next: 'hat_q8' },
      { icon: '🌱', text: 'En jouant loyalement et en progressant étape par étape', action: () => addScore({ poufsouffle: 2 }), next: 'hat_q8' },
      { icon: '🎯', text: 'En gardant tes meilleures cartes secrètes jusqu’à la fin', action: () => addScore({ serpentard: 2 }), next: 'hat_q8' }
    ]
  },

  // --- CHOIX 8 / 10 ---
  hat_q8: {
    step: 2,
    chapter: 'Étape 2 sur 5 • Le Choixpeau (8/10)',
    emblem: '🎩',
    title: 'La créature magique blessée',
    paragraphs: [
      "Le Choixpeau chuchote : <em>« Dans la forêt, tu croises une créature magique effrayée. »</em>"
    ],
    choicePrompt: 'Comment approches-tu ?',
    choices: [
      { icon: '🦅', text: 'En étudiant d’abord ses attitudes pour comprendre ce qui l’inquiète', action: () => addScore({ serdaigle: 2 }), next: 'hat_q9' },
      { icon: '🦁', text: 'En t’avançant calmement mais fermement pour la protéger', action: () => addScore({ gryffondor: 2 }), next: 'hat_q9' },
      { icon: '🦡', text: 'En lui offrant de la douceur, du temps et de la patience', action: () => addScore({ poufsouffle: 2 }), next: 'hat_q9' },
      { icon: '🐍', text: 'En restant attentive à ses mouvements tout en gagnant sa confiance', action: () => addScore({ serpentard: 2 }), next: 'hat_q9' }
    ]
  },

  // --- CHOIX 9 / 10 ---
  hat_q9: {
    step: 2,
    chapter: 'Étape 2 sur 5 • Le Choixpeau (9/10)',
    emblem: '🎩',
    title: 'Le trésor convoité',
    paragraphs: [
      "Le Choixpeau demande : <em>« Si tu trouvais un objet magique très puissant, qu’en ferais-tu ? »</em>"
    ],
    choicePrompt: 'Quel est ton choix ?',
    choices: [
      { icon: '📜', text: 'Percer le secret de son fonctionnement et de son histoire', action: () => addScore({ serdaigle: 2 }), next: 'hat_q10' },
      { icon: '🌟', text: 'M’en servir pour accomplir de grandes choses et aider', action: () => addScore({ gryffondor: 2 }), next: 'hat_q10' },
      { icon: '🎁', text: 'Le partager ou le mettre au service du bien commun', action: () => addScore({ poufsouffle: 2 }), next: 'hat_q10' },
      { icon: '💎', text: 'Le protéger jalousement pour en faire un atout unique', action: () => addScore({ serpentard: 2 }), next: 'hat_q10' }
    ]
  },

 // --- CHOIX 10 / 10 (icônes neutres) ---
  hat_q10: {
    step: 2,
    chapter: 'Étape 2 sur 5 • Le Choixpeau (10/10)',
    emblem: '🎩',
    title: 'Le dernier mot avant le verdict',
    paragraphs: [
      "Le Choixpeau s’immobilise : <em>« Dernière question, Edéa… Quel mot résume le mieux l’élève que tu veux être ? »</em>"
    ],
    choicePrompt: 'Choisis ton mot :',
    choices: [
      { icon: '✦', text: 'Curiosité', action: () => addScore({ serdaigle: 2 }), next: 'step2_result' },
      { icon: '✦', text: 'Bravoure', action: () => addScore({ gryffondor: 2 }), next: 'step2_result' },
      { icon: '✦', text: 'Fidélité', action: () => addScore({ poufsouffle: 2 }), next: 'step2_result' },
      { icon: '✦', text: 'Audace stratégique', action: () => addScore({ serpentard: 2 }), next: 'step2_result' }
    ]
  },

  step2_result: {
    step: 2,
    chapter: 'Étape 2 sur 5 • Ta Maison',
    emblem: '🎩',
    isHouseReveal: true,
    action: () => {
      resolveHouse();
    },
    getTitle: () => 'Le Choixpeau a tranché !',
    getParagraphs: () => {
      const info = HOUSES_INFO[gameState.houseKey];
      return [
        `Le Choixpeau hésite un instant, sent l'énergie de ta baguette (${gameState.wandLabel}) et proclame sa décision :`,
        `<em>« C'est décidé pour toi, Edéa… bienvenue à <strong>${info.badge.replace(/^[^\s]+\s/, '')}</strong> ! »</em>`,
        `Les acclamations résonnent dans la salle tandis que tu te diriges vers ${info.roomName}.`
      ];
    },
    choicePrompt: 'Poursuis ton aventure :',
    choices: [
      { icon: '✨', text: 'Continuer vers la soirée des fêtes', next: 'step3' }
    ]
  },

  step3: {
    step: 3,
    chapter: 'Étape 3 sur 5 • Le Mystère des Fêtes',
    emblem: '🗝️',
    title: 'La Clé Étoilée a disparu !',
    paragraphs: [
      "Alors que la fête se prépare, panique : un petit <strong>Niffleur chapardeur</strong> a filé avec la <strong>Clé Étoilée</strong> qui ouvre le coffre des présents d'hiver !",
      "Tu peux foncer vers la bibliothèque ou demander un conseil avant d'agir."
    ],
    choicePrompt: 'Que fais-tu en premier ?',
    choices: [
      { icon: '📚', text: 'Poursuivre le Niffleur vers la bibliothèque', next: 'step4' },
      { icon: '👻', text: 'Demander conseil à un fantôme du château', next: 'ghost_tip' }
    ]
  },

  ghost_tip: {
    step: 3,
    chapter: 'Étape 3 sur 5 • Conseil',
    emblem: '👻',
    title: 'Un murmure dans les ombres',
    action: () => {
      gameState.lastFeedback = "Le fantôme te glisse : « Les Niffleurs adorent ce qui brille ou ce qui sent bon le miel. Ouvre ton Sac (🎒) si tu as trouvé un objet ! »";
    },
    paragraphs: [
      "Un fantôme argenté flotte près des colonnes : <em>« Il s'est glissé derrière les vieux grimoires de la bibliothèque. »</em>"
    ],
    choicePrompt: 'Tu sais où il se cache :',
    choices: [
      { icon: '📚', text: 'Rejoindre le Niffleur à la bibliothèque', next: 'step4' }
    ]
  },

  step4: {
    step: 4,
    chapter: 'Étape 4 sur 5 • La Bibliothèque',
    emblem: '🦡',
    title: 'Face au Niffleur malicieux',
    itemUses: {
      'Biscuit au Miel': {
        feedback: "Tu tends le Biscuit au Miel : le Niffleur renifle, pose délicatement la Clé Étoilée et croque le biscuit avec bonheur !",
        endingType: 'heart',
        next: 'step5'
      },
      'Chouette Harfang': {
        feedback: "Ta Chouette Harfang pousse un petit hululement amical : intrigué, le Niffleur lâche la Clé Étoilée !",
        endingType: 'heart',
        next: 'step5'
      },
      'Plume Enchantée': {
        feedback: "Ta Plume Enchantée trace une petite étoile dorée dans l'air : captivé, le Niffleur laisse glisser la Clé Étoilée vers toi !",
        endingType: 'clever',
        next: 'step5'
      },
      'Chocogrenouille': {
        feedback: "Tu sors ta Chocogrenouille porte-bonheur : le Niffleur fait un bond de côté et abandonne la Clé Étoilée !",
        endingType: 'clever',
        next: 'step5'
      }
    },
    paragraphs: [
      "Derrière une pile de grimoires, le Niffleur serre la <strong>Clé Étoilée</strong> contre son ventre.",
      "Tu peux <strong>ouvrir ton Sac (🎒)</strong> pour essayer un objet sur lui, ou utiliser ta baguette."
    ],
    choicePrompt: 'Comment vas-tu récupérer la Clé Étoilée ?',
    choices: [
      {
        icon: '✨',
        text: 'Faire scintiller une fausse pièce dorée avec ta baguette',
        action: () => { gameState.endingType = 'illusion'; },
        next: 'step5'
      },
      {
        icon: '🪶',
        text: 'Lui chatouiller doucement le ventre pour le faire rire',
        action: () => { gameState.endingType = 'clever'; },
        next: 'step5'
      }
    ]
  },

  step5: {
    step: 5,
    chapter: 'Étape 5 sur 5 • Dénouement',
    emblem: '🏆',
    isEnding: true,
    getTitle: () => {
      if (gameState.endingType === 'illusion') return "L'Illusionniste de Poudlard";
      if (gameState.endingType === 'heart') return "L'Amie des Créatures Magiques";
      return "L'Exploratrice Astucieuse";
    },
    getParagraphs: () => {
      const houseName = HOUSES_INFO[gameState.houseKey]?.badge || 'Poudlard';
      if (gameState.endingType === 'illusion') {
        return [
          "Une pièce d'or lumineuse tournoie dans les airs : le Niffleur lâche aussitôt la Clé Étoilée !",
          `Tu récupères la clé avec ta baguette (${gameState.wandLabel}) et la fête de ${houseName} peut commencer grâce à toi.`
        ];
      }
      if (gameState.endingType === 'heart') {
        return [
          "Avec douceur et malice, tu as gagné la confiance du Niffleur et récupéré la Clé Étoilée !",
          `Toute la maison ${houseName} applaudit ton grand cœur.`
        ];
      }
      return [
        "Le Niffleur éclate d'un petit rire couinant et libère la Clé Étoilée !",
        `La fête d'hiver de ${houseName} démarre sous les étoiles et les rires.`
      ];
    },
    choicePrompt: 'Envie de rejouer pour tenter une autre Maison ou une autre baguette ?',
    choices: [
      { icon: '🔄', text: 'Recommencer une nouvelle aventure', next: 'restart' }
    ]
  }
};

// =========================================================
// 5. MOTEUR D'AFFICHAGE + MODALE DU SAC À DOS
// =========================================================
const cardEl = document.getElementById('parchment-card');
const emblemEl = document.getElementById('scene-emblem');
const titleEl = document.getElementById('scene-title');
const textEl = document.getElementById('story-text');
const choicesEl = document.getElementById('choices-container');
const hintEl = document.getElementById('tap-hint');
const progressHeader = document.getElementById('progress-header');
const chapterLabel = document.getElementById('chapter-label');
const adventureHud = document.getElementById('adventure-hud');
const hudWand = document.getElementById('hud-wand');
const hudHouse = document.getElementById('hud-house');

const bagModal = document.getElementById('bag-modal');
const bagItemsList = document.getElementById('bag-items-list');

let currentSceneKey = 'intro';
let typingTimer = null;
let isTyping = false;
let fullHtmlBuffer = '';

function openBagModal() {
  bagItemsList.innerHTML = '';
  if (gameState.inventory.length === 0) {
    bagItemsList.innerHTML = '<p class="bag-empty-msg">Ton sac est encore vide pour le moment.</p>';
  } else {
    gameState.inventory.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bag-item-btn';
      btn.innerHTML = `<span>📦 <strong>${item}</strong></span><small>Utiliser ici</small>`;
      btn.addEventListener('click', () => useItemOnCurrentScene(item));
      bagItemsList.appendChild(btn);
    });
  }
  bagModal.hidden = false;
}

function closeBagModal() {
  bagModal.hidden = true;
}

function useItemOnCurrentScene(itemName) {
  closeBagModal();
  const scene = scenes[currentSceneKey];
  const itemUses = scene?.itemUses || {};

  if (itemUses[itemName]) {
    const rule = itemUses[itemName];
    if (rule.endingType) gameState.endingType = rule.endingType;
    gameState.lastFeedback = rule.feedback;
    if (rule.next) {
      renderScene(rule.next);
    }
  } else {
    gameState.lastFeedback = `Tu essaies « ${itemName} » ici, mais rien de spécial ne se produit pour l'instant.`;
    renderScene(currentSceneKey);
  }
}

document.getElementById('open-bag-btn').addEventListener('click', openBagModal);
document.getElementById('close-bag-btn').addEventListener('click', closeBagModal);
bagModal.addEventListener('click', (e) => {
  if (e.target === bagModal) closeBagModal();
});

function updateProgress(step, chapterText) {
  if (step === 0) {
    progressHeader.classList.remove('visible');
    adventureHud.hidden = true;
    return;
  }
  progressHeader.classList.add('visible');
  chapterLabel.textContent = chapterText;
  document.querySelectorAll('.step-dot').forEach((dot) => {
    const dotStep = Number(dot.dataset.step);
    dot.classList.toggle('active', dotStep <= step);
  });

  adventureHud.hidden = false;
  hudWand.textContent = `Baguette : ${gameState.wandLabel}`;
  hudHouse.textContent = `Maison : ${gameState.houseBadge}`;
  updateBagBadge();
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

function resetGameState() {
  gameState.inventory = [];
  gameState.wandLabel = '—';
  gameState.houseKey = null;
  gameState.houseBadge = 'En attente';
  gameState.scores = {
    serdaigle: 0,
    gryffondor: 0,
    poufsouffle: 0,
    serpentard: 0
  };
  gameState.foundHoneyCookie = false;
  gameState.endingType = 'curious';
  gameState.lastFeedback = '';
  document.body.dataset.house = 'none';
  updateBagBadge();
}

function renderScene(sceneKey) {
  if (sceneKey === 'restart') {
    resetGameState();
    renderScene('intro');
    return;
  }

  currentSceneKey = sceneKey;
  const scene = scenes[sceneKey];
  if (scene.action) scene.action();

  cardEl.classList.add('fade-out');

  setTimeout(() => {
    if (scene.isHouseReveal) {
      playMagicChime('house');
    } else if (scene.isEnding) {
      playMagicChime('victory');
    }

    updateProgress(scene.step, scene.chapter);
    emblemEl.textContent = scene.emblem;
    titleEl.textContent = scene.getTitle ? scene.getTitle() : scene.title;

    const paragraphs = scene.getParagraphs ? scene.getParagraphs() : scene.paragraphs;
    let html = paragraphs.map((p) => `<p>${p}</p>`).join('');

    if (gameState.lastFeedback) {
      html += `<div class="feedback-banner">✨ ${gameState.lastFeedback}</div>`;
      gameState.lastFeedback = '';
    }

    if (scene.isHouseReveal && gameState.houseKey) {
      const info = HOUSES_INFO[gameState.houseKey];
      html += `
        <div class="house-banner">
          <h2>${info.bannerTitle}</h2>
          <p style="margin:0; font-size:1.05rem;">${info.motto}</p>
        </div>
      `;
    }

    if (scene.isEnding) {
      const bagText = gameState.inventory.length
        ? gameState.inventory.join(', ')
        : 'Aucun objet gardé';
      html += `
        <div class="secret-gift-box">
          <h3>🎁 Message du Calendrier de l'Avent</h3>
          <p style="margin:0; font-weight:600; color:#1b2d5b;">${SECRET_CALENDAR_MESSAGE}</p>
          <p class="journey-summary">
            Maison : <strong>${gameState.houseBadge}</strong> • Baguette : <strong>${gameState.wandLabel}</strong><br>
            Sac : <strong>${bagText}</strong>
          </p>
        </div>
      `;
    }

    choicesEl.classList.remove('visible');
    choicesEl.innerHTML = '';

    if (scene.choicePrompt) {
      const lead = document.createElement('p');
      lead.className = 'choice-lead';
      lead.textContent = scene.choicePrompt;
      choicesEl.appendChild(lead);
    }

    const choices = scene.getChoices ? scene.getChoices() : scene.choices;

    choices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.innerHTML = `<span class="choice-icon">${choice.icon}</span><span>${choice.text}</span>`;
      btn.addEventListener('click', () => {
        triggerSparkleEffect();
        if (choice.action) choice.action();
        renderScene(choice.next);
      });
      choicesEl.appendChild(btn);
    });

    cardEl.classList.remove('fade-out');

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
      let chunk = tokens[idx++];
      while (chunk.startsWith('<') && idx < tokens.length) {
        chunk += tokens[idx++];
      }
      textEl.innerHTML += chunk;
    }, 26);
  }, 260);
}

renderScene('intro');