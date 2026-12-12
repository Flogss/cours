/* Données de la révision du contrôle d'algorithmique (samedi 14 novembre 2026, 2 h, tout le cours).
   Les contenus des séances sont dans seance-*.html ; ce fichier sert au tableau de bord,
   au suivi de progression et à la page « Mes erreurs ». Moteur commun : ../prepa/prepa.js. */
window.PREPA_DATA = {
  controles: "2026-11-14",
  controlesTexte: "samedi 14 novembre",
  titreControles: "d'algorithmique",
  cleStockage: "prepa-algo-v1",
  diagnostic: false,
  ficheNom: "Fiche méthodes",
  ficheTitre: "Fiche méthodes",
  ficheTexte: "Toute la syntaxe et tous les schémas d'algo : le code, l'explication en mots, un exemple et le piège à éviter.",

  matieres: [
    { id: "algo", nom: "Algorithmique" }
  ],

  chapitres: [
    { id: "a1", m: "algo", nom: "Introduction : algorithme, organigramme", lien: "../matieres/algorithmique/01-introduction-algorithmique.html" },
    { id: "a2", m: "algo", nom: "Variables, opérateurs, conditions", lien: "../matieres/algorithmique/02-variables-operateurs-conditions.html" },
    { id: "a3", m: "algo", nom: "Boucles et trace d'exécution", lien: "../matieres/algorithmique/03-boucles-trace-execution.html" },
    { id: "a4", m: "algo", nom: "Tableaux (1D et 2D)", lien: "../matieres/algorithmique/04-tableaux.html" },
    { id: "a5", m: "algo", nom: "Chaînes de caractères", lien: "../matieres/algorithmique/05-chaines-de-caracteres.html" },
    { id: "a6", m: "algo", nom: "Fonctions et procédures", lien: "../matieres/algorithmique/06-fonctions-procedures.html" },
    { id: "a7", m: "algo", nom: "Matrices et fonctions", lien: "../matieres/algorithmique/07-matrices-et-fonctions.html" },
    { id: "a8", m: "algo", nom: "Problèmes : découper en fonctions", lien: "../matieres/algorithmique/08-problemes-decoupage.html" }
  ],

  notions: [
    { id: "a2-variables", chap: "a2", nom: "Variables, affectation, / et %" },
    { id: "a2-conditions", chap: "a2", nom: "Conditions : Si, Sinon, Selon, ET / OU" },
    { id: "a3-boucles", chap: "a3", nom: "Boucles Pour, Tant que, Répéter" },
    { id: "a3-trace", chap: "a3", nom: "Trace d'exécution" },
    { id: "a3-schemas", chap: "a3", nom: "Schémas : somme, compteur, chiffres, drapeau" },
    { id: "a4-parcours", chap: "a4", nom: "Tableaux : parcours, min/max, recherche" },
    { id: "a4-decaler", chap: "a4", nom: "Tableaux : insérer, supprimer (décaler)" },
    { id: "a5-chaines", chap: "a5", nom: "Chaînes : parcourir, construire, ASCII" },
    { id: "a6-fonctions", chap: "a6", nom: "Fonctions et procédures : prototype, appel" },
    { id: "a6-parametres", chap: "a6", nom: "Paramètres copiés / modifiés" },
    { id: "a7-matrices", chap: "a7", nom: "Matrices : double boucle, diagonale, ligne, colonne" },
    { id: "a8-decoupage", chap: "a8", nom: "Découper un problème, tableaux de récurrence" }
  ],

  seances: [
    { id: "s1", date: "2026-11-09", titre: "Les bases : variables, conditions, boucles", page: "seance-1.html", duree: 100,
      resume: "Affectation, / et %, Si / Sinon, boucles Pour, Tant que, Répéter, et la trace d'exécution.",
      blocs: [{ id: "s1-b1", titre: "Variables, affectation, / et %", min: 25, m: "algo", chap: ["a2"] },
              { id: "s1-b2", titre: "Conditions : Si, Sinon, Selon", min: 20, m: "algo", chap: ["a2"] },
              { id: "s1-b3", titre: "Boucles et trace d'exécution", min: 45, m: "algo", chap: ["a3"] },
              { id: "s1-b4", titre: "Bilan", min: 10, m: "algo", chap: [] }] },
    { id: "s2", date: "2026-11-10", titre: "Tableaux et chaînes de caractères", page: "seance-2.html", duree: 105,
      resume: "Parcourir un tableau, somme, minimum, recherche, insérer et supprimer ; parcourir et construire une chaîne.",
      blocs: [{ id: "s2-b1", titre: "Rappel d'hier", min: 5, m: "algo", chap: [] },
              { id: "s2-b2", titre: "Tableaux", min: 55, m: "algo", chap: ["a4"] },
              { id: "s2-b3", titre: "Chaînes de caractères", min: 35, m: "algo", chap: ["a5"] },
              { id: "s2-b4", titre: "Bilan", min: 10, m: "algo", chap: [] }] },
    { id: "s3", date: "2026-11-11", titre: "Jour off (ou 30 min de rappel)", page: "seance-3.html", duree: 30, facultatif: true,
      resume: "Férié : repos. Si tu veux, 30 minutes : 8 questions éclair et la relecture de la fiche méthodes.",
      blocs: [{ id: "s3-b1", titre: "Questions éclair", min: 20, m: "algo", chap: [] },
              { id: "s3-b2", titre: "Relire la fiche méthodes", min: 10, m: "algo", chap: [] }] },
    { id: "s4", date: "2026-11-12", titre: "Fonctions, procédures, matrices", page: "seance-4.html", duree: 110,
      resume: "Écrire et appeler une fonction ou une procédure, paramètres copiés ou modifiés ; parcourir une matrice ; découper un problème.",
      blocs: [{ id: "s4-b1", titre: "Rappel de mardi", min: 5, m: "algo", chap: [] },
              { id: "s4-b2", titre: "Fonctions et procédures", min: 45, m: "algo", chap: ["a6"] },
              { id: "s4-b3", titre: "Matrices", min: 35, m: "algo", chap: ["a7"] },
              { id: "s4-b4", titre: "Découper un problème", min: 15, m: "algo", chap: ["a8"] },
              { id: "s4-b5", titre: "Bilan", min: 10, m: "algo", chap: [] }] },
    { id: "s5", date: "2026-11-13", titre: "Examen blanc + correction", page: "seance-5.html", duree: 120,
      resume: "Un examen blanc de 1 h 30 sur tout le cours, sa correction, puis la méthode pour samedi.",
      blocs: [{ id: "s5-b1", titre: "Examen blanc (1 h 30)", min: 90, m: "algo", chap: ["a2", "a3", "a4", "a5", "a6", "a7"], examen: "algo-a" },
              { id: "s5-b2", titre: "Correction", min: 20, m: "algo", chap: [] },
              { id: "s5-b3", titre: "Prêt pour samedi", min: 10, m: "algo", chap: [] }] }
  ],

  examens: [
    { id: "algo-a", m: "algo", titre: "Algorithmique — sujet A", page: "examen-algo-a.html", contenu: "Trace d'exécution, conditions et boucles, tableaux, chaînes, fonctions et matrices" }
  ],

  typesErreur: [
    { id: "syntaxe", nom: "Syntaxe (Fin Si, Faire, ←…)" },
    { id: "methode", nom: "Mauvaise méthode ou mauvaise boucle" },
    { id: "trace", nom: "Erreur en suivant l'algorithme (trace)" },
    { id: "indice", nom: "Indice ou borne de boucle faux" },
    { id: "init", nom: "Initialisation oubliée ou fausse" },
    { id: "enonce", nom: "Énoncé mal interprété" }
  ],

  /* Mini-exercices pour revoir une notion depuis « Mes erreurs ». Tous créés pour ce site. */
  banque: {
    "a2-variables": [
      [String.raw`Que valent <code>23 / 4</code> et <code>23 % 4</code> (entiers) ?`, String.raw`23 = 4 × 5 + 3, donc <code>23 / 4</code> = 5 (quotient) et <code>23 % 4</code> = 3 (reste).`],
      [String.raw`<code>a ← 2</code>, <code>b ← 5</code>, <code>a ← a + b</code>, <code>b ← a - b</code>. Valeurs finales ?`, String.raw`a = 2 + 5 = 7, puis b = 7 − 5 = 2. Donc a = 7, b = 2.`]
    ],
    "a2-conditions": [
      [String.raw`Écrire la condition « n est un multiple de 3 ou de 5 ».`, String.raw`<code>(n % 3 = 0 OU n % 5 = 0)</code>.`],
      [String.raw`Écrire la condition « x est entre 1 et 10 inclus ».`, String.raw`<code>(x ≥ 1 ET x ≤ 10)</code> (les deux doivent être vraies : ET).`]
    ],
    "a3-boucles": [
      [String.raw`Quelle boucle pour redemander une saisie tant qu'elle est fausse ? Pourquoi ?`, String.raw`<code>Répéter … Tant que (saisie fausse)</code> : on doit lire au moins une fois, et le test se fait après la lecture.`],
      [String.raw`Combien de tours fait <code>Pour i ← 3 à 7 Faire</code> ?`, String.raw`7 − 3 + 1 = 5 tours (i = 3, 4, 5, 6, 7).`]
    ],
    "a3-trace": [
      [String.raw`<code>x ← 1</code> puis <code>Tant que (x < 10) Faire x ← x * 2 Fin Tant que</code>. Valeur finale de x ?`, String.raw`x : 1 → 2 → 4 → 8 → 16. 16 &lt; 10 est faux : on s'arrête. x = 16.`],
      [String.raw`<code>s ← 0</code> puis <code>Pour i ← 1 à 4 Faire s ← s + i * i Fin Pour</code>. s ?`, String.raw`1 + 4 + 9 + 16 = 30.`]
    ],
    "a3-schemas": [
      [String.raw`Comment obtenir le dernier chiffre de n, puis enlever ce chiffre ?`, String.raw`Dernier chiffre : <code>n % 10</code>. L'enlever : <code>n ← n / 10</code>. Exemple : 472 % 10 = 2 et 472 / 10 = 47.`],
      [String.raw`Valeur de départ d'une somme ? d'un produit ? d'un compteur ?`, String.raw`Somme : 0. Produit : 1. Compteur : 0 (et +1 à chaque fois que la condition est vraie).`]
    ],
    "a4-parcours": [
      [String.raw`Pourquoi initialiser le minimum avec <code>T[1]</code> et pas avec 0 ?`, String.raw`Si toutes les valeurs sont positives (ex. {5, 8, 3}), 0 resterait le « minimum » alors qu'il n'est pas dans le tableau. <code>T[1]</code> est une vraie valeur du tableau.`],
      [String.raw`Recherche de x : pourquoi une boucle Tant que plutôt qu'un Pour ?`, String.raw`Pour s'arrêter dès qu'on a trouvé x : <code>Tant que (i ≤ n ET NON trouve)</code>.`]
    ],
    "a4-decaler": [
      [String.raw`T = {1, 2, 3}, n = 3. On insère 9 en position 1. Dans quel sens décale-t-on, et que devient T ?`, String.raw`Vers la droite, en partant de la fin (i de n à p, pas −1) : T = {9, 1, 2, 3}, n = 4.`],
      [String.raw`T = {4, 5, 6, 7}, n = 4. On supprime la case 2. Résultat ?`, String.raw`On décale vers la gauche à partir de la case 2 : T = {4, 6, 7}, n = 3.`]
    ],
    "a5-chaines": [
      [String.raw`s = "radar", L = 5. Quel est le caractère symétrique de s[2] ?`, String.raw`s[L − i + 1] = s[5 − 2 + 1] = s[4] = 'a' (et s[2] = 'a' aussi).`],
      [String.raw`Comment passer une lettre minuscule c en majuscule ?`, String.raw`<code>c - 32</code> (en ASCII, 'a' = 97 et 'A' = 65 : écart 32).`]
    ],
    "a6-fonctions": [
      [String.raw`Prototype d'une fonction qui reçoit un entier et dit s'il est pair ?`, String.raw`<code>Fonction estPair(n : entier) → booléen</code>, avec <code>Retourner (n % 2 = 0)</code>.`],
      [String.raw`Différence entre fonction et procédure ?`, String.raw`Une fonction renvoie une valeur avec <code>Retourner</code> (type après →). Une procédure ne renvoie rien : elle affiche ou modifie ses paramètres.`]
    ],
    "a6-parametres": [
      [String.raw`Une procédure doit échanger deux variables de l'appelant. Paramètres copiés ou modifiés ?`, String.raw`Modifiés : sinon elle échangerait seulement des copies, et les variables de l'appelant ne changeraient pas.`],
      [String.raw`Une fonction calcule la somme d'un tableau. Le tableau est-il copié ou modifié ?`, String.raw`Copié : la fonction lit seulement les cases, elle ne les change pas.`]
    ],
    "a7-matrices": [
      [String.raw`Matrice carrée n × n : comment parcourir la diagonale ? l'anti-diagonale ?`, String.raw`Une seule boucle i de 1 à n. Diagonale : <code>M[i][i]</code>. Anti-diagonale : <code>M[i][n - i + 1]</code>.`],
      [String.raw`Somme de la ligne 2 d'une matrice de m colonnes : quelle boucle ?`, String.raw`On fixe la ligne et on fait varier la colonne : <code>Pour j ← 1 à m Faire s ← s + M[2][j]</code>.`]
    ],
    "a8-decoupage": [
      [String.raw`tab = {2, 5, 1, 4}. Tableau des préfixes pre ?`, String.raw`pre[i] = pre[i − 1] + tab[i] : pre = {2, 7, 8, 12}.`],
      [String.raw`Avec pre = {2, 7, 8, 12}, somme de tab[2] à tab[4] ?`, String.raw`pre[4] − pre[1] = 12 − 2 = 10 (= 5 + 1 + 4).`]
    ]
  }
};
