const ETAPES = [
  {
    cle: "origine",
    num: "01",
    titre: "Origine du pouvoir",
    options: [
      { id: "relique", sigle: "ATK", theme: "attaque", nom: "Relique Scellée", desc: "+16 Puissance • +10 Énergie", stats: { attaque: 16, defense: 4, vitesse: 4, energie: 10 } },
      { id: "lignee", sigle: "DEF", theme: "defense", nom: "Lignée Brisée", desc: "+16 Défense • +12 PV de base", pvBonus: 12, stats: { attaque: 6, defense: 16, vitesse: 4, energie: 6 } },
      { id: "faille", sigle: "VIT", theme: "foudre", nom: "Faille Instable", desc: "+16 Vitesse • +10 Puissance", stats: { attaque: 10, defense: 2, vitesse: 16, energie: 6 } },
      { id: "pacte", sigle: "ÉNR", theme: "energie", nom: "Pacte Astral", desc: "+18 Énergie • +8 Puissance", stats: { attaque: 8, defense: 4, vitesse: 6, energie: 18 } }
    ]
  },
  {
    cle: "element",
    num: "02",
    titre: "Élément de signature",
    options: [
      { id: "feu", sigle: "FEU", theme: "feu", nom: "Flammes Solaires", desc: "Fort contre Glace • Faible contre Ombre", prefixe: "Pyromancie", stats: { attaque: 18, defense: 4, vitesse: 8, energie: 6 } },
      { id: "glace", sigle: "GLC", theme: "glace", nom: "Givre Éternel", desc: "Fort contre Ombre • Faible contre Feu", prefixe: "Cryomancie", stats: { attaque: 8, defense: 18, vitesse: 6, energie: 8 } },
      { id: "ombre", sigle: "OMB", theme: "ombre", nom: "Ombre Abyssale", desc: "Fort contre Feu • Faible contre Glace", prefixe: "Ombromancie", stats: { attaque: 14, defense: 8, vitesse: 10, energie: 8 } },
      { id: "foudre", sigle: "FDR", theme: "foudre", nom: "Foudre Céleste", desc: "Affinité neutre • Grande vitesse", prefixe: "Électromancie", stats: { attaque: 14, defense: 4, vitesse: 18, energie: 6 } },
      { id: "arcane", sigle: "ARC", theme: "arcane", nom: "Arcane Pure", desc: "Affinité neutre • Haute énergie", prefixe: "Arcanomancie", stats: { attaque: 12, defense: 10, vitesse: 6, energie: 16 } }
    ]
  },
  {
    cle: "capacite",
    num: "03",
    titre: "Capacité principale",
    options: [
      {
        id: "lame",
        sigle: "LAME",
        theme: "attaque",
        nom: "Lame Éthérée",
        desc: "Frappe tranchante (+14 dégâts directs)",
        resumeEffet: "+14 dégâts directs",
        effet: "degats",
        stats: { attaque: 14, defense: 0, vitesse: 8, energie: 4 }
      },
      {
        id: "egide",
        sigle: "ÉGIDE",
        theme: "defense",
        nom: "Égide Prismatique",
        desc: "Bouclier qui réduit de 65 % le prochain coup",
        resumeEffet: "Bouclier (-65 % prochain coup)",
        effet: "bouclier",
        stats: { attaque: 4, defense: 16, vitesse: 2, energie: 6 }
      },
      {
        id: "siphon",
        sigle: "SOIN",
        theme: "soin",
        nom: "Siphon d'Âme",
        desc: "Restaure 15 PV tout en frappant",
        resumeEffet: "Soin +15 PV + frappe",
        effet: "vol",
        stats: { attaque: 8, defense: 6, vitesse: 4, energie: 10 }
      },
      {
        id: "surcharge",
        sigle: "ULT+",
        theme: "energie",
        nom: "Surcharge Cinétique",
        desc: "Ajoute +24 % de charge Ultime en plus",
        resumeEffet: "+24 % charge Ultime bonus",
        effet: "charge",
        stats: { attaque: 6, defense: 4, vitesse: 12, energie: 12 }
      }
    ]
  },
  {
    cle: "ultime",
    num: "04",
    titre: "Technique ultime",
    options: [
      {
        id: "nova",
        sigle: "NOVA",
        theme: "attaque",
        nom: "Cataclysme Nova",
        desc: "Explosion massive à 100 % de charge",
        resumeEffet: "Dégâts explosifs massifs",
        suffixe: "du Cataclysme",
        stats: { attaque: 18, defense: 0, vitesse: 4, energie: 8 }
      },
      {
        id: "jugement",
        sigle: "ASTR",
        theme: "soin",
        nom: "Jugement Stellaire",
        desc: "Frappe céleste + restaure 24 PV",
        resumeEffet: "Forte frappe + soin 24 PV",
        suffixe: "des Astres",
        stats: { attaque: 12, defense: 8, vitesse: 4, energie: 10 }
      },
      {
        id: "domaine",
        sigle: "PERC",
        theme: "energie",
        nom: "Domaine Absolu",
        desc: "Ignore la garde du gardien",
        resumeEffet: "Ignore la garde du boss",
        suffixe: "du Domaine",
        stats: { attaque: 15, defense: 6, vitesse: 8, energie: 8 }
      }
    ]
  },
  {
    cle: "faiblesse",
    num: "05",
    titre: "Contrepartie (Faiblesse)",
    options: [
      {
        id: "surchauffe",
        sigle: "-PV",
        theme: "malus",
        nom: "Surchauffe",
        desc: "+10 Puissance mais -18 PV max",
        resumeEffet: "+10 Puissance / -18 PV max",
        modPv: -18,
        stats: { attaque: 10, defense: -4, vitesse: 0, energie: 6 }
      },
      {
        id: "contrecoup",
        sigle: "-DEF",
        theme: "malus",
        nom: "Contrecoup Astral",
        desc: "+15 Énergie mais -10 Défense",
        resumeEffet: "+15 Énergie / -10 Défense",
        modPv: 0,
        stats: { attaque: 4, defense: -10, vitesse: 4, energie: 15 }
      },
      {
        id: "lenteur",
        sigle: "-VIT",
        theme: "malus",
        nom: "Incantation Lourde",
        desc: "+14 Défense et +10 PV mais -10 Vitesse",
        resumeEffet: "+14 Défense, +10 PV / -10 Vitesse",
        modPv: 10,
        stats: { attaque: 4, defense: 14, vitesse: -10, energie: 0 }
      }
    ]
  }
];

