// === PERSONNALISE TON MESSAGE DU CALENDRIER ICI ===
const SECRET_CALENDAR_REWARD =
  "Félicitations Wiwi ! J'espère ne pas avoir trop dénaturé le monde de WOW et que ca t'a plu ! 🎁🍻";

const RACES_DATA = {
  pandaren: { label: "Pandaren", icon: "🐼", bonusText: "Votre nature pandarène résonne avec l'esprit de la vallée." },
  humain: { label: "Humain", icon: "🦁", bonusText: "Votre formation d'Hurlevent aiguise votre sens tactique." },
  elfe_nuit: { label: "Elfe de la Nuit", icon: "🌙", bonusText: "Vos sens millénaires perçoivent les flux de la nature." },
  orc: { label: "Orc", icon: "🪓", bonusText: "Votre sang bouillonne face au danger imminent." },
  reprouve: { label: "Réprouvé", icon: "💀", bonusText: "La mort vous a déjà effleuré ; les murmures de l'ombre ne vous effraient pas." },
  elfe_sang: { label: "Elfe de Sang", icon: "🔥", bonusText: "Votre affinité arcanique détecte immédiatement les anomalies magiques." }
};

const CLASSES_DATA = {
  moine: { label: "Moine", icon: "☯️" },
  paladin: { label: "Paladin", icon: "🛡️" },
  mage: { label: "Mage", icon: "❄️" },
  voleur: { label: "Voleur", icon: "🗡️" },
  dk: { label: "Chevalier de la Mort", icon: "⚔️" }
};

// =========================================================
// OBJETS DU SAC À DOS (Avec infobulles style WoW)
// =========================================================
const ITEMS_DB = {
  the_brume: {
    id: "the_brume",
    name: "Thé de Brume Apaisante",
    icon: "🍵",
    quality: "rare",
    type: "Consommable alchimique",
    desc: "Une infusion rare préparée par les herboristes de Tian. Dissipe la confusion mentale et apaise l'influence des Sha.",
    flavor: "« Buvez lentement. Même la tempête la plus violente finit par s'incliner devant une tasse chaude. »"
  },
  lanterne_jade: {
    id: "lanterne_jade",
    name: "Lanterne du Serpent de Jade",
    icon: "🏮",
    quality: "quest",
    type: "Relique du Temple",
    desc: "Brille d'une flamme émeraude capable de révéler les illusions cachées et de dissiper les barrières d'ombre.",
    flavor: "« La lumière de Yu'lon guide ceux qui cherchent la vérité. »"
  },
  parchemin_pandashan: {
    id: "parchemin_pandashan",
    name: "Codex des Quatre Astres",
    icon: "📜",
    quality: "rare",
    type: "Archive ancienne",
    desc: "Contient le serment sacré des Pandashan : « D'abord la Sagesse du Serpent (Yu'lon), puis la Force du Tigre (Xuen), ensuite la Résilience du Buffle (Niuzao), et enfin l'Espoir de la Grue (Chi-Ji). »",
    flavor: "« L'ordre des Astres est la clé de tous les sceaux de Pandarie. »"
  },
  eclat_sha: {
    id: "eclat_sha",
    name: "Cœur Cristallisé du Sha",
    icon: "🔮",
    quality: "epic",
    type: "Artefact Corrompu",
    desc: "Un fragment pulsant d'énergie du Vide. Il murmure des promesses de puissance absolue à quiconque ose le saisir.",
    flavor: "« Pourquoi servir la lumière quand vous pouvez devenir un dieu ? »"
  },
  biere_legendaire: {
    id: "biere_legendaire",
    name: "Tonnelet de Brune-d'Orage Millésimée",
    icon: "🍺",
    quality: "epic",
    type: "Chef-d'œuvre de Maître Brasseur",
    desc: "La légendaire cuvée secrète de Chen Brune-d'Orage. Son arôme seul suffit à ramener la joie dans les cœurs les plus sombres.",
    flavor: "« Le vrai secret de l'équilibre tient dans le houblon. »"
  },
  cle_crypte: {
    id: "cle_crypte",
    name: "Clé Runique des Pandashan",
    icon: "🗝️",
    quality: "quest",
    type: "Clé de sanctuaire",
    desc: "Ouvre la herse scellée menant aux profondeurs du Sanctuaire Intérieur.",
    flavor: "« Forgée dans l'acier-esprit des montagnes de Kun-Lai. »"
  }
};

