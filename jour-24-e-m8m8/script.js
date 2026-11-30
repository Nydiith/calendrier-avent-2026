const DECORS = {
  "noel-decor-1": {
    image: "assets/noel-decor-1.webp",
    objets: [
      { id: "d1-obj1", nom: "Couronne de Noël", x: 37, y: 38 },
      { id: "d1-obj2", nom: "Casse noisette", x: 48, y: 63 },
      { id: "d1-obj3", nom: "Objets perdus", x: 60, y: 79 },
      { id: "d1-obj4", nom: "Pot de billes vertes", x: 70, y: 32 },
      { id: "d1-obj5", nom: "Stalagtite", x: 9, y: 25 },
      { id: "d1-obj6", nom: "Loupe", x: 48, y: 78 },
      { id: "d1-obj7", nom: "Clés", x: 41, y: 80 },
      { id: "d1-obj8", nom: "Montre à gousset", x: 64, y: 38 },
      { id: "d1-obj9", nom: "Petit train", x: 79, y: 55 },
      { id: "d1-obj10", nom: "Horloge", x: 84, y: 40 },
      { id: "d1-obj11", nom: "Boule de Noël verte", x: 91, y: 66 },
      { id: "d1-obj12", nom: "Lampe à huile", x: 29, y: 68 },
      { id: "d1-obj13", nom: "Boussole", x: 37, y: 78 },
      { id: "d1-obj14", nom: "Cheval à bascule", x: 81, y: 84 },
      { id: "d1-obj15", nom: "Guirlande lumineuse", x: 67, y: 93 }
    ]
  },
  "noel-decor-2": {
    image: "assets/noel-decor-2.webp",
    objets: [
      { id: "d2-obj1", nom: "Traineau", x: 37, y: 46 },
      { id: "d2-obj2", nom: "Loupe", x: 40, y: 57 },
      { id: "d2-obj3", nom: "Machine à écrire", x: 55, y: 48 },
      { id: "d2-obj4", nom: "Map monde", x: 10, y: 26 },
      { id: "d2-obj5", nom: "Petit train", x: 38, y: 33 },
      { id: "d2-obj6", nom: "Lampe à huile", x: 5, y: 41 },
      { id: "d2-obj7", nom: "Globe", x: 26, y: 40 },
      { id: "d2-obj8", nom: "Bocal à bonbons", x: 75, y: 26 },
      { id: "d2-obj9", nom: "Plume", x: 48, y: 46 },
      { id: "d2-obj10", nom: "Couronne de Noël", x: 82, y: 12 },
      { id: "d2-obj11", nom: "Couverture", x: 91, y: 62 },
      { id: "d2-obj12", nom: "Montre à gousset", x: 55, y: 96 },
      { id: "d2-obj13", nom: "Casse noisette vert", x:43, y: 10 },
      { id: "d2-obj14", nom: "Chminée", x: 82, y: 51 },
      { id: "d2-obj15", nom: "Ours", x: 18, y: 92 }
    ]
  },
  "noel-decor-3": {
    image: "assets/noel-decor-3.webp",
    objets: [
      { id: "d3-obj1", nom: "Tiroirs ouverts", x: 12, y: 55 },
      { id: "d3-obj2", nom: "Cadeau rouge et vert", x: 96, y: 80 },
      { id: "d3-obj3", nom: "Cloche", x: 63, y: 54 },
      { id: "d3-obj4", nom: "Rouleau de ruban vert", x: 38, y: 23 },
      { id: "d3-obj5", nom: "Plume", x: 40, y: 48 },
      { id: "d3-obj6", nom: "Traineau", x: 28, y: 31 },
      { id: "d3-obj7", nom: "Elfen-Handbuch", x: 70, y: 88 },
      { id: "d3-obj8", nom: "Cadeau blanc", x: 80, y: 92 },
      { id: "d3-obj9", nom: "Cadeau blanc et rouge", x: 77, y: 54 },
      { id: "d3-obj10", nom: "Machine à écrire", x: 63, y: 47 },
      { id: "d3-obj11", nom: "Petit cadeau rouge", x: 75, y: 9 },
      { id: "d3-obj12", nom: "Plaid", x: 93, y: 54 },
      { id: "d3-obj13", nom: "Lampadaire", x: 16, y: 30 },
      { id: "d3-obj14", nom: "Tas de jouets", x: 43, y: 90 },
      { id: "d3-obj15", nom: "Carte du monde ronde", x: 11, y: 21 }
    ]
  }
};

const imageDecor = document.getElementById("image-decor");
const calqueCibles = document.getElementById("calque-cibles");
const listeATrouver = document.getElementById("liste-a-trouver");
const compteurObjets = document.getElementById("compteur-objets");
const boutonsDecor = document.querySelectorAll(".bouton-decor");
const blocFinDecor = document.getElementById("fin-decor");
const messageFin = document.getElementById("message-fin");
const boutonRejouer = document.getElementById("bouton-rejouer");

let decorCourant = "noel-decor-1";
const trouvesParDecor = {
  "noel-decor-1": new Set(),
  "noel-decor-2": new Set(),
  "noel-decor-3": new Set()
};
function mettreAJourAffichage() {
  const config = DECORS[decorCourant];
  const trouves = trouvesParDecor[decorCourant];

  imageDecor.src = config.image;
  compteurObjets.textContent = `Trouvés : ${trouves.size} / ${config.objets.length}`;

  calqueCibles.innerHTML = "";
  listeATrouver.innerHTML = "";

  config.objets.forEach((objet) => {
    const estTrouve = trouves.has(objet.id);

    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = `cible-objet${estTrouve ? " trouve" : ""}`;
    bouton.style.left = `${objet.x}%`;
    bouton.style.top = `${objet.y}%`;
    bouton.setAttribute("aria-label", objet.nom);
    bouton.addEventListener("click", () => {
      trouves.add(objet.id);
      mettreAJourAffichage();
    });
    calqueCibles.appendChild(bouton);

    const li = document.createElement("li");
    li.className = `item-objet${estTrouve ? " trouve" : ""}`;
    li.textContent = objet.nom;
    listeATrouver.appendChild(li);
  });

  const toutTrouve = config.objets.length > 0 && trouves.size === config.objets.length;
  blocFinDecor.hidden = !toutTrouve;
  if (toutTrouve) {
    messageFin.textContent = "Bravo, tous les objets de ce décor sont trouvés !";
  }
}

boutonsDecor.forEach((bouton) => {
  bouton.addEventListener("click", () => {
    decorCourant = bouton.dataset.decor;
    boutonsDecor.forEach((b) => b.classList.toggle("actif", b === bouton));
    mettreAJourAffichage();
  });
});

boutonRejouer.addEventListener("click", () => {
  trouvesParDecor[decorCourant].clear();
  mettreAJourAffichage();
});

// Aide temporaire pour relever (x, y) en % dans la console (F12) :
imageDecor.addEventListener("click", (event) => {
  const rect = imageDecor.getBoundingClientRect();
  const x = (((event.clientX - rect.left) / rect.width) * 100).toFixed(1);
  const y = (((event.clientY - rect.top) / rect.height) * 100).toFixed(1);
  console.log(`{ x: ${x}, y: ${y} }`);
});

mettreAJourAffichage();