const BOSS_LISTE = [
  {
    id: "archonte-ombre",
    nom: "Archonte du Néant",
    element: "ombre",
    elementLabel: "Ombre",
    image: "assets/boss-ombre.webp",
    pvMax: 220,
    degatsBase: 22,
    degatsLourd: 36,
    drainRatio: 0.45,
    patterns: [
      { type: "normal", label: "Lame d'ombre (22 dégâts)" },
      { type: "drain", label: "Voile vampirique (20 dégâts + drain de vie)" },
      { type: "lourd", label: "Frappe du Néant chargée (36 dégâts)" }
    ]
  },
  {
    id: "ignis-feu",
    nom: "Ignis, Cœur de Magma",
    element: "feu",
    elementLabel: "Feu",
    image: "assets/boss-feu.webp",
    pvMax: 210,
    degatsBase: 25,
    degatsLourd: 40,
    patterns: [
      { type: "normal", label: "Torrent de braises (25 dégâts)" },
      { type: "charge_feu", label: "Surchauffe volcanique (+30 % sur le prochain coup)" },
      { type: "lourd", label: "Cataclysme de magma (40 dégâts)" }
    ]
  },
  {
    id: "vaelor-glace",
    nom: "Vaelor, Souverain du Givre",
    element: "glace",
    elementLabel: "Glace",
    image: "assets/boss-glace.webp",
    pvMax: 240,
    degatsBase: 20,
    degatsLourd: 33,
    patterns: [
      { type: "normal", label: "Éclats de givre (20 dégâts)" },
      { type: "garde_boss", label: "Rempart de glace (réduit les dégâts subis)" },
      { type: "lourd", label: "Zéro absolu (33 dégâts)" }
    ]
  }
];