// =========================================================
// SCÉNARIO COMPLET (4 ACTES + EXPLORATION LIBRE + 5 FINS)
// =========================================================
const STORY_NODES = {
  // ---------------- ACTE I : ARRIVÉE & PREMIERS CHOIX ----------------
  debut: {
    act: "ACTE I • LES BRUMES DE JADE",
    title: "Le Monastère Assiégé",
    text: (state) => [
      `La neige tombe en flocons épais sur les toits incurvés du <strong>Monastère de Tian</strong>. ${RACES_DATA[state.race].bonusText}`,
      `Depuis trois nuits, un grondement sourd monte des profondeurs du <strong>Temple du Serpent de Jade</strong>. Le ciel d'ordinaire paisible s'est strié d'éclairs violets, et des volutes noires — la marque maudite des <strong>Sha</strong> — rampent le long des escaliers de pierre.`,
      `À l'entrée de la cour, deux figures s'affrontent déjà du regard : <strong>Maître Ren</strong>, un vieux moine blessé qui tente de maintenir une barrière de Chi, et <strong>Kaelen</strong>, un émissaire sombre venu récupérer l'énergie de la faille pour en faire une arme.`,
      `Maître Ren vous aperçoit : <em>« ${state.name} ! La faille sous le temple s'ouvre ! Les quatre voies du monastère détiennent les reliques pour l'atteindre, mais prenez garde : chaque pas ici nourrit soit votre sagesse, soit votre orgueil... »</em>`
    ],
    choices: [
      {
        text: "☯️ Méditer brièvement aux côtés de Maître Ren pour stabiliser son bouclier de Chi",
        effect: { serenity: 15, corruption: 0, quest: "Vous avez aidé Maître Ren à contenir la brèche." },
        next: "cour_centrale"
      },
      {
        text: "⚔️ Interroger rudement Kaelen sur ses véritables intentions",
        effect: { serenity: -5, corruption: 10, quest: "Kaelen convoite le cœur du Sha sous le temple." },
        next: "cour_centrale"
      },
      {
        text: "🍺 [Pandaren] Partager une gourde d'eau-de-vie de riz avec les gardes blessés",
        condition: (s) => s.race === "pandaren",
        tag: "Racial : Pandaren",
        effect: { serenity: 20, corruption: 0, item: "the_brume", quest: "Les gardes reconnaissants vous ont confié du Thé de Brume." },
        next: "cour_centrale"
      },
      {
        text: "🔥 [Elfe de Sang / Mage] Analyser immédiatement la signature arcanique de la faille",
        condition: (s) => s.race === "elfe_sang" || s.heroClass === "mage",
        tag: "Arcanes",
        effect: { serenity: 0, corruption: 15, quest: "Vous avez détecté un artefact du Vide au fond du sanctuaire." },
        next: "cour_centrale"
      }
    ]
  },

  // ---------------- ACTE II : HUB D'EXPLORATION LIBRE ----------------
  cour_centrale: {
    act: "ACTE II • EXPLORATION DU SANCTUAIRE",
    title: "La Cour des Quatre Vents",
    text: (state) => {
      const hasLantern = state.inventory.includes("lanterne_jade");
      const hasCodex = state.inventory.includes("parchemin_pandashan");
      const hasKey = state.inventory.includes("cle_crypte");
      return [
        `Vous vous tenez au centre de la <strong>Cour des Quatre Vents</strong>. De là, quatre passages mènent aux différentes ailes du domaine, tandis qu'au nord se dresse l'immense <strong>Porte du Sanctuaire Intérieur</strong>, verrouillée par un sceau runique.`,
        hasKey
          ? `✅ <strong>La Porte du Sanctuaire Intérieur est déverrouillée !</strong> Vous pouvez descendre affronter le cœur de la faille quand vous serez prêt.`
          : `Pour franchir la Porte Nord, vous devez explorer les ailes du monastère, rassembler des indices et percer le mystère du sceau.`,
        `<em>Progression :</em> Lanterne de Jade (${hasLantern ? "Obtenue" : "Manquante"}) • Codex des Astres (${hasCodex ? "Obtenu" : "Manquant"}) • Sceau Nord (${hasKey ? "Ouvert" : "Verrouillé"}).`
      ];
    },
    choices: [
      {
        text: "🏮 Explorer l'Aile Est : Le Sanctuaire de Yu'lon (Lumière & Illusions)",
        next: "aile_est"
      },
      {
        text: "📜 Explorer l'Aile Ouest : Les Archives des Pandashan",
        next: "aile_ouest"
      },
      {
        text: "🍺 Explorer l'Aile Sud : La Cave de Brune-d'Orage",
        next: "aile_sud"
      },
      {
        text: "🔮 S'approcher de la Porte du Sanctuaire Intérieur (Sceau des Astres)",
        next: "porte_sanctuaire"
      },
      {
        text: "⬇️ Descendre dans les Profondeurs du Temple (Acte III - Point de non-retour)",
        condition: (s) => s.inventory.includes("cle_crypte"),
        tag: "Suite de l'histoire",
        next: "acte3_entree"
      }
    ]
  },

  // --- AILE EST : LANTERNE DE JADE ---
  aile_est: {
    act: "ACTE II • AILE EST",
    title: "Le Sanctuaire de Yu'lon",
    text: (state) => [
      `Le sanctuaire dédié au Serpent de Jade est plongé dans une pénombre glaciale. Au centre flotte la <strong>Lanterne du Serpent de Jade</strong>, entourée d'un cercle d'ombres chuchotantes qui tentent de vous dissuader d'avancer.`,
      `<em class="sha-whisper">« Recule, mortel... Tes doutes te trahiront... »</em>`
    ],
    useItem: {
      the_brume: {
        feedback: "🍵 Vous buvez une gorgée de Thé de Brume Apaisante. Votre esprit devient limpide comme un lac de montagne : les murmures des Sha se dissipent instantanément et vous saisissez la Lanterne sans effort !",
        giveItem: "lanterne_jade",
        serenity: 15,
        next: "aile_est"
      }
    },
    choices: [
      {
        text: "🏮 Prendre la Lanterne de Jade",
        condition: (s) => !s.inventory.includes("lanterne_jade"),
        effect: { item: "lanterne_jade", serenity: 10 },
        next: "aile_est_pris"
      },
      {
        text: "☯️ [Moine] Canaliser votre Chi pour purifier l'autel",
        condition: (s) => s.heroClass === "moine" && !s.flags.autel_purifie,
        tag: "Classe : Moine",
        effect: { flag: "autel_purifie", serenity: 20, item: "lanterne_jade", quest: "Vous avez purifié l'autel de Yu'lon par votre maîtrise du Chi." },
        next: "aile_est_pris"
      },
      {
        text: "🛡️ [Paladin] Invoquer la Lumière Sacrée pour pulvériser les ombres",
        condition: (s) => s.heroClass === "paladin" && !s.flags.autel_purifie,
        tag: "Classe : Paladin",
        effect: { flag: "autel_purifie", serenity: 15, item: "lanterne_jade" },
        next: "aile_est_pris"
      },
      {
        text: "↩️ Revenir à la Cour des Quatre Vents",
        next: "cour_centrale"
      }
    ]
  },

  aile_est_pris: {
    act: "ACTE II • AILE EST",
    title: "La Flamme Émeraude",
    text: () => [
      `La <strong>Lanterne du Serpent de Jade</strong> brûle désormais dans votre main d'une lueur chaude et rassurante. Les ombres du sanctuaire reculent devant son éclat.`
    ],
    choices: [
      { text: "↩️ Revenir à la Cour des Quatre Vents", next: "cour_centrale" }
    ]
  },

  // --- AILE OUEST : ARCHIVES & ÉCLAT DU SHA ---
  aile_ouest: {
    act: "ACTE II • AILE OUEST",
    title: "Les Archives des Pandashan",
    text: (state) => [
      `Des milliers de rouleaux de soie tapissent les murs de cette bibliothèque silencieuse. Sur un lutrin central repose le <strong>Codex des Quatre Astres</strong>.`,
      `Mais dans l'angle le plus sombre de la pièce, derrière un paravent déchiré, pulse un <strong>Cœur Cristallisé du Sha</strong> abandonné par Kaelen. Son aura violette attire irrésistiblement votre regard...`
    ],
    choices: [
      {
        text: "📜 Lire et emporter le Codex des Quatre Astres",
        condition: (s) => !s.inventory.includes("parchemin_pandashan"),
        effect: { item: "parchemin_pandashan", serenity: 5, quest: "Ordre des Astres découvert : Serpent ➔ Tigre ➔ Buffle ➔ Grue." },
        next: "aile_ouest"
      },
      {
        text: "🔮 Saisir le Cœur Cristallisé du Sha (Pouvoir interdit)",
        condition: (s) => !s.inventory.includes("eclat_sha"),
        tag: "Corruption +25%",
        effect: { item: "eclat_sha", corruption: 25, serenity: -15, quest: "Vous avez gardé un fragment du Sha dans votre sac..." },
        next: "aile_ouest_sha"
      },
      {
        text: "🌙 [Elfe de la Nuit / Voleur] Fouiller le double-fond du bureau des Pandashan",
        condition: (s) => (s.race === "elfe_nuit" || s.heroClass === "voleur") && !s.inventory.includes("the_brume"),
        tag: "Furtivité",
        effect: { item: "the_brume", serenity: 10 },
        next: "aile_ouest"
      },
      {
        text: "↩️ Revenir à la Cour des Quatre Vents",
        next: "cour_centrale"
      }
    ]
  },

  aile_ouest_sha: {
    act: "ACTE II • AILE OUEST",
    title: "Le Murmure de l'Orgueil",
    text: () => [
      `Dès que vos doigts effleurent le cristal noir, une décharge glaciale remonte le long de votre bras. Votre vision se teinte brièvement de violet.`,
      `<em class="sha-whisper">« Oui... Tu n'es pas un simple disciple. Avec moi, personne ne pourra plus jamais te dicter ta conduite... »</em>`
    ],
    choices: [
      { text: "↩️ Revenir à la Cour des Quatre Vents", next: "cour_centrale" }
    ]
  },

  // --- AILE SUD : LA CAVE DE BRUNE-D'ORAGE ---
  aile_sud: {
    act: "ACTE II • AILE SUD",
    title: "La Cave de Brune-d'Orage",
    text: (state) => [
      `L'odeur riche du houblon grillé et du miel sauvage emplit cette salle voûtée. Un vieux tonneau gravé du sceau de <strong>Chen Brune-d'Orage</strong> est protégé par une grille verrouillée, plongée dans un brouillard surnaturel.`,
      state.inventory.includes("lanterne_jade")
        ? `La lumière de votre <strong>Lanterne de Jade</strong> perce le brouillard et révèle un mécanisme caché sur le côté du fût !`
        : `Le brouillard noir est trop épais pour distinguer le mécanisme de la grille. Il vous faudrait une lumière magique pour y voir clair.`
    ],
    useItem: {
      lanterne_jade: {
        feedback: "🏮 Vous brandissez la Lanterne de Jade ! Le brouillard d'ombre s'évapore et le verrou s'ouvre dans un déclic métallique. Vous récupérez le Tonnelet de Brune-d'Orage Millésimée !",
        giveItem: "biere_legendaire",
        serenity: 15,
        next: "aile_sud"
      }
    },
    choices: [
      {
        text: "🍺 Récupérer le Tonnelet de Brune-d'Orage Millésimée",
        condition: (s) => s.inventory.includes("lanterne_jade") && !s.inventory.includes("biere_legendaire"),
        effect: { item: "biere_legendaire", serenity: 15, quest: "Vous possédez la cuvée légendaire de Chen Brune-d'Orage !" },
        next: "aile_sud"
      },
      {
        text: "🍵 Prendre une fiole de Thé de Brume sur l'étagère",
        condition: (s) => !s.inventory.includes("the_brume"),
        effect: { item: "the_brume", serenity: 5 },
        next: "aile_sud"
      },
      {
        text: "↩️ Revenir à la Cour des Quatre Vents",
        next: "cour_centrale"
      }
    ]
  },

  // --- PORTE DU SANCTUAIRE : ÉNIGME DES 4 ASTRES ---
  porte_sanctuaire: {
    act: "ACTE II • LE SCEAU DES ASTRES",
    title: "La Porte du Sanctuaire Intérieur",
    text: (state) => [
      `Quatre statues colossales encadrent la porte de jade : <strong>Yu'lon le Serpent</strong>, <strong>Xuen le Tigre Blanc</strong>, <strong>Niuzao le Buffle Noir</strong> et <strong>Chi-Ji la Grue Rouge</strong>.`,
      state.inventory.includes("cle_crypte")
        ? `Les quatre statues brillent d'une lumière harmonieuse. Le passage vers les profondeurs est grand ouvert.`
        : `Une inscription gravée dans la pierre indique : <em>« Frappe les quatre Astres dans l'ordre du serment ancestral pour obtenir la Clé des Pandashan. »</em> (Indice : consultez le Codex des Quatre Astres dans votre sac si vous l'avez trouvé).`
    ],
    puzzle: (state) =>
      state.inventory.includes("cle_crypte")
        ? null
        : {
            title: "🧩 Énigme du Sceau des Quatre Astres",
            prompt: "Activez les 4 statues dans le bon ordre :",
            options: [
              { id: "tigre", label: "🐯 Tigre (Xuen)" },
              { id: "serpent", label: "🐉 Serpent (Yu'lon)" },
              { id: "grue", label: "🦩 Grue (Chi-Ji)" },
              { id: "buffle", label: "🐂 Buffle (Niuzao)" }
            ],
            solution: ["serpent", "tigre", "buffle", "grue"],
            onSolve: {
              item: "cle_crypte",
              serenity: 15,
              feedback: "✨ Les quatre statues s'illuminent tour à tour dans un accord céleste ! La Clé Runique des Pandashan descend lentement devant vous."
            }
          },
    choices: [
      {
        text: "⬇️ Franchir la porte et descendre dans les Profondeurs du Temple",
        condition: (s) => s.inventory.includes("cle_crypte"),
        tag: "Acte III",
        next: "acte3_entree"
      },
      {
        text: "↩️ Revenir à la Cour des Quatre Vents",
        next: "cour_centrale"
      }
    ]
  },

  // ---------------- ACTE III : LE CŒUR DU TEMPLE ----------------
  acte3_entree: {
    act: "ACTE III • LE CŒUR DU TEMPLE",
    title: "L'Autel du Serpent brisé",
    text: (state) => [
      `Vous descendez les marches de marbre jusqu'à la salle souterraine du temple. Au centre d'un bassin d'eau noire flotte une sphère d'énergie pure entourée de chaînes d'ombre : le <strong>Sha de l'Orgueil</strong> s'éveille.`,
      `<strong>Kaelen</strong> se tient déjà au bord du bassin, son arme levée pour briser le dernier sceau : <em>« Tu arrives trop tard, ${state.name} ! Ce pouvoir dépasse tout ce que les moines ont jamais imaginé. Aide-moi à le libérer, ou péris avec ce temple ! »</em>`,
      `Au même instant, Maître Ren surgit derrière vous, à bout de forces : <em>« Ne l'écoute pas ! Si le Sha est libéré sans être purifié, toute la Pandarie sombrera dans le chaos ! »</em>`
    ],
    useItem: {
      biere_legendaire: {
        feedback: "🍺 Vous débouchez le Tonnelet de Brune-d'Orage Millésimée ! Un parfum divin envahit toute la salle souterraine, figeant Kaelen et le Sha lui-même dans une stupeur totale...",
        next: "fin_brasseur"
      },
      eclat_sha: {
        feedback: "🔮 Vous brandissez le Cœur Cristallisé du Sha ! L'énergie de la faille reconnaît son fragment et afflue directement dans vos veines...",
        corruption: 40,
        next: "fin_sha"
      }
    },
    choices: [
      {
        text: "☯️ Canaliser toute votre Sérénité et la Lanterne de Jade pour purifier la faille",
        condition: (s) => s.serenity >= 70 && s.inventory.includes("lanterne_jade"),
        tag: "Voie de l'Équilibre",
        next: "fin_equilibre"
      },
      {
        text: "👁️ Terrasser Kaelen et absorber vous-même le pouvoir du Sha de l'Orgueil",
        tag: "Voie de l'Ombre",
        effect: { corruption: 35 },
        next: "fin_sha"
      },
      {
        text: "⚔️ Écraser Kaelen par la force brute et imposer votre loi sur la vallée",
        tag: "Voie du Conquérant",
        next: "fin_conquerant"
      },
      {
        text: "🕯️ Sacrifier la Lanterne de Jade pour sceller hermétiquement la porte à jamais",
        tag: "Voie Neutre",
        next: "fin_solitaire"
      }
    ]
  },

  // ---------------- ACTE IV : LES 5 FINS DISTINCTES ----------------
  fin_equilibre: {
    act: "ACTE IV • ÉPILOGUE DE LUMIÈRE",
    title: "Le Grand Maître de l'Équilibre",
    isEnding: true,
    endingTitle: "🏆 Fin Débloquée : Le Gardien des Astres Vénérables",
    text: (state) => [
      `Vous élevez la <strong>Lanterne de Jade</strong> tandis que votre esprit atteint une paix absolue. Une onde émeraude balaye la salle souterraine, dissolvant les chaînes d'ombre sans verser une goutte de sang inutile.`,
      `Le Sha de l'Orgueil hurle avant de se dissiper en une pluie de lumière dorée. Désarmé et bouleversé par la clarté qui émane de vous, Kaelen pose un genou à terre.`,
      `Maître Ren s'incline profondément : <em>« Peu de héros en Azeroth auraient résisté à une telle tentation, ${state.name}. Dès aujourd'hui, votre nom est gravé parmi les protecteurs éternels de la Pandarie. »</em>`
    ],
    choices: [{ text: "🔄 Recommencer l'aventure pour explorer d'autres fins", next: "restart" }]
  },

  fin_sha: {
    act: "ACTE IV • ÉPILOGUE DES TÉNÈBRES",
    title: "L'Avatar du Sha de l'Orgueil",
    isEnding: true,
    isCorruptedEnding: true,
    endingTitle: "👁️ Fin Débloquée : Le Nouveau Seigneur de l'Ombre",
    text: (state) => [
      `D'un geste impitoyable, vous écartez Kaelen et plongez vos mains au cœur de la faille. Les volutes noires et violettes s'enroulent autour de votre armure, décuplant votre puissance au-delà de toute limite mortelle.`,
      `Vos yeux brillent désormais d'un éclat d'améthyste pure. Le temple entier tremble sous votre nouvelle autorité tandis que Maître Ren recule d'effroi.`,
      `<em>« La lumière n'était qu'une illusion pour les faibles, »</em> murmurez-vous d'une voix qui résonne comme le tonnerre. <em>« Désormais, Azeroth tout entière connaîtra le nom de ${state.name}. »</em>`
    ],
    choices: [{ text: "🔄 Recommencer l'aventure pour explorer d'autres fins", next: "restart" }]
  },

  fin_conquerant: {
    act: "ACTE IV • ÉPILOGUE DE FER",
    title: "Le Conquérant de la Vallée",
    isEnding: true,
    endingTitle: "⚔️ Fin Débloquée : Le Seigneur de Guerre Implaccable",
    text: (state) => [
      `Refusant aussi bien la soumission des moines que les murmures du Vide, vous chargez avec une détermination implacable. En quelques passes d'armes foudroyantes, Kaelen est mis hors d'état de nuire et le cristal de la faille est brisé par la force brute.`,
      `La vallée est sauvée, mais par le fer et l'autorité. Les garnisons de la région vous saluent désormais comme un commandant redouté dont personne n'ose contester les ordres.`
    ],
    choices: [{ text: "🔄 Recommencer l'aventure pour explorer d'autres fins", next: "restart" }]
  },

  fin_brasseur: {
    act: "ACTE IV • FIN SECRÈTE LÉGENDAIRE",
    title: "Le Maître Brasseur d'Azeroth",
    isEnding: true,
    endingTitle: "🍺 Fin Secrète Débloquée : L'Héritier de Chen Brune-d'Orage",
    text: (state) => [
      `Contre toute attente, vous sortez le <strong>Tonnelet de Brune-d'Orage Millésimée</strong> et servez trois chopes débordantes au beau milieu du champ de bataille !`,
      `L'arôme divin de cette cuvée légendaire apaise instantanément la colère de Kaelen et fait fondre l'énergie négative du Sha — car nul Sha ne peut survivre à une franche camaraderie autour d'une bonne bière pandarène !`,
      `Au lever du soleil, moines, gardes et anciens ennemis trinquent ensemble sur les marches du temple en votre honneur, ${state.name} !`
    ],
    choices: [{ text: "🔄 Recommencer l'aventure pour explorer d'autres fins", next: "restart" }]
  },

  fin_solitaire: {
    act: "ACTE IV • ÉPILOGUE DES BRUMES",
    title: "Le Marcheur Silencieux",
    isEnding: true,
    endingTitle: "🕯️ Fin Débloquée : Le Gardien Oublié",
    text: (state) => [
      `Vous choisissez le sacrifice silencieux. En brisant la Lanterne de Jade contre le sceau principal, vous déclenchez un effondrement contrôlé qui enferme à jamais le Sha et Kaelen dans les profondeurs de la montagne.`,
      `Personne en Azeroth ne saura jamais que vous avez sauvé la vallée ce soir-là. Vous reprenez votre route dans les brumes enneigées, fidèle à votre propre code.`
    ],
    choices: [{ text: "🔄 Recommencer l'aventure pour explorer d'autres fins", next: "restart" }]
  }
};