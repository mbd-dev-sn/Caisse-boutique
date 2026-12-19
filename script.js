const inputArticle = document.getElementById("article");
const inputPrix = document.getElementById("prix");
const inputQuantite = document.getElementById("quantite");
const inputRecu = document.getElementById("recu");

const btnAjouter = document.getElementById("btn-ajouter");
const btnReset = document.getElementById("btn-reset");
const btnImprimer = document.getElementById("btn-imprimer");

const listeArticles = document.getElementById("liste-articles");
const affichageTotal = document.getElementById("total");
const affichageMessage = document.getElementById("message");

const affichageClients = document.getElementById("nb-clients");
const affichageRecette = document.getElementById("recette-jour");

let totalGeneral = 0;
let panierVide = true;

let nbClients = Number(localStorage.getItem("caisse_clients")) || 0;
let recetteJour = Number(localStorage.getItem("caisse_recette")) || 0;

function formaterFCFA(montant) {
    return montant.toLocaleString("fr-FR") + " FCFA";
}

function mettreAJourBilan() {
    affichageClients.textContent = nbClients;
    affichageRecette.textContent = formaterFCFA(recetteJour);
    localStorage.setItem("caisse_clients", nbClients);
    localStorage.setItem("caisse_recette", recetteJour);
}

mettreAJourBilan();

function calculerMonnaie() {
    if (totalGeneral === 0 || inputRecu.value === "") {
        affichageMessage.textContent = "";
        affichageMessage.className = "message";
        return;
    }

    const recu = Number(inputRecu.value);
    if (recu >= totalGeneral) {
        const monnaie = recu - totalGeneral;
        affichageMessage.textContent = "Monnaie à rendre : " + formaterFCFA(monnaie);
        affichageMessage.className = "message ok";
    } else {
        const manque = totalGeneral - recu;
        affichageMessage.textContent = "Montant insuffisant, il manque : " + formaterFCFA(manque);
        affichageMessage.className = "message manque";
    }
}

btnAjouter.addEventListener("click", function () {
    const article = inputArticle.value.trim();
    const prix = Number(inputPrix.value);
    const quantite = Number(inputQuantite.value);

    if (article === "" || prix <= 0 || quantite <= 0) {
        affichageMessage.textContent = "Veuillez remplir l'article, le prix et la quantité.";
        affichageMessage.className = "message manque";
        return;
    }

    if (panierVide) {
        listeArticles.innerHTML = "";
        panierVide = false;
    }

    const sousTotal = prix * quantite;
    totalGeneral += sousTotal;

    const ligne = document.createElement("li");
    ligne.innerHTML = '<span>' + article + ' (' + quantite + ' x ' + prix + ')</span>' +
        '<span class="ligne-droite"><span>' + formaterFCFA(sousTotal) + '</span>' +
        '<button type="button" class="btn-suppr" title="Supprimer">×</button></span>';

    const btnSuppr = ligne.querySelector(".btn-suppr");
    btnSuppr.addEventListener("click", function () {
        totalGeneral -= sousTotal;
        ligne.remove();

        if (listeArticles.children.length === 0) {
            listeArticles.innerHTML = '<li class="vide">Ticket vide</li>';
            panierVide = true;
            totalGeneral = 0;
        }

        affichageTotal.textContent = formaterFCFA(totalGeneral);
        calculerMonnaie();
    });

    listeArticles.appendChild(ligne);

    affichageTotal.textContent = formaterFCFA(totalGeneral);
    calculerMonnaie();

    inputArticle.value = "";
    inputPrix.value = "";
    inputQuantite.value = "";
    inputArticle.focus();
});

inputRecu.addEventListener("input", calculerMonnaie);

btnReset.addEventListener("click", function () {
    if (!panierVide && totalGeneral > 0) {
        nbClients += 1;
        recetteJour += totalGeneral;
        mettreAJourBilan();
    }

    totalGeneral = 0;
    panierVide = true;

    inputArticle.value = "";
    inputPrix.value = "";
    inputQuantite.value = "";
    inputRecu.value = "";

    listeArticles.innerHTML = '<li class="vide">Ticket vide</li>';
    affichageTotal.textContent = "0 FCFA";
    affichageMessage.textContent = "";
    affichageMessage.className = "message";
    inputArticle.focus();
});

btnImprimer.addEventListener("click", function () {
    if (panierVide) {
        affichageMessage.textContent = "Ajoutez au moins un article avant d'imprimer.";
        affichageMessage.className = "message manque";
        return;
    }
    window.print();
});

const btnCloture = document.getElementById("btn-cloture");

btnCloture.addEventListener("click", function () {
    const confirmation = confirm("Voulez-vous remettre le nombre de clients et la recette du jour à 0 ?");
    if (confirmation) {
        nbClients = 0;
        recetteJour = 0;
        mettreAJourBilan();
    }
});