const AVANTAGES = {
  feu: { fortContre: "glace", faibleContre: "ombre" },
  glace: { fortContre: "ombre", faibleContre: "feu" },
  ombre: { fortContre: "feu", faibleContre: "glace" }
};

const selections = {};
let ficheActive = null;
let etatCombat = null;

const etiquettePhase = document.getElementById("etiquette-phase");
const ecranIntro = document.getElementById("ecran-intro");
const ecranCreation = document.getElementById("ecran-creation");
const ecranFiche = document.getElementById("ecran-fiche");
const ecranCombat = document.getElementById("ecran-combat");

const conteneurEtapes = document.getElementById("conteneur-etapes");
const statutForge = document.getElementById("statut-forge");
const boutonGenerer = document.getElementById("bouton-generer");
const inputNomPorteur = document.getElementById("nom-porteur");

function definirTexte(id, texte) {
  const el = document.getElementById(id);
  if (el) el.textContent = texte;
}

function changerEcran(ecranCible, libellePhase) {
  [ecranIntro, ecranCreation, ecranFiche, ecranCombat].forEach((ecran) => {
    if (ecran) ecran.hidden = ecran !== ecranCible;
  });
  if (etiquettePhase) etiquettePhase.textContent = libellePhase;
}

function getMultiplicateurElement(elemJoueur, elemBoss) {
  const regle = AVANTAGES[elemJoueur];
  if (!regle) return { mult: 1, texte: "Affinité équilibrée (x1.0)" };
  if (regle.fortContre === elemBoss) return { mult: 1.3, texte: "Avantage élémentaire (x1.3)" };
  if (regle.faibleContre === elemBoss) return { mult: 0.75, texte: "Résistance adverse (x0.75)" };
  return { mult: 1, texte: "Affinité neutre (x1.0)" };
}

function mettreAJourResumeConstellation() {
  const liste = document.getElementById("liste-noeuds-lies");
  if (!liste) return;

  liste.innerHTML = ETAPES.map((etape) => {
    const opt = selections[etape.cle];
    return `
      <li class="${opt ? "lie" : ""}">
        <span>${etape.num} ${etape.titre.split(" ")[0]}</span>
        <strong>${opt ? opt.nom : "—"}</strong>
      </li>
    `;
  }).join("");
}

function afficherEtapes() {
  if (!conteneurEtapes) return;
  conteneurEtapes.innerHTML = "";

  ETAPES.forEach((etape) => {
    const choixActuel = selections[etape.cle];
    const bloc = document.createElement("div");
    bloc.className = `etape-bloc${choixActuel ? " completee" : ""}`;

    const entete = document.createElement("div");
    entete.className = "etape-entete";
    entete.innerHTML = `
      <h2 class="etape-titre"><span class="etape-num">${etape.num}</span>${etape.titre}</h2>
      <span class="etape-etat">${choixActuel ? choixActuel.nom : "À choisir"}</span>
    `;
    bloc.appendChild(entete);

    const rang = document.createElement("div");
    rang.className = "rang-orbes";

    etape.options.forEach((option) => {
      const estActif = choixActuel?.id === option.id;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `noeud-option${estActif ? " actif" : ""}`;
      btn.dataset.theme = option.theme || "";
      btn.innerHTML = `
        <span class="noeud-sigle" aria-hidden="true">${option.sigle}</span>
        <span class="noeud-texte">
          <strong>${option.nom}</strong>
          <span>${option.desc}</span>
        </span>
      `;

      btn.addEventListener("click", () => {
        selections[etape.cle] = option;
        if (etape.cle === "element") {
          document.body.dataset.element = option.id;
        }
        afficherEtapes();
        verifierCompletude();
        mettreAJourResumeConstellation();
      });

      rang.appendChild(btn);
    });

    bloc.appendChild(rang);
    conteneurEtapes.appendChild(bloc);
  });

  mettreAJourResumeConstellation();
}

