/* Données de la révision du contrôle de Python (jeudi 26 novembre 2026).
   Programme : CM1, CM2 et CM3 sauf les fichiers et le module turtle (mail de la coordinatrice).
   Moteur commun : ../prepa/prepa.js. */
window.PREPA_DATA = {
  controles: "2026-11-26",
  controlesTexte: "jeudi 26 novembre",
  titreControles: "de Python",
  cleStockage: "prepa-python-v1",
  diagnostic: false,
  ficheNom: "Fiche Python",
  ficheTitre: "Fiche Python",
  ficheTexte: "Tout le programme (CM1 à CM3) : chaque notion avec le code, ce qu'il affiche et le piège à éviter.",

  matieres: [{ id: "python", nom: "Python" }],

  chapitres: [
    { id: "p1", m: "python", nom: "CM1 · Fondamentaux : types, opérateurs, entrées / sorties, conditions, boucles", lien: "formules.html" },
    { id: "p2", m: "python", nom: "CM2 · Listes 1D, chaînes de caractères, listes 2D", lien: "formules.html" },
    { id: "p3", m: "python", nom: "CM3 · Modules et formatage (sans fichiers ni turtle)", lien: "formules.html" }
  ],

  notions: [
    { id: "p1-types", chap: "p1", nom: "Types, variables, conversions" },
    { id: "p1-operateurs", chap: "p1", nom: "Opérateurs : / // % **, comparaisons, and / or / not" },
    { id: "p1-io", chap: "p1", nom: "print (end), input, int(input())" },
    { id: "p1-conditions", chap: "p1", nom: "if / elif / else" },
    { id: "p1-boucles", chap: "p1", nom: "while, for, range" },
    { id: "p2-listes", chap: "p2", nom: "Listes : indices, len, append, del, slices" },
    { id: "p2-chaines", chap: "p2", nom: "Chaînes : indices, immuables, ord / chr" },
    { id: "p2-listes2d", chap: "p2", nom: "Listes 2D" },
    { id: "p3-format", chap: "p3", nom: "format() et round()" },
    { id: "p3-modules", chap: "p3", nom: "import, math, random, time, datetime" }
  ],

  seances: [
    { id: "s1", date: "2026-11-23", titre: "Les bases : types, opérateurs, affichage", page: "seance-1.html", duree: 55,
      resume: "Types, opérateurs (/ // % **), print et input, conversions avec int() et float().",
      blocs: [{ id: "s1-b1", titre: "Types, variables, opérateurs", min: 25, m: "python", chap: ["p1"] },
              { id: "s1-b2", titre: "print, input et conversions", min: 15, m: "python", chap: ["p1"] },
              { id: "s1-td", titre: "Exercices de ton TD (zyBooks)", min: 10, m: "python", chap: ["p1"] },
              { id: "s1-b3", titre: "Bilan", min: 5, m: "python", chap: [] }] },
    { id: "s2", date: "2026-11-24", titre: "Conditions, boucles, listes", page: "seance-2.html", duree: 80,
      resume: "if / elif / else, while, for et range ; listes : indices, len, append, del, slices.",
      blocs: [{ id: "s2-b1", titre: "Rappel d'hier", min: 5, m: "python", chap: [] },
              { id: "s2-b2", titre: "Conditions et boucles", min: 25, m: "python", chap: ["p1"] },
              { id: "s2-b3", titre: "Listes", min: 25, m: "python", chap: ["p2"] },
              { id: "s2-td", titre: "Exercices de ton TD (zyBooks)", min: 20, m: "python", chap: ["p1", "p2"] },
              { id: "s2-b4", titre: "Bilan", min: 5, m: "python", chap: [] }] },
    { id: "s3", date: "2026-11-25", titre: "Chaînes, listes 2D, format, modules + QCM blanc", page: "seance-3.html", duree: 95,
      resume: "Chaînes et ord / chr, listes 2D, format() et round(), import et modules ; puis un QCM blanc de 35 min.",
      blocs: [{ id: "s3-b1", titre: "Rappel d'hier", min: 5, m: "python", chap: [] },
              { id: "s3-b2", titre: "Chaînes et listes 2D", min: 15, m: "python", chap: ["p2"] },
              { id: "s3-b3", titre: "format, round et modules", min: 20, m: "python", chap: ["p3"] },
              { id: "s3-td", titre: "Exercices de ton TD (zyBooks)", min: 15, m: "python", chap: ["p2", "p3"] },
              { id: "s3-b4", titre: "Examen blanc (35 min)", min: 35, m: "python", chap: ["p1", "p2", "p3"], examen: "python-a" },
              { id: "s3-b5", titre: "Correction", min: 5, m: "python", chap: [] }] },
    { id: "s4", date: "2026-11-26", titre: "Jour J : 15 minutes de relecture", page: "seance-4.html", duree: 15, facultatif: true,
      resume: "10 questions éclair et les pièges classiques. Aucune nouvelle notion.",
      blocs: [{ id: "s4-b1", titre: "Questions éclair", min: 10, m: "python", chap: [] },
              { id: "s4-b2", titre: "Les 10 pièges du QCM", min: 5, m: "python", chap: [] }] }
  ],

  examens: [
    { id: "python-a", m: "python", titre: "Python — sujet A", page: "examen-python-a.html", contenu: "QCM sur les CM1 à CM3 (14 questions) et deux petits programmes à écrire" }
  ],

  typesErreur: [
    { id: "affichage", nom: "Mauvaise lecture de ce qu'affiche le code" },
    { id: "operateur", nom: "Opérateur confondu (/ et //, = et ==…)" },
    { id: "indice", nom: "Indice faux (commence à 0, len − 1, négatif)" },
    { id: "type", nom: "Type oublié (str au lieu de int…)" },
    { id: "syntaxe", nom: "Syntaxe (deux-points, indentation, guillemets)" },
    { id: "methode", nom: "Mauvaise méthode" }
  ],

  banque: {
    "p1-types": [
      [String.raw`Que vaut <code>int(7.9)</code> ? Et <code>float("3")</code> ?`, String.raw`<code>int(7.9)</code> vaut 7 (on coupe la virgule, on n'arrondit pas). <code>float("3")</code> vaut 3.0.`],
      [String.raw`Quel est le type de <code>x = "12"</code> ?`, String.raw`<code>str</code> : les guillemets en font une chaîne, même si elle contient un nombre.`]
    ],
    "p1-operateurs": [
      [String.raw`Que valent <code>17 / 5</code>, <code>17 // 5</code> et <code>17 % 5</code> ?`, String.raw`3.4 (division normale), 3 (quotient entier), 2 (reste).`],
      [String.raw`Que vaut <code>not (3 &gt; 2 and 1 == 1.0)</code> ?`, String.raw`<code>3 &gt; 2</code> est True, <code>1 == 1.0</code> est True, donc True and True = True, et not True = <b>False</b>.`]
    ],
    "p1-io": [
      [String.raw`<code>a = input()</code>, l'utilisateur tape 4. Que vaut <code>a * 2</code> ?`, String.raw`<code>"44"</code> : input renvoie toujours une chaîne, et une chaîne × 2 se répète. Il fallait <code>int(input())</code>.`],
      [String.raw`Qu'affiche <code>print("A", end="-")</code> puis <code>print("B")</code> ?`, String.raw`<code>A-B</code> sur une seule ligne : end remplace le retour à la ligne.`]
    ],
    "p1-conditions": [
      [String.raw`Combien de blocs peuvent s'exécuter dans un <code>if … elif … else</code> ?`, String.raw`Un seul : le premier dont la condition est vraie (ou le else si aucune ne l'est).`],
      [String.raw`Pourquoi <code>else x &gt; 0:</code> est-il faux ?`, String.raw`On ne met jamais de condition après else. Pour une condition, c'est <code>elif x &gt; 0:</code>.`]
    ],
    "p1-boucles": [
      [String.raw`Quelles valeurs prend i dans <code>for i in range(1, 10, 3)</code> ?`, String.raw`1, 4, 7 (on s'arrête avant 10).`],
      [String.raw`Combien de tours fait <code>for i in range(5)</code> ?`, String.raw`5 tours : i = 0, 1, 2, 3, 4.`]
    ],
    "p2-listes": [
      [String.raw`<code>L = [4, 8, 15, 16, 23]</code>. Que valent <code>L[-1]</code>, <code>L[1:3]</code> et <code>len(L)</code> ?`, String.raw`23 ; [8, 15] (indices 1 et 2) ; 5.`],
      [String.raw`<code>L = [1, 2, 3]</code> puis <code>del L[0]</code>. Que vaut L ?`, String.raw`[2, 3] : la case 0 est supprimée et les autres reculent.`]
    ],
    "p2-chaines": [
      [String.raw`Que vaut <code>chr(ord("a") - 32)</code> ?`, String.raw`ord("a") = 97, 97 − 32 = 65, chr(65) = "A".`],
      [String.raw`<code>s = "chat"</code> puis <code>s[0] = "C"</code> : que se passe-t-il ?`, String.raw`Erreur TypeError : une chaîne ne se modifie pas. Il faut en construire une autre : <code>s = "C" + s[1:]</code>.`]
    ],
    "p2-listes2d": [
      [String.raw`<code>M = [[1, 2, 3], [4, 5, 6]]</code>. Que valent <code>M[1][0]</code> et <code>len(M)</code> ?`, String.raw`4 (ligne 1, colonne 0) et 2 (nombre de lignes).`],
      [String.raw`Que donne <code>print(M[0])</code> ?`, String.raw`La ligne 0 entière : [1, 2, 3].`]
    ],
    "p3-format": [
      [String.raw`Qu'affiche <code>"{:.2f}".format(3.14159)</code> ?`, String.raw`3.14 (2 chiffres après la virgule).`],
      [String.raw`Que vaut <code>round(7.456, 1)</code> ? Et <code>round(7.6)</code> ?`, String.raw`7.5 et 8.`]
    ],
    "p3-modules": [
      [String.raw`Après <code>import math</code>, comment calculer la racine de 16 ?`, String.raw`<code>math.sqrt(16)</code> (il faut écrire math. devant). <code>sqrt(16)</code> seul donnerait une erreur.`],
      [String.raw`Valeurs possibles de <code>random.randint(1, 3)</code> ? Et de <code>random.randrange(1, 3)</code> ?`, String.raw`randint : 1, 2 ou 3 (3 inclus). randrange : 1 ou 2 (3 exclu, comme range).`]
    ]
  }
};