function verifierCompletude() {
  const nb = Object.keys(selections).length;
  const complet = nb === ETAPES.length;
  if (boutonGenerer) boutonGenerer.disabled = !complet;
  if (statutForge) {
    statutForge.textContent = complet
      ? "Tous les nœuds sont prêts — tu peux sceller le pouvoir."
      : `${nb} / ${ETAPES.length} nœuds activés`;
  }

  definirTexte(
    "moniteur-element-texte",
    selections.element
      ? `Élément : ${selections.element.nom}`
      : `Élément : ${(document.body.dataset.element || "ombre").toUpperCase()} (en attente)`
  );
  definirTexte("moniteur-progression", `${nb} / ${ETAPES.length} nœuds liés`);
}

function calculerFiche() {
  const nom = (inputNomPorteur?.value || "").trim() || "Pseudo";
  const stats = { attaque: 36, defense: 32, vitesse: 36, energie: 36 };
  let pvBonus = 0;

  ETAPES.forEach((etape) => {
    const opt = selections[etape.cle];
    if (!opt) return;
    stats.attaque += opt.stats.attaque;
    stats.defense += opt.stats.defense;
    stats.vitesse += opt.stats.vitesse;
    stats.energie += opt.stats.energie;
    if (opt.pvBonus) pvBonus += opt.pvBonus;
  });

  const pvMax = Math.max(110, 145 + pvBonus + (selections.faiblesse?.modPv || 0) + Math.round(stats.defense * 0.35));
  const titrePouvoir = `${selections.element.prefixe} ${selections.ultime.suffixe}`;
  const description = `${nom} a lié l'origine « ${selections.origine.nom} » à l'élément ${selections.element.nom}, en acceptant la contrepartie « ${selections.faiblesse.nom} ».`;

  return {
    nom,
    titrePouvoir,
    description,
    origine: selections.origine,
    element: selections.element,
    capacite: selections.capacite,
    ultime: selections.ultime,
    faiblesse: selections.faiblesse,
    stats,
    pvMax
  };
}

function afficherFiche() {
  ficheActive = calculerFiche();

  definirTexte("fiche-element-badge-hero", ficheActive.element.nom.split(" ")[0]);
  definirTexte("fiche-porteur-lateral", `Porteur : ${ficheActive.nom}`);
  definirTexte("fiche-titre-pouvoir-lateral", ficheActive.titrePouvoir);
  definirTexte("fiche-pv-lateral", `${ficheActive.pvMax} PV MAX`);
  definirTexte("fiche-description", ficheActive.description);

  definirTexte("fiche-origine", ficheActive.origine.nom);
  definirTexte("fiche-capacite", ficheActive.capacite.nom);
  definirTexte("fiche-capacite-effet", ficheActive.capacite.resumeEffet);
  definirTexte("fiche-ultime", ficheActive.ultime.nom);
  definirTexte("fiche-ultime-effet", ficheActive.ultime.resumeEffet);
  definirTexte("fiche-faiblesse", ficheActive.faiblesse.nom);
  definirTexte("fiche-faiblesse-effet", ficheActive.faiblesse.resumeEffet);

  const conteneurPastilles = document.getElementById("constellation-noeuds-fiche");
  if (conteneurPastilles) {
    const items = [
      ficheActive.origine.nom,
      ficheActive.element.nom,
      ficheActive.capacite.nom,
      ficheActive.ultime.nom,
      ficheActive.faiblesse.nom
    ];
    conteneurPastilles.innerHTML = items.map((txt) => `<span class="pastille-noeud-rpg">${txt}</span>`).join("");
  }

  const conteneurStats = document.getElementById("fiche-stats");
  if (conteneurStats) {
    conteneurStats.innerHTML = "";
    const lignes = [
      { label: "Puissance", val: ficheActive.stats.attaque },
      { label: "Défense", val: ficheActive.stats.defense },
      { label: "Vitesse", val: ficheActive.stats.vitesse },
      { label: "Énergie", val: ficheActive.stats.energie }
    ];

    lignes.forEach((item) => {
      const pct = Math.min(100, Math.max(12, item.val));
      const div = document.createElement("div");
      div.className = "stat-item";
      div.innerHTML = `
        <div class="stat-top"><span>${item.label}</span><span>${item.val}</span></div>
        <div class="stat-barre-fond"><div class="stat-barre-remplie" style="width: ${pct}%"></div></div>
      `;
      conteneurStats.appendChild(div);
    });
  }

  changerEcran(ecranFiche, "03 • FICHE DE COMBATTANT");
}

function tirerBossAleatoire(ancienId = null) {
  const candidats = BOSS_LISTE.filter((b) => b.id !== ancienId);
  const source = candidats.length > 0 ? candidats : BOSS_LISTE;
  return source[Math.floor(Math.random() * source.length)];
}

function getPatternActuel(etat) {
  const index = etat.tour % etat.boss.patterns.length;
  return etat.boss.patterns[index];
}

function afficherBilanCombat(texte, estDefaite = false) {
  const bilan = document.getElementById("bilan-combat");
  if (bilan) {
    bilan.textContent = texte;
    bilan.className = `bilan-combat${estDefaite ? " defaite" : ""}`;
    bilan.hidden = false;
  }
  const finActions = document.getElementById("fin-combat-actions");
  if (finActions) finActions.hidden = false;
}

function demarrerCombat(ancienBossId = null) {
  if (!ficheActive) return;
  const boss = tirerBossAleatoire(ancienBossId);
  const affinite = getMultiplicateurElement(ficheActive.element.id, boss.element);
  const bonusEnergiePct = Math.max(0, Math.round((ficheActive.stats.energie - 36) * 0.4));

  etatCombat = {
    boss,
    affinite,
    bonusCharge: bonusEnergiePct,
    pvJoueur: ficheActive.pvMax,
    pvJoueurMax: ficheActive.pvMax,
    charge: 0,
    bouclierActif: false,
    cooldownCapacite: 0,
    gardeBossActif: false,
    boostFeuBoss: 0,
    pvBoss: boss.pvMax,
    pvBossMax: boss.pvMax,
    tour: 0,
    termine: false
  };

  definirTexte("combat-nom-joueur", ficheActive.nom);
  definirTexte("combat-element-joueur", ficheActive.element.nom.split(" ")[0]);
  definirTexte("combat-nom-pouvoir", ficheActive.titrePouvoir);
  definirTexte("combat-affinite-info", affinite.texte);

  definirTexte("combat-nom-boss", boss.nom);
  definirTexte("combat-element-boss", boss.elementLabel);
  const imgBoss = document.getElementById("image-boss");
  if (imgBoss) {
    imgBoss.src = boss.image;
    imgBoss.alt = `${boss.nom} (${boss.elementLabel})`;
  }

  definirTexte("libelle-bouton-capacite", ficheActive.capacite.nom);
  definirTexte("libelle-bouton-ultime", ficheActive.ultime.nom);
  definirTexte("desc-ultime", `${ficheActive.ultime.resumeEffet} (100 % Ultime)`);

  const journal = document.getElementById("journal-combat");
  if (journal) journal.innerHTML = "";
  ajouterLog(
    `Faille ouverte : ${boss.nom} (${boss.elementLabel}) entre dans l'arène. ${affinite.texte}.`,
    "log-important"
  );

  const bilan = document.getElementById("bilan-combat");
  if (bilan) {
    bilan.hidden = true;
    bilan.textContent = "";
  }

  const finActions = document.getElementById("fin-combat-actions");
  if (finActions) finActions.hidden = true;

  changerEcran(ecranCombat, "04 • ARÈNE DE COMBAT");
  mettreAJourCombatUI();
}

function ajouterLog(texte, classe = "") {
  const journal = document.getElementById("journal-combat");
  if (!journal) return;
  const p = document.createElement("p");
  if (classe) p.className = classe;
  p.textContent = texte;
  journal.prepend(p);
}

function mettreAJourCombatUI() {
  if (!etatCombat) return;

  const pctJoueur = Math.max(0, (etatCombat.pvJoueur / etatCombat.pvJoueurMax) * 100);
  const pctBoss = Math.max(0, (etatCombat.pvBoss / etatCombat.pvBossMax) * 100);

  definirTexte("pv-joueur-texte", `${Math.max(0, etatCombat.pvJoueur)} / ${etatCombat.pvJoueurMax}`);
  const barreJoueur = document.getElementById("pv-joueur-barre");
  if (barreJoueur) barreJoueur.style.width = `${pctJoueur}%`;

  definirTexte("charge-joueur-texte", `${etatCombat.charge} %`);
  const barreCharge = document.getElementById("charge-joueur-barre");
  if (barreCharge) barreCharge.style.width = `${etatCombat.charge}%`;

  definirTexte("pv-boss-texte", `${Math.max(0, etatCombat.pvBoss)} / ${etatCombat.pvBossMax}`);
  const barreBoss = document.getElementById("pv-boss-barre");
  if (barreBoss) barreBoss.style.width = `${pctBoss}%`;

  const enrage = etatCombat.pvBoss <= etatCombat.pvBossMax * 0.4;
  definirTexte(
    "compteur-tour-combat",
    `TOUR ${String(etatCombat.tour + 1).padStart(2, "0")}${!etatCombat.termine && enrage ? " • BOSS ENRAGÉ (+30 %)" : ""}`
  );

  const bouclierTxt = etatCombat.bouclierActif ? "Bouclier : Actif (-65 %)" : "Bouclier : Inactif";
  const capTxt = etatCombat.cooldownCapacite > 0 ? `Capacité : Recharge (${etatCombat.cooldownCapacite}t)` : "Capacité : Prête";
  definirTexte("etat-tactique-combat", `${bouclierTxt} • ${capTxt}`);

  definirTexte(
    "desc-capacite",
    etatCombat.cooldownCapacite > 0
      ? `En recharge (${etatCombat.cooldownCapacite} tour restant)`
      : `${ficheActive.capacite.resumeEffet} • Recharge 2t`
  );

  document.querySelectorAll("#actions-combat .slot-action").forEach((b) => {
    b.disabled = etatCombat.termine;
  });

  if (!etatCombat.termine) {
    const btnCap = document.getElementById("action-capacite");
    const btnUlt = document.getElementById("action-ultime");
    if (btnCap) btnCap.disabled = etatCombat.cooldownCapacite > 0;
    if (btnUlt) btnUlt.disabled = etatCombat.charge < 100;

    const pattern = getPatternActuel(etatCombat);
    let conseil = "Frappe ou utilise ta Capacité pour monter l'Ultime.";
    if (pattern.type === "lourd" || enrage || etatCombat.boostFeuBoss > 0) {
      conseil = "Danger élevé : Garde ou Capacité défensive conseillée.";
    } else if (pattern.type === "garde_boss") {
      conseil = "Boss en rempart : ses défenses réduisent les coups simples.";
    } else if (etatCombat.pvJoueur <= etatCombat.pvJoueurMax * 0.35) {
      conseil = "PV critiques : surveille ton soin ou ta Garde.";
    }
    definirTexte("intention-boss", `${pattern.label} — ${conseil}`);
  } else if (etatCombat.pvBoss <= 0) {
    definirTexte("intention-boss", `Combat terminé — ${etatCombat.boss.nom} est vaincu !`);
  } else {
    definirTexte("intention-boss", `Combat terminé — ${etatCombat.boss.nom} a remporté le duel.`);
  }
}

function verifierFinApresJoueur() {
  if (etatCombat.pvBoss <= 0) {
    etatCombat.pvBoss = 0;
    etatCombat.termine = true;
    const msg = `Victoire ! ${ficheActive.nom} a vaincu ${etatCombat.boss.nom} en ${etatCombat.tour + 1} tours.`;
    ajouterLog(msg, "log-important");
    afficherBilanCombat(msg, false);
    mettreAJourCombatUI();
    return true;
  }
  return false;
}

function tourDuBoss() {
  if (verifierFinApresJoueur()) return;

  const pattern = getPatternActuel(etatCombat);
  const enrage = etatCombat.pvBoss <= etatCombat.pvBossMax * 0.4;
  const multEnrage = enrage ? 1.3 : 1;
  const multBoost = 1 + etatCombat.boostFeuBoss;

  if (pattern.type === "garde_boss") {
    etatCombat.gardeBossActif = true;
    etatCombat.boostFeuBoss = 0;
    ajouterLog(`${etatCombat.boss.nom} lève un Rempart de glace (-50 % sur les coups simples).`, "log-boss");
  } else if (pattern.type === "charge_feu") {
    etatCombat.boostFeuBoss = 0.3;
    etatCombat.gardeBossActif = false;
    ajouterLog(`${etatCombat.boss.nom} surcharge ses braises (+30 % sur le prochain coup).`, "log-boss");
  } else {
    etatCombat.gardeBossActif = false;
    const baseBoss = pattern.type === "lourd" ? etatCombat.boss.degatsLourd : etatCombat.boss.degatsBase;
    const brut = Math.round(baseBoss * multEnrage * multBoost);
    etatCombat.boostFeuBoss = 0;

    const chanceEsquive = Math.min(0.22, Math.max(0.02, (ficheActive.stats.vitesse - 32) * 0.0035));
    if (Math.random() < chanceEsquive) {
      ajouterLog(`${ficheActive.nom} esquive le coup de ${etatCombat.boss.nom} grâce à sa Vitesse !`, "log-important");
    } else {
      const reductionDefense = Math.round(ficheActive.stats.defense * 0.11);
      let degatsSubis = Math.max(8, brut - reductionDefense);

      if (etatCombat.bouclierActif) {
        degatsSubis = Math.max(4, Math.round(degatsSubis * 0.35));
        etatCombat.bouclierActif = false;
      }

      etatCombat.pvJoueur -= degatsSubis;
      ajouterLog(
        `${etatCombat.boss.nom} déclenche ${pattern.label.split(" (")[0]} et inflige ${degatsSubis} dégâts !`,
        "log-boss"
      );

      if (pattern.type === "drain" && etatCombat.boss.drainRatio) {
        const soinBoss = Math.max(8, Math.round(degatsSubis * etatCombat.boss.drainRatio));
        etatCombat.pvBoss = Math.min(etatCombat.pvBossMax, etatCombat.pvBoss + soinBoss);
        ajouterLog(`${etatCombat.boss.nom} absorbe ${soinBoss} PV sur son attaque.`, "log-boss");
      }
    }
  }

  etatCombat.tour += 1;
  if (etatCombat.cooldownCapacite > 0) {
    etatCombat.cooldownCapacite -= 1;
  }

  if (etatCombat.pvJoueur <= 0) {
    etatCombat.pvJoueur = 0;
    etatCombat.termine = true;
    const msgDefaite = `Défaite... ${etatCombat.boss.nom} a eu raison de ${ficheActive.nom}.`;
    ajouterLog(msgDefaite, "log-important");
    afficherBilanCombat(msgDefaite, true);
  }

  mettreAJourCombatUI();
}

function appliquerDegatsAuBoss(degatsBruts, ignoreGardeBoss = false) {
  let final = degatsBruts;
  if (etatCombat.gardeBossActif && !ignoreGardeBoss) {
    final = Math.max(4, Math.round(final * 0.5));
    etatCombat.gardeBossActif = false;
  }
  etatCombat.pvBoss -= final;
  return final;
}

function jouerActionJoueur(type) {
  if (!etatCombat || etatCombat.termine) return;

  const base = Math.round(ficheActive.stats.attaque * 0.21 + ficheActive.stats.energie * 0.05);
  const mult = etatCombat.affinite.mult;
  const gainBonus = etatCombat.bonusCharge;

  if (type === "attaque") {
    const infliges = appliquerDegatsAuBoss(Math.max(6, Math.round((base + 3) * mult)));
    etatCombat.charge = Math.min(100, etatCombat.charge + 26 + gainBonus);
    ajouterLog(`${ficheActive.nom} lance Frappe Élémentaire (${infliges} dégâts).`);
  } else if (type === "capacite") {
    if (etatCombat.cooldownCapacite > 0) return;
    etatCombat.cooldownCapacite = 2;

    const effet = ficheActive.capacite.effet;
    let degats = Math.max(5, Math.round(base * mult));

    if (effet === "degats") {
      degats += Math.round(14 * mult);
      const infliges = appliquerDegatsAuBoss(degats);
      ajouterLog(`${ficheActive.capacite.nom} frappe de plein fouet (${infliges} dégâts).`);
    } else if (effet === "bouclier") {
      etatCombat.bouclierActif = true;
      const infliges = appliquerDegatsAuBoss(degats);
      ajouterLog(`${ficheActive.capacite.nom} lève une barrière (-65 % prochain coup) et inflige ${infliges} dégâts.`);
    } else if (effet === "vol") {
      const soin = 15;
      etatCombat.pvJoueur = Math.min(etatCombat.pvJoueurMax, etatCombat.pvJoueur + soin);
      const infliges = appliquerDegatsAuBoss(degats);
      ajouterLog(`${ficheActive.capacite.nom} inflige ${infliges} dégâts et rend ${soin} PV.`);
    } else if (effet === "charge") {
      etatCombat.charge = Math.min(100, etatCombat.charge + 24);
      const infliges = appliquerDegatsAuBoss(degats);
      ajouterLog(`${ficheActive.capacite.nom} inflige ${infliges} dégâts et charge +24 % Ultime bonus.`);
    }

    etatCombat.charge = Math.min(100, etatCombat.charge + 16 + gainBonus);
  } else if (type === "garde") {
    etatCombat.bouclierActif = true;
    const soin = 11;
    etatCombat.pvJoueur = Math.min(etatCombat.pvJoueurMax, etatCombat.pvJoueur + soin);
    etatCombat.charge = Math.min(100, etatCombat.charge + 22 + gainBonus);
    ajouterLog(`${ficheActive.nom} se met en garde (+${soin} PV, +22 % Ultime, dégâts réduits).`);
  } else if (type === "ultime" && etatCombat.charge >= 100) {
    const ignoreGarde = ficheActive.ultime.id === "domaine";
    const bonusPerc = ignoreGarde ? 12 : 0;
    const infliges = appliquerDegatsAuBoss(Math.max(24, Math.round((base * 1.9 + 18 + bonusPerc) * mult)), ignoreGarde);
    etatCombat.charge = 0;
    if (ficheActive.ultime.id === "jugement") {
      etatCombat.pvJoueur = Math.min(etatCombat.pvJoueurMax, etatCombat.pvJoueur + 24);
    }
    ajouterLog(`ULTIME — ${ficheActive.ultime.nom} inflige ${infliges} dégâts !`, "log-important");
  }

  tourDuBoss();
}

document.getElementById("bouton-entrer-forge")?.addEventListener("click", () => {
  changerEcran(ecranCreation, "02 • FORGE DU POUVOIR");
});

document.getElementById("bouton-retour-intro")?.addEventListener("click", () => {
  changerEcran(ecranIntro, "01 • INTRODUCTION");
});

boutonGenerer?.addEventListener("click", afficherFiche);

document.getElementById("bouton-modifier")?.addEventListener("click", () => {
  changerEcran(ecranCreation, "02 • FORGE DU POUVOIR");
});

document.getElementById("bouton-combattre")?.addEventListener("click", () => {
  demarrerCombat();
});

document.getElementById("action-attaque")?.addEventListener("click", () => jouerActionJoueur("attaque"));
document.getElementById("action-capacite")?.addEventListener("click", () => jouerActionJoueur("capacite"));
document.getElementById("action-garde")?.addEventListener("click", () => jouerActionJoueur("garde"));
document.getElementById("action-ultime")?.addEventListener("click", () => jouerActionJoueur("ultime"));

document.getElementById("bouton-rejouer-combat")?.addEventListener("click", () => {
  demarrerCombat(etatCombat?.boss?.id || null);
});

document.getElementById("bouton-nouveau-pouvoir")?.addEventListener("click", () => {
  changerEcran(ecranCreation, "02 • FORGE DU POUVOIR");
});

afficherEtapes();
verifierCompletude();